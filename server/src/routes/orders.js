import { Router } from "express";
import crypto from "node:crypto";
import { requireAuth } from "../lib/auth.js";
import { Book } from "../models/Book.js";
import { Order } from "../models/Order.js";
import { deliverOrder, sendPaymentFailedEmail } from "../lib/delivery.js";
import { cleanTitle } from "../lib/books.js";
import { User } from "../models/User.js";

const r = Router();

const RZP_API = () => process.env.RAZORPAY_API_URL || "https://api.razorpay.com/v1";

const razorpayAuth = () => {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    return res.status(500).json({ error: "Razorpay Key ID and Key Secret are not configured" });
  }
  if (keyId === "rzp_test_xxxxxxxxxxxx" || keySecret === "xxxxxxxxxxxxxxxxxxxx") {
    return res.status(500).json({ error: "Razorpay placeholder credentials are configured" });
  }
  if (!keyId || !keySecret) return res.status(500).json({ error: "Razorpay credentials are not configured" });
  if (!keyId || !keySecret) throw new Error("RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET must both be configured");
  if (keyId === "rzp_test_xxxxxxxxxxxx" || keySecret === "xxxxxxxxxxxxxxxxxxxx") {
    throw new Error("Razorpay placeholder credentials are configured");
  }
  return "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64");
};

async function completePaidOrder(order, paymentId) {
  if (order.status !== "paid") {
    order.status = "paid";
    order.razorpayPaymentId = paymentId || order.razorpayPaymentId;
    await order.save();
  }

  const user = await User.findById(order.user);
  if (user) {
    const bought = order.items.map((i) => i.bookId);
    user.purchasedBooks = [...new Set([...user.purchasedBooks, ...bought])];
    user.cart = user.cart.filter((i) => !bought.includes(i.bookId));
    await user.save();
  }
  return deliverOrder(order);
}

async function verifyRazorpayPayment(orderId, paymentId, expectedAmount) {
  const auth = razorpayAuth();
  const paymentRes = await fetch(`${RZP_API()}/payments/${encodeURIComponent(paymentId)}`, {
    headers: { Authorization: auth },
  });
  const payment = await paymentRes.json();
  if (!paymentRes.ok) throw new Error(payment?.error?.description || "Could not verify Razorpay payment");
  if (payment.order_id !== orderId) throw new Error("Payment belongs to a different Razorpay order");
  if (payment.currency !== "INR") throw new Error("Unexpected Razorpay currency");
  if (expectedAmount !== undefined && payment.amount !== expectedAmount) {
    throw new Error(`Payment amount mismatch: expected ${expectedAmount} paise, got ${payment.amount}`);
  }
  if (payment.status === "failed") return { ok: false, payment };
  if (payment.status === "captured") return { ok: true, payment };

  if (payment.status === "authorized") {
    const captureRes = await fetch(`${RZP_API()}/payments/${encodeURIComponent(paymentId)}/capture`, {
      method: "POST",
      headers: { Authorization: auth, "Content-Type": "application/json" },
      body: JSON.stringify({ amount: payment.amount, currency: "INR" }),
    });
    const captured = await captureRes.json();
    if (!captureRes.ok) throw new Error(captured?.error?.description || "Could not capture Razorpay payment");
    if (captured.status !== "captured") throw new Error("Razorpay payment was not captured");
    return { ok: true, payment: captured };
  }

  throw new Error(`Razorpay payment is ${payment.status || "not completed"}`);
}

// Razorpay webhook: verify the signed raw body before applying any payment state.
// This public route is deliberately declared before the authenticated routes below.
r.post("/webhook", async (req, res) => {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers["x-razorpay-signature"];
  if (!secret) return res.status(500).json({ error: "RAZORPAY_WEBHOOK_SECRET is not configured" });
  if (!signature) return res.status(400).json({ error: "Missing Razorpay webhook signature" });

  const rawBody = req.rawBody;
  if (!rawBody) return res.status(400).json({ error: "Missing raw webhook body" });
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(expected);
  const b = Buffer.from(String(signature));
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return res.status(400).json({ error: "Invalid Razorpay webhook signature" });
  }

  let event;
  try {
    event = JSON.parse(rawBody.toString("utf8"));
  } catch {
    return res.status(400).json({ error: "Invalid webhook JSON" });
  }

  try {
    if (event.event === "payment.captured" || event.event === "order.paid") {
      const payment = event.payload?.payment?.entity;
      const razorpayOrderId = payment?.order_id || event.payload?.order?.entity?.id;
      const paymentId = payment?.id || null;
      if (!razorpayOrderId) return res.status(400).json({ error: "Webhook has no Razorpay order id" });
      const order = await Order.findOne({ razorpayOrderId });
      if (!order) return res.status(404).json({ error: "Local order not found" });
      if (payment?.amount !== undefined && payment.amount !== Math.round(order.amount * 100)) {
        return res.status(400).json({ error: "Webhook payment amount mismatch" });
      }
      const delivery = await completePaidOrder(order, paymentId);
      return res.json({ ok: true, orderId: order._id.toString(), delivery });
    }

    if (event.event === "payment.failed") {
      const payment = event.payload?.payment?.entity;
      const razorpayOrderId = payment?.order_id;
      const order = razorpayOrderId ? await Order.findOne({ razorpayOrderId }) : null;
      if (order) {
        if (order.status !== "paid") {
          order.status = "failed";
          order.emailError = null;
          await order.save();
          await sendPaymentFailedEmail(order, payment?.error_description || "Razorpay reported that the payment failed");
        }
      }
      return res.json({ ok: true });
    }

    res.json({ ok: true, ignored: event.event });
  } catch (e) {
    console.error("Razorpay webhook processing failed:", e.message);
    res.status(500).json({ error: e.message });
  }
});

