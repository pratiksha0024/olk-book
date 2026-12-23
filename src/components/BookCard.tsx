import { Link, useNavigate } from "react-router-dom";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { useShop } from "@/store/shop";
import { type Book, formatPrice, cleanTitle } from "@/lib/books";
import { cn } from "@/lib/utils";

export const BookCard = ({ book, index = 0 }: { book: Book; index?: number }) => {
  const { addToCart, toggleWishlist, isWishlisted } = useShop();
  const navigate = useNavigate();
  const wished = isWishlisted(book.slug);

  const goToProduct = () => navigate(`/product/${book.slug}`);

  const stop = (fn: () => void) => (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };

  return (
    <article
      role="link"
      tabIndex={0}
      onClick={goToProduct}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          goToProduct();
        }
      }}
      className="group relative flex flex-col rounded-xl bg-card border border-border/60 overflow-hidden hover-lift animate-fade-in-up cursor-pointer focus:outline-none focus:ring-2 focus:ring-primary"
      style={{ animationDelay: `${(index % 12) * 60}ms` }}
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-paper">
        {book.oldPrice && book.price && book.price < book.oldPrice && (
          <span className="absolute top-3 left-3 z-10 rounded-full gradient-warm text-primary-foreground text-[10px] font-bold uppercase tracking-wider px-2.5 py-1">
            Sale
          </span>
        )}
        <span className="absolute top-3 right-3 z-10 rounded-full bg-background/90 backdrop-blur text-foreground text-[10px] font-medium px-2 py-1">
          {book.language}
        </span>
        <img
          src={book.image}
          alt={book.title}
          loading="lazy"
          className="h-full w-full object-contain p-4 transition-transform duration-700 group-hover:scale-110"
        />
        {/* hover overlay */}
        <div className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-500 bg-gradient-to-t from-maroon-deep/90 to-maroon-deep/0 p-3 flex justify-center gap-2">
          <IconBtn label="Quick view" onClick={stop(goToProduct)}><Eye className="h-4 w-4" /></IconBtn>
          <IconBtn label="Wishlist" onClick={stop(() => toggleWishlist(book))} active={wished}>
            <Heart className={cn("h-4 w-4", wished && "fill-current")} />
          </IconBtn>
          <IconBtn label="Add to cart" onClick={stop(() => addToCart(book))}><ShoppingBag className="h-4 w-4" /></IconBtn>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <h3 className="font-serif text-base leading-snug line-clamp-2 min-h-[2.8em] group-hover:text-primary transition">
          {cleanTitle(book.title)}
        </h3>
        {book.number != null && (
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground mt-1">E-Book #{book.number}</p>
        )}
        <div className="mt-3 flex items-center gap-2 mt-auto pt-3">
          {book.oldPrice && book.price && book.price < book.oldPrice && (
            <span className="text-sm text-muted-foreground line-through">{formatPrice(book.oldPrice)}</span>
          )}
          <span className="text-lg font-bold text-primary">{formatPrice(book.price)}</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            onClick={stop(() => addToCart(book))}
            className="rounded-md border border-primary/60 text-primary text-sm font-semibold py-2.5 transition hover:bg-primary/10"
          >
            Add to Cart
          </button>
          <button
            onClick={stop(() => { addToCart(book); navigate("/checkout"); })}
            className="rounded-md gradient-warm text-primary-foreground text-sm font-semibold py-2.5 transition hover:opacity-90 hover:shadow-glow"
          >
            Buy Now
          </button>
        </div>
      </div>
    </article>
  );
};


const IconBtn = ({ children, onClick, label, active }: { children: React.ReactNode; onClick?: (e: React.MouseEvent) => void; label: string; active?: boolean }) => (
  <button
    aria-label={label}
    onClick={onClick}
    className={cn(
      "grid h-9 w-9 place-items-center rounded-full bg-background/95 text-foreground hover:bg-accent hover:text-accent-foreground transition",
      active && "bg-primary text-primary-foreground"
    )}
  >
    {children}
  </button>
);
