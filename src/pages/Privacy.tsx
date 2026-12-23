import { Reveal } from "@/components/Reveal";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Reveal>
    <div className="mb-8">
      <h2 className="font-serif text-2xl text-primary mb-3">{title}</h2>
      <div className="text-muted-foreground leading-relaxed space-y-3">{children}</div>
    </div>
  </Reveal>
);

const Privacy = () => (
  <>
    <section className="gradient-warm text-primary-foreground">
      <div className="container py-16 text-center">
        <h1 className="font-serif text-5xl">Privacy Policy</h1>
        <p className="mt-3 text-primary-foreground/85">Last updated: {new Date().getFullYear()}</p>
      </div>
    </section>
    <section className="container py-14 max-w-3xl">
      <Section title="Introduction">
        <p>Alka Oak's E-Book Shoppy ("we", "us") respects your privacy. This policy explains what data
          we collect, how we use it, and the choices you have.</p>
      </Section>
      <Section title="Information we collect">
        <p>When you place an order or contact us, we collect your name, email, phone number, and
          delivery details. Browsing data (cart, wishlist) is stored locally on your device.</p>
      </Section>
      <Section title="How we use it">
        <p>To process your orders, deliver e-books, respond to support queries, and improve our
          services. We never sell your data to third parties.</p>
      </Section>
      <Section title="Cookies & local storage">
        <p>We use your browser's local storage to remember your cart and wishlist. Standard
          analytics cookies may be used to understand site traffic.</p>
      </Section>
      <Section title="Your rights">
        <p>You may request access to, correction of, or deletion of your personal information at any
          time by writing to <a href="mailto:shashioak@gmail.com" className="text-primary underline">shashioak@gmail.com</a>.</p>
      </Section>
      <Section title="Contact">
        <p>Questions about this policy? Reach us at +91 98819 01049 or shashioak@gmail.com.</p>
      </Section>
    </section>
  </>
);

export default Privacy;
