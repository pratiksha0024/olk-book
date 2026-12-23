import waIcon from "@/assets/whatsapp.jpg";

export const WhatsAppFab = () => (
  <a
    href="https://wa.me/919881901049?text=Hello%20Alka%20Oak's%20E-Book%20Shoppy"
    target="_blank"
    rel="noreferrer"
    aria-label="Chat on WhatsApp"
    className="fixed bottom-6 right-6 z-50 grid h-14 w-14 place-items-center rounded-full bg-white shadow-elegant transition-transform hover:scale-110 animate-glow-pulse overflow-hidden"
  >
    <img src={waIcon} alt="WhatsApp" className="h-full w-full object-cover" />
    <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-accent animate-ping" />
  </a>
);
