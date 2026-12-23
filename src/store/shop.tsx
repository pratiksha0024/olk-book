import { createContext, useContext, useEffect, useRef, useState, ReactNode } from "react";
import { toast } from "sonner";
import type { Book } from "@/lib/books";
import { api } from "@/lib/api";
import { useAuth } from "@/store/auth";

type Item = { slug: string; qty: number };

type ShopState = {
  cart: Item[];
  wishlist: string[];
  addToCart: (book: Book, qty?: number) => Promise<void>;
  removeFromCart: (slug: string) => void;
  updateQty: (slug: string, qty: number) => void;
  clearCart: () => void;
  /** Re-read the bag from the server (e.g. after a purchase) */
  refreshCart: () => Promise<void>;
  toggleWishlist: (book: Book) => void;
  isWishlisted: (slug: string) => boolean;
  cartCount: number;
  wishlistCount: number;
};

type ServerView = { cart: { slug: string; qty: number }[]; wishlist: string[] };

const ShopContext = createContext<ShopState | null>(null);

const GUEST_CART = "aoeb_cart";
const GUEST_WISH = "aoeb_wishlist";

const load = <T,>(key: string, fallback: T): T => {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
};
const save = (key: string, v: unknown) => { try { localStorage.setItem(key, JSON.stringify(v)); } catch { /* ignore */ } };

/**
 * Guests: cart is kept in the browser.
 * Signed-in users: cart ("bag") and wishlist are stored on their account in MongoDB.
 * When a guest signs in, their browser cart is merged into the account.
 */
export const ShopProvider = ({ children }: { children: ReactNode }) => {
  const { user, ready } = useAuth();
  const [cart, setCart] = useState<Item[]>(() => load(GUEST_CART, []));
  const [wishlist, setWishlist] = useState<string[]>(() => load(GUEST_WISH, []));
  const loggedIn = !!user;
  const syncedFor = useRef<string | null>(null);

  const apply = (v: ServerView) => {
    setCart(v.cart.map((i) => ({ slug: i.slug, qty: i.qty })));
    setWishlist(v.wishlist);
  };

  // On sign-in: merge guest cart into the account, then load the account's bag
  useEffect(() => {
    if (!ready) return;
    if (!user) {
      if (syncedFor.current) {
        // just signed out → show an empty guest cart
        syncedFor.current = null;
        setCart([]);
        setWishlist([]);
      }
      return;
    }
    if (syncedFor.current === user.id) return;
    syncedFor.current = user.id;
    const guestCart = load<Item[]>(GUEST_CART, []);
    const guestWish = load<string[]>(GUEST_WISH, []);
    const req = guestCart.length || guestWish.length
      ? api<ServerView>("/cart/merge", { body: { cart: guestCart, wishlist: guestWish } })
      : api<ServerView>("/cart");
    req
      .then((v) => {
        apply(v);
        save(GUEST_CART, []);
        save(GUEST_WISH, []);
      })
      .catch((e) => toast.error(e.message || "Could not load your bag"));
  }, [user, ready]);

  // Guests: persist in the browser
  useEffect(() => { if (ready && !loggedIn) save(GUEST_CART, cart); }, [cart, loggedIn, ready]);
  useEffect(() => { if (ready && !loggedIn) save(GUEST_WISH, wishlist); }, [wishlist, loggedIn, ready]);

  const sync = (p: Promise<ServerView>) =>
    p.then(apply).catch((e) => toast.error(e.message || "Could not update your bag"));

  const addToCart = async (book: Book, qty = 1) => {
    setCart((prev) => {
      const ex = prev.find((i) => i.slug === book.slug);
      if (ex) return prev.map((i) => (i.slug === book.slug ? { ...i, qty: i.qty + qty } : i));
      return [...prev, { slug: book.slug, qty }];
    });
    if (loggedIn) await sync(api("/cart/items", { body: { slug: book.slug, qty } }));
    toast.success("Added to cart", { description: book.title.slice(0, 60) });
  };

  const removeFromCart = (slug: string) => {
    setCart((p) => p.filter((i) => i.slug !== slug));
    if (loggedIn) sync(api(`/cart/items/${encodeURIComponent(slug)}`, { method: "DELETE" }));
  };

  const updateQty = (slug: string, qty: number) => {
    const q = Math.max(1, qty);
    setCart((p) => p.map((i) => (i.slug === slug ? { ...i, qty: q } : i)));
    if (loggedIn) sync(api(`/cart/items/${encodeURIComponent(slug)}`, { method: "PATCH", body: { qty: q } }));
  };

  const clearCart = () => {
    setCart([]);
    if (loggedIn) sync(api("/cart", { method: "DELETE" }));
  };

  const refreshCart = async () => {
    if (loggedIn) await sync(api("/cart"));
  };

  const toggleWishlist = (book: Book) => {
    const has = wishlist.includes(book.slug);
    setWishlist((prev) => (has ? prev.filter((s) => s !== book.slug) : [...prev, book.slug]));
    if (has) toast("Removed from wishlist");
    else toast.success("Added to wishlist", { description: book.title.slice(0, 60) });
    if (loggedIn) sync(api(`/cart/wishlist/${encodeURIComponent(book.slug)}`, { method: "POST" }));
  };

  const isWishlisted = (slug: string) => wishlist.includes(slug);

  return (
    <ShopContext.Provider
      value={{
        cart, wishlist, addToCart, removeFromCart, updateQty, clearCart, refreshCart,
        toggleWishlist, isWishlisted,
        cartCount: cart.reduce((s, i) => s + i.qty, 0),
        wishlistCount: wishlist.length,
      }}
    >
      {children}
    </ShopContext.Provider>
  );
};

export const useShop = () => {
  const ctx = useContext(ShopContext);
  if (!ctx) throw new Error("useShop must be used within ShopProvider");
  return ctx;
};
