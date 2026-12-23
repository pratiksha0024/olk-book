import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { User, BookOpen, Heart, ShoppingBag, LogOut, Package, Download } from "lucide-react";
import { useShop } from "@/store/shop";
import { useAuth } from "@/store/auth";
import { api, API_URL } from "@/lib/api";
import { toast } from "sonner";

type OrderItem = { bookId?: string; slug?: string; qty?: number; number?: number | null; title?: string; price?: number | null; delivery?: string };
type Order = {
  id: string;
  razorpayOrderId: string;
  amount: number;
  currency: string;
  status: string;
  items: OrderItem[] | null;
  emailStatus: string;
  emailSentAt: string | null;
  createdAt: string;
};
type LibraryBook = { bookId: string; slug: string; title: string; image: string; hasPdf: boolean; downloadUrl: string | null };

const Account = () => {
  const { wishlistCount, cartCount } = useShop();
  const { user, ready, signIn, signUp, signOut } = useAuth();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [library, setLibrary] = useState<LibraryBook[]>([]);

  useEffect(() => {
    if (!user) { setOrders(null); setLibrary([]); return; }
    let cancelled = false;
    setLoadingOrders(true);
    Promise.all([
      api<{ orders: Order[] }>("/orders/mine"),
      api<{ books: LibraryBook[] }>("/downloads/library"),
    ])
      .then(([o, l]) => {
        if (cancelled) return;
        setOrders(o.orders);
        setLibrary(l.books);
      })
      .catch(() => { if (!cancelled) { toast.error("Could not load your orders"); setOrders([]); } })
      .finally(() => !cancelled && setLoadingOrders(false));
    return () => { cancelled = true; };
  }, [user]);

  const resend = async (id: string) => {
    try {
      const d = await api<{ delivery: { emailStatus: string; to: string } }>(`/orders/${id}/resend`, { method: "POST" });
      if (d.delivery.emailStatus === "sent") toast.success(`E-books re-sent to ${d.delivery.to}`);
      else toast.error("Email could not be sent, please contact us");
    } catch (e: any) {
      toast.error(e.message);
    }
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (mode === "signup") {
        await signUp(name, email, password);
        toast.success("Account created — you're signed in");
      } else {
        await signIn(email, password);
        toast.success("Welcome back!");
      }
    } catch (err: any) {
      toast.error(err?.message || "Authentication failed");
    } finally {
      setBusy(false);
    }
  };

  if (!ready) {
    return <section className="container py-24 text-center text-muted-foreground">Loading…</section>;
  }

  if (!user) {
    return (
      <section className="container py-16 max-w-md">
        <h1 className="font-serif text-4xl text-primary text-center">My Account</h1>
        <p className="text-center text-muted-foreground mt-2 mb-8">
          Sign in to keep your bag, buy books and get them by email
        </p>
        <form onSubmit={submit} className="rounded-2xl bg-card border border-border p-6 space-y-4 shadow-book">
          {mode === "signup" && (
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-muted-foreground">Name</span>
              <input value={name} onChange={(e) => setName(e.target.value)} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2.5" />
            </label>
          )}
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Email *</span>
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2.5" />
          </label>
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-muted-foreground">Password *</span>
            <input type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2.5" />
          </label>
          <button disabled={busy} className="w-full rounded-full gradient-warm text-primary-foreground font-semibold py-3 disabled:opacity-60">
            {busy ? "Please wait…" : mode === "signup" ? "Create account" : "Sign in"}
          </button>
          <p className="text-xs text-muted-foreground text-center">
            {mode === "signup" ? "Already have an account?" : "New here?"}{" "}
            <button type="button" onClick={() => setMode(mode === "signup" ? "signin" : "signup")} className="text-primary font-semibold">
              {mode === "signup" ? "Sign in" : "Create one"}
            </button>
          </p>
        </form>
      </section>
    );
  }

  const displayName = user.name || user.email.split("@")[0] || "Reader";

  return (
    <section className="container py-16 grid md:grid-cols-[260px_1fr] gap-8">
      <aside className="rounded-2xl bg-card border border-border p-6 h-fit">
        <div className="grid h-16 w-16 mx-auto place-items-center rounded-full gradient-warm text-primary-foreground text-xl font-serif">
          {displayName[0]?.toUpperCase()}
        </div>
        <p className="text-center mt-3 font-serif text-lg">{displayName}</p>
        <p className="text-center text-xs text-muted-foreground break-all">{user.email}</p>
        <button onClick={() => { signOut(); toast("Signed out"); }} className="mt-6 w-full inline-flex items-center justify-center gap-2 rounded-full border border-border py-2 text-sm hover:bg-destructive hover:text-destructive-foreground transition">
          <LogOut className="h-4 w-4" /> Sign out
        </button>
      </aside>

      <div className="space-y-6">
        <h1 className="font-serif text-3xl md:text-4xl text-primary">Welcome back, {displayName}!</h1>

        <div className="grid sm:grid-cols-3 gap-4">
          <Tile to="/cart" Icon={ShoppingBag} label="Cart" value={cartCount} />
          <Tile to="/wishlist" Icon={Heart} label="Wishlist" value={wishlistCount} />
          <Tile to="/shop" Icon={BookOpen} label="Browse" value="240+" />
        </div>

        {library.length > 0 && (
          <div className="rounded-2xl bg-card border border-border p-6">
            <h2 className="font-serif text-xl text-primary mb-4 flex items-center gap-2">
              <BookOpen className="h-5 w-5" /> My Books
            </h2>
            <ul className="space-y-3">
              {library.map((b) => (
                <li key={b.bookId} className="flex items-center gap-3 text-sm">
                  {b.image && <img src={b.image} alt="" className="h-14 w-10 object-contain bg-paper rounded" />}
                  <div className="flex-1 min-w-0">
                    <p className="line-clamp-2">{b.title}</p>
                    <p className="text-xs text-muted-foreground">Book ID: {b.bookId}</p>
                  </div>
                  {b.downloadUrl ? (
                    <a href={`${API_URL}${b.downloadUrl}`} className="inline-flex items-center gap-1 rounded-full border border-primary text-primary px-3 py-1.5 text-xs font-semibold hover:bg-primary hover:text-primary-foreground transition">
                      <Download className="h-3.5 w-3.5" /> PDF
                    </a>
                  ) : (
                    <span className="text-xs text-muted-foreground">PDF coming soon</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-2xl bg-card border border-border p-6">
          <h2 className="font-serif text-xl text-primary mb-4 flex items-center gap-2">
            <Package className="h-5 w-5" /> My Orders
          </h2>

          {loadingOrders && <p className="text-sm text-muted-foreground">Loading your orders…</p>}

          {!loadingOrders && orders && orders.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No orders yet for {user.email}.{" "}
              <Link to="/shop" className="text-primary font-semibold">Start browsing</Link>
            </p>
          )}

          {!loadingOrders && orders && orders.length > 0 && (
            <ul className="space-y-4">
              {orders.map((o) => (
                <li key={o.id} className="rounded-xl border border-border p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-primary text-sm">Order {o.razorpayOrderId}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(o.createdAt).toLocaleString("en-IN")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold">₹{Number(o.amount).toLocaleString("en-IN")}</p>
                      <span className={`text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                        o.status === "paid" ? "border-primary text-primary" : "border-border text-muted-foreground"
                      }`}>
                        {o.status}
                      </span>
                    </div>
                  </div>

                  {Array.isArray(o.items) && o.items.length > 0 && (
                    <ul className="mt-3 space-y-1 text-sm">
                      {o.items.map((it, idx) => (
                        <li key={idx} className="flex justify-between gap-3">
                          <span className="min-w-0">
                            {it.bookId ? <span className="text-muted-foreground">{it.bookId} · </span> : null}
                            {it.title ?? it.slug}
                          </span>
                          <span className="text-muted-foreground whitespace-nowrap">×{it.qty ?? 1}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  <p className="mt-3 text-xs text-muted-foreground">
                    Delivery email: <strong>{o.emailStatus}</strong>
                    {o.emailSentAt ? ` · sent ${new Date(o.emailSentAt).toLocaleString("en-IN")}` : ""}
                    {o.status === "paid" && (
                      <button type="button" onClick={() => resend(o.id)} className="ml-2 text-primary font-semibold hover:underline">
                        Resend email
                      </button>
                    )}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
};

const Tile = ({ to, Icon, label, value }: { to: string; Icon: typeof User; label: string; value: number | string }) => (
  <Link to={to} className="rounded-2xl bg-card border border-border p-5 flex items-center gap-4 hover-lift">
    <div className="grid h-12 w-12 place-items-center rounded-full gradient-warm text-primary-foreground"><Icon className="h-5 w-5" /></div>
    <div>
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="font-serif text-2xl text-primary">{value}</p>
    </div>
  </Link>
);

export default Account;
