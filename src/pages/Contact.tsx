import { useState } from "react";
import { Mail, Phone, MapPin, Send, MessageCircle } from "lucide-react";
import { toast } from "sonner";
import { Reveal } from "@/components/Reveal";

const Contact = () => {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Message sent!", { description: "We'll get back to you shortly." });
    setForm({ name: "", email: "", subject: "", message: "" });
  };

  return (
    <>
      <section className="gradient-warm text-primary-foreground">
        <div className="container py-20 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-accent mb-3">Say Hello</p>
          <h1 className="font-serif text-5xl md:text-6xl">Contact Us</h1>
          <p className="mt-4 max-w-xl mx-auto text-primary-foreground/85">
            Questions, suggestions, or bulk orders? We'd love to hear from you.
          </p>
        </div>
      </section>

      <section className="container py-16 grid md:grid-cols-3 gap-6">
        {[
          { Icon: Phone, title: "Phone", value: "+91 98819 01049", href: "tel:+919881901049" },
          { Icon: Mail, title: "Email", value: "shashioak@gmail.com", href: "mailto:shashioak@gmail.com" },
          { Icon: MapPin, title: "Location", value: "Pune, Maharashtra, India" },
        ].map(({ Icon, title, value, href }, i) => (
          <Reveal key={title} delay={i * 80}>
            <a href={href} className="block rounded-2xl bg-card border border-border p-6 text-center hover-lift">
              <div className="grid h-14 w-14 mx-auto place-items-center rounded-full gradient-warm text-primary-foreground">
                <Icon className="h-6 w-6" />
              </div>
              <p className="mt-4 text-xs uppercase tracking-wider text-muted-foreground">{title}</p>
              <p className="mt-1 font-serif text-lg text-primary break-all">{value}</p>
            </a>
          </Reveal>
        ))}
      </section>

      <section className="container py-10 grid lg:grid-cols-2 gap-10">
        <Reveal>
          <div>
            <h2 className="font-serif text-4xl text-primary">Send a message</h2>
            <p className="text-muted-foreground mt-2">Fill the form and we'll respond within 24 hours.</p>
            <form onSubmit={submit} className="mt-6 space-y-4">
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="Your name *" value={form.name} onChange={(v) => setForm({ ...form, name: v })} required />
                <Input label="Email *" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} required />
              </div>
              <Input label="Subject" value={form.subject} onChange={(v) => setForm({ ...form, subject: v })} />
              <label className="block">
                <span className="text-xs uppercase tracking-wider text-muted-foreground">Message *</span>
                <textarea required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/40" />
              </label>
              <button className="inline-flex items-center gap-2 rounded-full gradient-warm text-primary-foreground font-semibold px-7 py-3.5 hover:scale-105 transition">
                <Send className="h-4 w-4" /> Send Message
              </button>
            </form>
          </div>
        </Reveal>

        <Reveal delay={150}>
          <div className="rounded-2xl overflow-hidden h-full min-h-[420px] shadow-book border border-border">
            <iframe
              title="Pune map"
              src="https://www.openstreetmap.org/export/embed.html?bbox=73.79%2C18.46%2C73.99%2C18.62&layer=mapnik&marker=18.5204%2C73.8567"
              className="w-full h-full"
              loading="lazy"
            />
          </div>
        </Reveal>
      </section>

    </>
  );
};

const Input = ({ label, value, onChange, type = "text", required }: any) => (
  <label className="block">
    <span className="text-xs uppercase tracking-wider text-muted-foreground">{label}</span>
    <input type={type} required={required} value={value} onChange={(e) => onChange(e.target.value)}
      className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2.5 outline-none focus:ring-2 focus:ring-primary/40" />
  </label>
);

export default Contact;
