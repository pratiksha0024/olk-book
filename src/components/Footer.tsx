import { Link } from "react-router-dom";
import { Mail, Phone, MapPin, Facebook, Instagram, Youtube } from "lucide-react";
import logo from "@/assets/logo.png";

export const Footer = () => (
  <footer className="mt-24 bg-gradient-to-b from-transparent to-secondary/40 border-t border-border">
    <div className="container py-14 grid gap-10 md:grid-cols-4">
      <div className="md:col-span-1">
        <div className="flex items-center gap-3">
          <img src={logo} alt="Alka Oak's E-Book Shoppy" width={64} height={64} className="h-16 w-16 object-contain" />
          <div>
            <div className="font-serif text-lg font-bold text-primary">Alka Oak's</div>
            <div className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">E-Book Shoppy</div>
          </div>
        </div>
        <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
          More than 230 E-Books in English, Hindi and Marathi — read on your mobile or laptop, anytime.
        </p>
        <div className="mt-5 flex gap-3">
          {[Facebook, Instagram, Youtube].map((Icon, i) => (
            <a key={i} href="#" aria-label="social" className="grid h-9 w-9 place-items-center rounded-full bg-card border border-border hover:bg-primary hover:text-primary-foreground transition">
              <Icon className="h-4 w-4" />
            </a>
          ))}
        </div>
      </div>

      <div>
        <h4 className="font-serif text-lg text-primary mb-4">Shop</h4>
        <ul className="space-y-2 text-sm">
          <li><Link className="story-link" to="/shop">All Books</Link></li>
          <li><Link className="story-link" to="/shop?lang=Marathi">Marathi Books</Link></li>
          <li><Link className="story-link" to="/shop?lang=Hindi">Hindi Books</Link></li>
          <li><Link className="story-link" to="/shop?lang=English">English Books</Link></li>
          <li><Link className="story-link" to="/wishlist">Wishlist</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="font-serif text-lg text-primary mb-4">Information</h4>
        <ul className="space-y-2 text-sm">
          <li><Link className="story-link" to="/about">About Us</Link></li>
          <li><Link className="story-link" to="/contact">Contact</Link></li>
          <li><Link className="story-link" to="/blog">Blog</Link></li>
          <li><Link className="story-link" to="/account">My Account</Link></li>
          <li><Link className="story-link" to="/privacy">Privacy Policy</Link></li>
          <li><Link className="story-link" to="/terms">Terms & Conditions</Link></li>
        </ul>
      </div>

      <div>
        <h4 className="font-serif text-lg text-primary mb-4">Get in Touch</h4>
        <ul className="space-y-3 text-sm text-muted-foreground">
          <li className="flex gap-3"><MapPin className="h-4 w-4 text-primary mt-0.5" /> Pune, Maharashtra, India</li>
          <li className="flex gap-3"><Phone className="h-4 w-4 text-primary mt-0.5" /> <a href="tel:+919881901049" className="hover:text-primary">+91 98819 01049</a></li>
          <li className="flex gap-3"><Mail className="h-4 w-4 text-primary mt-0.5" /> <a href="mailto:shashioak@gmail.com" className="hover:text-primary break-all">shashioak@gmail.com</a></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-border/60">
      <div className="container py-5 flex flex-col sm:flex-row justify-between gap-2 text-xs text-muted-foreground">
        <p>© {new Date().getFullYear()} Alka Oak's E-Book Shoppy. All rights reserved.</p>
        <p>Crafted with ❤ for readers across the world.</p>
      </div>
    </div>
  </footer>
);
