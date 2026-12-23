import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Check, Lock } from "lucide-react";
import { useShop } from "@/store/shop";
import { getBook, formatPrice, cleanTitle } from "@/lib/books";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { useAuth } from "@/store/auth";

declare global {
  interface Window { Razorpay: any }
}

const loadRazorpay = () =>
  new Promise<boolean>((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });

const Checkout = () => {
  const { cart, refreshCart } = useShop();
  const { user, ready } = useAuth();
  const items = cart.map((c) => ({ ...c, book: getBook(c.slug)! })).filter((i) => i.book);
  const subtotal = items.reduce((s, i) => s + (i.book.price ?? 0) * i.qty, 0);
  const [done, setDone] = useState(false);
  const [paying, setPaying] = useState(false);
  const nav = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", phone: "", address: "", city: "", state: "", zip: "" });

  useEffect(() => { loadRazorpay(); }, []);

  // The books are emailed to the signed-in account's email, so prefill it
  useEffect(() => {
    if (!user) return;
    setForm((f) => ({
      ...f,
      email: user.email,
      name: f.name || user.name || "",
      phone: f.phone || user.phone || "",
    }));
  }, [user]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) { toast.error("Your cart is empty"); return; }
    if (subtotal <= 0) { toast.error("Invalid order total"); return; }

    setPaying(true);
    try {
      const ok = await loadRazorpay();
      if (!ok) throw new Error("Failed to load Razorpay");

      // The server builds the order from this account's bag in MongoDB (prices from the database)
      const { order, keyId } = await api<{ order: any; keyId: string }>("/orders/create", {
        body: { customer: form },
      });

      const rzp = new window.Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.id,
        name: "Alka Oak E-Book Shoppe",
        description: `${items.length} item(s)`,
        prefill: { name: form.name, email: form.email, contact: form.phone },
        theme: { color: "#7a1f1f" },
        handler: async (resp: any) => {
          try {
            const v = await api<{ valid: boolean; delivery?: { emailStatus?: string } }>("/orders/verify", { body: resp });
            if (!v?.valid) throw new Error("Payment verification failed");
            if (v.delivery?.emailStatus === "failed") {
              toast.error("Payment received, but the email could not be sent. You can download your books from My Account.");
            } else {
              toast.success("Payment successful");
            }
            setDone(true);
            await refreshCart();
            setTimeout(() => nav("/account"), 4000);
          } catch (err: any) {
            toast.error(err.message || "Payment verification failed");
            setPaying(false);
          }
        },
        modal: { ondismiss: () => setPaying(false) },
      });
      rzp.on("payment.failed", (r: any) => {
        toast.error(r?.error?.description || "Payment failed");
        setPaying(false);
      });
      rzp.open();
    } catch (err: any) {
      toast.error(err.message || "Checkout failed");
      setPaying(false);
    }
  };

  if (done) {
    return (
      <section className="container py-24 text-center max-w-xl">
        <div className="grid h-20 w-20 mx-auto place-items-center rounded-full gradient-gold text-accent-foreground animate-scale-in">
          <Check className="h-10 w-10" />
        </div>
        <h1 className="mt-6 font-serif text-4xl text-primary">Thank you, {form.name || "Reader"}!</h1>
        <p className="mt-3 text-muted-foreground">
          Payment successful. Your e-book PDF{items.length > 1 ? "s have" : " has"} been emailed to{" "}
          <strong>{form.email}</strong>. Please check your inbox (and spam folder).
          You'll be redirected to your account in a moment.
        </p>
      </section>
    );
  }

  if (!ready) {
    return <section className="container py-24 text-center text-muted-foreground">Loading…</section>;
  }

  if (!user) {
    return (
      <section className="container py-24 text-center max-w-xl">
        <Lock className="h-10 w-10 mx-auto text-primary" />
        <h1 className="mt-4 font-serif text-4xl text-primary">Please sign in to checkout</h1>
        <p className="mt-3 text-muted-foreground">
          Your bag is saved to your account, and the e-book PDFs are emailed to your account's email after payment.
        </p>
        <Link to="/account" className="mt-6 inline-block rounded-full gradient-warm text-primary-foreground font-semibold px-7 py-3.5">
          Sign in / Create account
        </Link>
      </section>
    );
  }

  return (
    <section className="container py-16">
      <h1 className="font-serif text-4xl md:text-5xl text-primary text-center mb-10">Checkout</h1>

      {items.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-card border border-border">
          <p className="font-serif text-2xl">Your cart is empty</p>
          <Link to="/shop" className="mt-4 inline-block story-link text-primary">Browse books</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            <Card title="Billing Details">
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Full name *" value={form.name} onChange={(v: string) => setForm({ ...form, name: v })} required />
                <Field label="Email (books are sent here)" type="email" value={form.email} onChange={() => {}} readOnly />
                <Field label="Phone *" type="tel" value={form.phone} onChange={(v: string) => setForm({ ...form, phone: v })} required />
                <Field label="ZIP / Pin" value={form.zip} onChange={(v: string) => setForm({ ...form, zip: v })} />
                <Field className="sm:col-span-2" label="Address" value={form.address} onChange={(v: string) => setForm({ ...form, address: v })} />
                <Field label="City" value={form.city} onChange={(v: string) => setForm({ ...form, city: v })} />
                <Field label="State" value={form.state} onChange={(v: string) => setForm({ ...form, state: v })} />
              </div>
            </Card>

            <Card title="Payment">
              <div className="rounded-xl border border-dashed border-border p-6 text-center text-sm text-muted-foreground">
                <Lock className="h-5 w-5 mx-auto mb-2 text-primary" />
                Secure payment via Razorpay — UPI, cards, netbanking & wallets.
              </div>
            </Card>
          </div>

          <aside className="rounded-2xl bg-card border border-border p-6 h-fit shadow-book">
            <h3 className="font-serif text-xl text-primary mb-4">Your Order</h3>
            <ul className="space-y-3 max-h-72 overflow-auto pr-2">
              {items.map((i) => (
                <li key={i.slug} className="flex gap-3 text-sm">
                  <img src={i.book.image} alt="" className="h-14 w-10 object-contain bg-paper rounded" />
                  <div className="flex-1 min-w-0">
                    <p className="line-clamp-2">{cleanTitle(i.book.title)}</p>
                    <p className="text-xs text-muted-foreground">×{i.qty}</p>
                  </div>
                  <span className="font-semibold">{formatPrice((i.book.price ?? 0) * i.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="border-t border-border my-4" />
            <div className="flex justify-between text-lg font-bold text-primary">
              <span>Total</span><span>{formatPrice(subtotal)}</span>
            </div>
            <button
              type="submit"
              disabled={paying}
              className="mt-6 w-full rounded-full gradient-warm text-primary-foreground font-semibold py-3.5 hover:scale-[1.02] transition disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {paying ? "Processing…" : `Pay ${formatPrice(subtotal)}`}
            </button>
          </aside>
        </form>
      )}
    </section>
  );
};

const Card = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <div className="rounded-2xl bg-card border border-border p-6">
    <h3 className="font-serif text-xl text-primary mb-4">{title}</h3>
    {children}
  </div>
);

const Field = ({ label, value, onChange, type = "text", required, readOnly, className = "" }: any) => (
  <label className={`block ${className}`}>
    <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
    <input type={type} value={value} required={required} readOnly={readOnly} onChange={(e) => onChange(e.target.value)}
      className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/40" />
  </label>
);

export default Checkout;
