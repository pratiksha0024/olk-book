import { Reveal } from "@/components/Reveal";

const Section = ({ title, children }: { title: string; children: React.ReactNode }) => (
  <Reveal>
    <div className="mb-8">
      <h2 className="font-serif text-2xl text-primary mb-3">{title}</h2>
      <div className="text-muted-foreground leading-relaxed space-y-3">{children}</div>
    </div>
  </Reveal>
);

const Terms = () => (
  <>
    <section className="gradient-warm text-primary-foreground">
      <div className="container py-16 text-center">
        <h1 className="font-serif text-5xl">Terms & Conditions</h1>
        <p className="mt-3 text-primary-foreground/85">Last updated: {new Date().getFullYear()}</p>
      </div>
    </section>
    <section className="container py-14 max-w-3xl">
      <Section title="Acceptance of terms">
        <p>By accessing this site you agree to be bound by these terms. If you do not agree, please do
          not use the site.</p>
      </Section>
      <Section title="Products & licensing">
        <p>All e-books sold are licensed for personal, non-commercial use by a single reader.
          Redistribution, resale or public sharing of files is strictly prohibited.</p>
      </Section>
      <Section title="Pricing & payments">
        <p>Prices are listed in Indian Rupees (₹) and may change without notice. Payments are
          processed securely. Promotional discounts may have additional conditions.</p>
      </Section>
      <Section title="Delivery">
        <p>E-books are delivered digitally. Once payment is confirmed, you'll receive download
          access via email or in your account.</p>
      </Section>
      <Section title="Refunds">
        <p>Due to the digital nature of our products, refunds are generally not offered. If you face
          a download issue, please contact us within 7 days for assistance.</p>
      </Section>
      <Section title="Intellectual property">
        <p>All content (text, covers, images) belongs to the author. No part may be reproduced
          without written permission.</p>
      </Section>
      <Section title="Limitation of liability">
        <p>We provide the site "as is". We're not liable for indirect damages arising from use of
          the site or its products.</p>
      </Section>
      <Section title="Governing law">
        <p>These terms are governed by the laws of India, with jurisdiction in Pune, Maharashtra.</p>
      </Section>
    </section>
  </>
);

export default Terms;
