import { Link } from "react-router-dom";
import { Trash2, ShoppingBag, ArrowRight } from "lucide-react";
import { useShop } from "@/store/shop";
import { getBook, formatPrice, cleanTitle } from "@/lib/books";

const Cart = () => {
  const { cart, updateQty, removeFromCart, clearCart } = useShop();
  const items = cart.map((c) => ({ ...c, book: getBook(c.slug)! })).filter((i) => i.book);
  const subtotal = items.reduce((s, i) => s + (i.book.price ?? 0) * i.qty, 0);

  return (
    <section className="container py-16">
      <h1 className="font-serif text-4xl md:text-5xl text-primary text-center mb-2">Your Cart</h1>
      <p className="text-center text-muted-foreground mb-10">{items.length} item{items.length !== 1 ? "s" : ""} ready to read</p>

      {items.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-card border border-border">
          <ShoppingBag className="h-14 w-14 mx-auto text-muted-foreground" />
          <p className="mt-4 font-serif text-2xl">Your cart is empty</p>
          <p className="text-muted-foreground mt-1">Add some great reads to get started.</p>
          <Link to="/shop" className="mt-6 inline-flex items-center gap-2 rounded-full gradient-warm text-primary-foreground font-semibold px-7 py-3.5">
            Browse Books <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-3">
            {items.map((i) => (
              <div key={i.slug} className="flex gap-4 rounded-xl bg-card border border-border p-4 hover-lift">
                <Link to={`/product/${i.slug}`} className="shrink-0 w-20 h-28 rounded-md overflow-hidden bg-paper">
                  <img src={i.book.image} alt={i.book.title} className="h-full w-full object-contain p-1" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${i.slug}`} className="font-serif text-lg leading-tight line-clamp-2 hover:text-primary">
                    {cleanTitle(i.book.title)}
                  </Link>
                  <p className="text-xs text-muted-foreground mt-1">{i.book.language}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="flex items-center rounded-full border border-border">
                      <button onClick={() => updateQty(i.slug, i.qty - 1)} className="px-3 py-1.5 hover:text-primary">−</button>
                      <span className="px-3 text-sm font-semibold">{i.qty}</span>
                      <button onClick={() => updateQty(i.slug, i.qty + 1)} className="px-3 py-1.5 hover:text-primary">+</button>
                    </div>
                    <button onClick={() => removeFromCart(i.slug)} className="text-sm text-destructive inline-flex items-center gap-1 hover:underline">
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary text-lg">{formatPrice((i.book.price ?? 0) * i.qty)}</p>
                  <p className="text-xs text-muted-foreground">{formatPrice(i.book.price)} each</p>
                </div>
              </div>
            ))}
            <button onClick={clearCart} className="text-sm text-muted-foreground hover:text-destructive">Clear cart</button>
          </div>

          <aside className="rounded-2xl bg-card border border-border p-6 h-fit shadow-book">
            <h3 className="font-serif text-xl text-primary mb-4">Order Summary</h3>
            <Row label="Subtotal" value={formatPrice(subtotal)} />
            <Row label="Delivery" value="Digital — Free" />
            <div className="border-t border-border my-4" />
            <Row label="Total" value={formatPrice(subtotal)} big />
            <Link to="/checkout" className="mt-6 w-full inline-flex justify-center items-center gap-2 rounded-full gradient-warm text-primary-foreground font-semibold px-6 py-3.5 hover:scale-[1.02] transition">
              Proceed to Checkout <ArrowRight className="h-4 w-4" />
            </Link>
            <Link to="/shop" className="mt-3 block text-center text-sm text-muted-foreground story-link">Continue shopping</Link>
          </aside>
        </div>
      )}
    </section>
  );
};

const Row = ({ label, value, big }: { label: string; value: string; big?: boolean }) => (
  <div className={`flex justify-between py-1.5 ${big ? "text-lg font-bold text-primary" : "text-sm"}`}>
    <span>{label}</span><span>{value}</span>
  </div>
);

export default Cart;
