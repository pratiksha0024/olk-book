import { Header } from "./Header";
import { Footer } from "./Footer";
import { Preloader } from "./Preloader";
import { WhatsAppFab } from "./WhatsAppFab";

export const Layout = ({ children }: { children: React.ReactNode }) => (
  <div className="flex min-h-screen flex-col">
    <Preloader />
    <Header />
    <main className="flex-1">{children}</main>
    <Footer />
    <WhatsAppFab />
  </div>
);
