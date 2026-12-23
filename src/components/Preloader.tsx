import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import logo from "@/assets/logo.png";

export const Preloader = () => {
  const [show, setShow] = useState(true);
  const { pathname } = useLocation();

  useEffect(() => {
    setShow(true);
    const t = setTimeout(() => setShow(false), 900);
    return () => clearTimeout(t);
  }, [pathname]);

  if (!show) return null;
  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm animate-fade-in">
      <div className="relative">
        <img src={logo} alt="" width={96} height={96} className="h-24 w-24 animate-float" />
        <div className="absolute inset-0 rounded-full animate-glow-pulse" />
      </div>
      <p className="mt-6 font-serif text-2xl text-primary tracking-wide">Alka Oak's E-Book Shoppy</p>
      <div className="mt-4 h-1 w-48 overflow-hidden rounded-full bg-secondary">
        <div className="h-full w-1/2 rounded-full gradient-warm animate-marquee" />
      </div>
    </div>
  );
};
