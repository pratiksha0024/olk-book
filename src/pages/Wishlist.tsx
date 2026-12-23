import { Link } from "react-router-dom";
import { Heart, ArrowRight } from "lucide-react";
import { useShop } from "@/store/shop";
import { getBook } from "@/lib/books";
import { BookCard } from "@/components/BookCard";

const Wishlist = () => {
  const { wishlist } = useShop();
  const items = wishlist.map(getBook).filter(Boolean) as ReturnType<typeof getBook>[];

  return (
    <section className="container py-16">
      <h1 className="font-serif text-4xl md:text-5xl text-primary text-center mb-2">Your Wishlist</h1>
      <p className="text-center text-muted-foreground mb-10">{items.length} saved book{items.length !== 1 ? "s" : ""}</p>

      {items.length === 0 ? (
        <div className="text-center py-16 rounded-2xl bg-card border border-border">
          <Heart className="h-14 w-14 mx-auto text-muted-foreground" />
          <p className="mt-4 font-serif text-2xl">No favourites yet</p>
          <p className="text-muted-foreground mt-1">Tap the heart on any book to save it here.</p>
          <Link to="/shop" className="mt-6 inline-flex items-center gap-2 rounded-full gradient-warm text-primary-foreground font-semibold px-7 py-3.5">
            Browse Books <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {items.map((b, i) => <BookCard key={b!.slug} book={b!} index={i} />)}
        </div>
      )}
    </section>
  );
};

export default Wishlist;
