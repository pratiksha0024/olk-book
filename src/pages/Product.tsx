import { Link, useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Heart, ShoppingBag, Check, Globe, BookOpen, Zap } from "lucide-react";
import { books, cleanTitle, formatPrice, getBook } from "@/lib/books";
import { useShop } from "@/store/shop";
import { BookCard } from "@/components/BookCard";
import { Reveal } from "@/components/Reveal";
import { useState } from "react";

const Product = () => {
  const { slug = "" } = useParams();
  const book = getBook(slug);
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const [qty, setQty] = useState(1);
  const navigate = useNavigate();

  if (!book) {
    return (
      <div className="container py-32 text-center">
        <h1 className="font-serif text-4xl text-primary">Book not found</h1>
        <Link to="/shop" className="mt-6 inline-block story-link text-primary">Back to shop</Link>
      </div>
    );
  }

  const wished = isWishlisted(book.slug);
  const related = books.filter((b) => b.language === book.language && b.slug !== book.slug).slice(0, 4);

  return (
    <>
      <div className="container pt-8">
        <Link to="/shop" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to shop
        </Link>
      </div>

      <section className="container py-10 grid lg:grid-cols-2 gap-12">
        <Reveal>
          <div className="relative rounded-2xl bg-paper border border-border p-8 shadow-elegant">
            <img src={book.image} alt={book.title}
              className="w-full max-h-[600px] object-contain animate-book-open" />
            {book.oldPrice && book.price && book.price < book.oldPrice && (
              <span className="absolute top-6 left-6 rounded-full gradient-warm text-primary-foreground text-xs font-bold uppercase tracking-wider px-3 py-1.5">
                On Sale
              </span>
            )}
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-gold">{book.language}{book.number ? ` · E-Book #${book.number}` : ""}</p>
            <h1 className="mt-3 font-serif text-4xl md:text-5xl text-primary leading-tight">{cleanTitle(book.title)}</h1>

            <div className="mt-5 flex items-baseline gap-3">
              {book.oldPrice && book.price && book.price < book.oldPrice && (
                <span className="text-xl text-muted-foreground line-through">{formatPrice(book.oldPrice)}</span>
              )}
              <span className="text-4xl font-bold text-primary">{formatPrice(book.price)}</span>
              {book.oldPrice && book.price && book.price < book.oldPrice && (
                <span className="rounded-full bg-accent/20 text-accent-foreground px-3 py-1 text-xs font-semibold">
                  Save {Math.round((1 - book.price / book.oldPrice) * 100)}%
                </span>
              )}
            </div>

            {(book.shortDescription || book.description) && (
              <div className={`mt-6 rounded-xl p-5 border ${book.notFound ? "bg-accent/10 border-accent/40" : "bg-paper border-border/60"}`}>
                <p className="text-[11px] uppercase tracking-[0.25em] text-gold mb-2">
                  {book.notFound ? "Description coming soon" : "Short Description"}
                </p>
                <p className="text-foreground/85 leading-relaxed whitespace-pre-line">
                  {book.shortDescription || book.description}
                </p>
              </div>
            )}

            {book.description && book.description !== book.shortDescription && (
              <details className="mt-4 group">
                <summary className="cursor-pointer text-sm font-semibold text-primary inline-flex items-center gap-1">
                  Read full description
                  <span className="transition group-open:rotate-90">›</span>
                </summary>
                <p className="mt-3 text-muted-foreground leading-relaxed whitespace-pre-line">
                  {book.description}
                </p>
              </details>
            )}

            <ul className="mt-6 space-y-2 text-sm">
              <li className="flex gap-2"><Check className="h-4 w-4 text-primary mt-0.5" /> Instant digital download</li>
              <li className="flex gap-2"><Check className="h-4 w-4 text-primary mt-0.5" /> Read on mobile, tablet or laptop</li>
              <li className="flex gap-2"><Check className="h-4 w-4 text-primary mt-0.5" /> Lifetime access from your account</li>
            </ul>

            <div className="mt-8 flex items-center gap-3">
              <div className="flex items-center rounded-full border border-border">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-4 py-2.5 hover:text-primary">−</button>
                <span className="px-4 font-semibold">{qty}</span>
                <button onClick={() => setQty((q) => q + 1)} className="px-4 py-2.5 hover:text-primary">+</button>
              </div>
              <button onClick={() => addToCart(book, qty)}
                className="flex-1 inline-flex items-center justify-center gap-2 rounded-full border border-primary/60 text-primary font-semibold px-7 py-3.5 hover:bg-primary/10 transition">
                <ShoppingBag className="h-4 w-4" /> Add to Cart
              </button>
              <button onClick={() => toggleWishlist(book)} aria-label="Wishlist"
                className={`grid h-12 w-12 place-items-center rounded-full border border-border transition ${wished ? "bg-primary text-primary-foreground" : "hover:border-primary"}`}>
                <Heart className={`h-5 w-5 ${wished ? "fill-current" : ""}`} />
              </button>
            </div>

            <button onClick={async () => {
              await addToCart(book, qty);
              navigate("/checkout");
            }}
              className="mt-3 w-full inline-flex items-center justify-center gap-2 rounded-full gradient-warm text-primary-foreground font-semibold px-7 py-3.5 hover:scale-[1.01] transition shadow-book">
              <Zap className="h-4 w-4" /> Buy Now
            </button>


            <div className="mt-8 grid grid-cols-2 gap-4">
              <Info Icon={Globe} label="Language" value={book.language} />
              <Info Icon={BookOpen} label="Format" value="Digital E-Book" />
            </div>
          </div>
        </Reveal>
      </section>

      {related.length > 0 && (
        <section className="container py-16">
          <Reveal>
            <h2 className="font-serif text-3xl md:text-4xl text-primary mb-8 text-center">You may also like</h2>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {related.map((b, i) => <BookCard key={b.slug} book={b} index={i} />)}
          </div>
        </section>
      )}
    </>
  );
};

const Info = ({ Icon, label, value }: { Icon: typeof Globe; label: string; value: string }) => (
  <div className="flex items-center gap-3 rounded-xl border border-border p-3">
    <div className="grid h-10 w-10 place-items-center rounded-full bg-secondary text-primary"><Icon className="h-4 w-4" /></div>
    <div>
      <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="text-sm font-semibold">{value}</p>
    </div>
  </div>
);

export default Product;
