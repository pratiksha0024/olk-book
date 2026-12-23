import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    bookId: { type: String, required: true },
    slug: String,
    number: Number,
    title: String,
    price: Number,
    qty: { type: Number, default: 1 },
    delivery: { type: String, default: "pending" }, // attached | link | missing | pending
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: { type: [orderItemSchema], default: [] },
    amount: { type: Number, required: true },
    currency: { type: String, default: "INR" },
    status: { type: String, enum: ["created", "paid", "failed"], default: "created" },
    razorpayOrderId: { type: String, unique: true, sparse: true },
    razorpayPaymentId: { type: String, default: null },
    customer: {
      name: String,
      email: String,
      phone: String,
      address: String,
      city: String,
      state: String,
      zip: String,
    },
    emailStatus: { type: String, enum: ["pending", "sent", "failed"], default: "pending" },
    emailError: { type: String, default: null },
    emailSentAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const Order = mongoose.model("Order", orderSchema);