r.use(requireAuth);

// Create a Razorpay order from the books in the user's bag (prices come from the database)
r.post("/create", async (req, res) => {
  try {
    const user = req.user;
    if (!user.cart.length) return res.status(400).json({ error: "Your cart is empty" });

    const books = await Book.find({ bookId: { $in: user.cart.map((i) => i.bookId) }, active: true });
    const byId = new Map(books.map((b) => [b.bookId, b]));
    const items = user.cart
      .filter((i) => byId.has(i.bookId))
      .map((i) => {
        const b = byId.get(i.bookId);
        return { bookId: b.bookId, slug: b.slug, number: b.number, title: cleanTitle(b.title), price: b.price, qty: i.qty };
      });
    const amount = items.reduce((s, i) => s + i.price * i.qty, 0);
    if (!items.length || amount <= 0) return res.status(400).json({ error: "Invalid order total" });

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    const rz = await fetch(`${RZP_API()}/orders`, {
      method: "POST",
      headers: {
        Authorization: "Basic " + Buffer.from(`${keyId}:${keySecret}`).toString("base64"),
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ amount: Math.round(amount * 100), currency: "INR", receipt: `oak_${Date.now()}` }),
    });
    const rzOrder = await rz.json();
    if (!rz.ok) return res.status(502).json({ error: rzOrder?.error?.description || "Razorpay order failed" });

    const c = req.body.customer || {};
    const order = await Order.create({
      user: user._id,
      items,
      amount,
      currency: "INR",
      razorpayOrderId: rzOrder.id,
      customer: {
        name: c.name || user.name,
        email: user.email,
        phone: c.phone || "",
        address: c.address || "",
        city: c.city || "",
        state: c.state || "",
        zip: c.zip || "",
      },
    });
    if (c.phone && !user.phone) {
      user.phone = c.phone;
      await user.save();
    }

    res.json({ order: rzOrder, keyId, orderId: order._id.toString() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Verify payment → mark paid → give user the books → clear bag → email PDFs
r.post("/verify", async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ error: "Missing fields" });
    }
    const expected = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");
    const a = Buffer.from(expected);
    const b = Buffer.from(String(razorpay_signature));
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      return res.status(400).json({ valid: false, error: "Invalid payment signature" });
    }

    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id, user: req.user._id });
    if (!order) return res.status(404).json({ error: "Order not found" });

    if (order.status !== "paid") {
      const verification = await verifyRazorpayPayment(
        razorpay_order_id,
        razorpay_payment_id,
        Math.round(order.amount * 100)
      );
      if (!verification.ok) {
        order.status = "failed";
        await order.save();
        await sendPaymentFailedEmail(order, "Razorpay reported that the payment failed");
        return res.status(402).json({ valid: false, error: "Payment was not successful" });
      }
    }

    const delivery = await completePaidOrder(order, razorpay_payment_id);
    res.json({ valid: true, orderId: order._id.toString(), delivery });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// List the signed-in user's orders
r.get("/mine", async (req, res) => {
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 }).lean();
  res.json({
    orders: orders.map((o) => ({
      id: o._id.toString(),
      razorpayOrderId: o.razorpayOrderId,
      amount: o.amount,
      currency: o.currency,
      status: o.status,
      items: o.items,
      emailStatus: o.emailStatus,
      emailSentAt: o.emailSentAt,
      createdAt: o.createdAt,
    })),
  });
});

// Resend the email for a paid order
r.post("/:id/resend", async (req, res) => {
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id }).catch(() => null);
  if (!order) return res.status(404).json({ error: "Order not found" });
  if (order.status !== "paid") return res.status(400).json({ error: "Order is not paid" });
  order.emailStatus = "pending";
  const delivery = await deliverOrder(order);
  res.json({ delivery });
});

export default r;
