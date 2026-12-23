import { Link, NavLink, useNavigate } from "react-router-dom";
import { Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useState } from "react";
import { useShop } from "@/store/shop";
import logo from "@/assets/logo.png";
import { Button } from "@/components/ui/button";

const nav = [
  { to: "/", label: "Home" },
  { to: "/about", label: "About Us" },
  { to: "/shop", label: "Shop" },
  { to: "/blog", label: "Blog" },
  { to: "/contact", label: "Contact Us" },
];

export const Header = () => {
  const { cartCount, wishlistCount } = useShop();
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const nav2 = useNavigate();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    nav2(`/shop?q=${encodeURIComponent(q)}`);
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-background/85 backdrop-blur-xl">
      {/* announcement */}
      <div className="gradient-warm text-primary-foreground text-center text-xs sm:text-sm py-2 px-4 overflow-hidden">
        <div className="animate-fade-in">
          ✦ 230+ E-Books in Marathi, Hindi & English — Read on mobile or laptop ✦ Free preview on most titles
        </div>
      </div>

      <div className="container flex items-center gap-4 py-4">
        <Link to="/" className="flex items-center gap-3 group shrink-0">
          <img src={logo} alt="Alka Oak's E-Book Shoppy logo" width={56} height={56} className="h-14 w-14 object-contain transition-transform group-hover:scale-110 drop-shadow" />
          <div className="leading-tight hidden sm:block">
            <div className="font-serif text-xl font-bold text-primary">Alka Oak's</div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">E-Book Shoppy</div>
          </div>
        </Link>

        <form onSubmit={submit} className="hidden md:flex flex-1 max-w-xl mx-auto">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search 230+ books — title, author, language…"
              className="w-full rounded-full border border-border bg-card pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40 transition"
            />
          </div>
        </form>

        <nav className="hidden lg:flex items-center gap-7 text-sm font-medium">
          {nav.map((n) => (
            <NavLink
              key={n.to}
              to={n.to}
              end={n.to === "/"}
              className={({ isActive }) =>
                `story-link transition ${isActive ? "text-primary" : "text-foreground/80 hover:text-primary"}`
              }
            >
              {n.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 ml-auto lg:ml-0">
          <Link to="/wishlist" aria-label="Wishlist" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-secondary transition">
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && <Badge>{wishlistCount}</Badge>}
          </Link>
          <Link to="/cart" aria-label="Cart" className="relative grid h-10 w-10 place-items-center rounded-full hover:bg-secondary transition">
            <ShoppingBag className="h-5 w-5" />
            {cartCount > 0 && <Badge>{cartCount}</Badge>}
          </Link>
          <Link to="/account" aria-label="Account" className="hidden sm:grid h-10 w-10 place-items-center rounded-full hover:bg-secondary transition">
            <User className="h-5 w-5" />
          </Link>
          <button onClick={() => setOpen(!open)} aria-label="Menu" className="lg:hidden grid h-10 w-10 place-items-center rounded-full hover:bg-secondary">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="lg:hidden border-t border-border bg-card animate-fade-in">
          <div className="container py-4 space-y-4">
            <form onSubmit={submit} className="flex">
              <div className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search books…"
                  className="w-full rounded-full border border-border bg-background pl-10 pr-4 py-2.5 text-sm" />
              </div>
            </form>
            <nav className="flex flex-col">
              {[...nav, { to: "/account", label: "My Account" }, { to: "/privacy", label: "Privacy Policy" }, { to: "/terms", label: "Terms & Conditions" }].map((n) => (
                <NavLink key={n.to} to={n.to} end={n.to === "/"} onClick={() => setOpen(false)}
                  className={({ isActive }) => `py-2.5 border-b border-border/60 ${isActive ? "text-primary font-semibold" : ""}`}>
                  {n.label}
                </NavLink>
              ))}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

const Badge = ({ children }: { children: React.ReactNode }) => (
  <span className="absolute -top-0.5 -right-0.5 grid place-items-center h-5 min-w-5 px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-bold animate-scale-in">
    {children}
  </span>
);
