import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Award, Globe, Plane } from "lucide-react";
import aboutVideo from "@/assets/about-oak.mp4.asset.json";
import { Reveal } from "@/components/Reveal";


const About = () => (
  <>
    <section className="gradient-warm text-primary-foreground">
      <div className="container py-20 text-center">
        <p className="text-xs uppercase tracking-[0.3em] text-accent mb-3">Our Story</p>
        <h1 className="font-serif text-5xl md:text-6xl">About Us</h1>
        <p className="mt-4 max-w-2xl mx-auto text-primary-foreground/85">
          A lifetime devoted to research, writing and sharing India's living heritage.
        </p>
      </div>
    </section>

    <section className="container py-16 grid md:grid-cols-2 gap-12 items-center">
      <Reveal>
        <video
          src={aboutVideo.url}
          controls
          playsInline
          preload="metadata"
          className="rounded-2xl shadow-elegant w-full max-h-[560px] bg-foreground/5"
        />
      </Reveal>

      <Reveal delay={150}>
        <p className="text-xs uppercase tracking-[0.3em] text-gold mb-3">Wing Cdr. Shashikant Oak</p>
        <h2 className="font-serif text-4xl text-primary leading-tight">
          From the Indian Air Force to the world of <span className="text-gradient-gold">e-books</span>
        </h2>
        <p className="mt-5 text-muted-foreground leading-relaxed">
          Born on 31st July 1949 in Pune, Shashikant Oak completed his post-graduation from
          Chintamanrao Commerce College, Sangli, before joining the Indian Air Force as a Pilot
          Officer in July 1971. Over 32 years of service, he was posted across India in payroll,
          accounts, audit and internal-security leadership roles.
        </p>
        <p className="mt-4 text-muted-foreground leading-relaxed">
          A keen writer from his service days — contributing crosswords and articles to Hindi and
          Marathi periodicals — he turned full-time to research and writing after retirement.
        </p>
      </Reveal>
    </section>

    <section className="container py-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[
        { Icon: Plane, t: "32 Years", d: "Indian Air Force service" },
        { Icon: BookOpen, t: "230+ Books", d: "Across 3 languages" },
        { Icon: Globe, t: "Worldwide", d: "Readers across continents" },
        { Icon: Award, t: "First Prize", d: "2012 Naadi Granth Special" },
      ].map(({ Icon, t, d }, i) => (
        <Reveal key={t} delay={i * 80}>
          <div className="rounded-2xl bg-card border border-border p-6 text-center hover-lift">
            <div className="grid h-14 w-14 mx-auto place-items-center rounded-full gradient-warm text-primary-foreground">
              <Icon className="h-6 w-6" />
            </div>
            <p className="mt-4 font-serif text-2xl text-primary">{t}</p>
            <p className="text-sm text-muted-foreground">{d}</p>
          </div>
        </Reveal>
      ))}
    </section>

    <section className="container py-16">
      <Reveal>
        <div className="rounded-3xl bg-paper border border-border p-10 md:p-14 max-w-4xl mx-auto">
          <h2 className="font-serif text-3xl md:text-4xl text-primary text-center">The Naadi Granth Journey</h2>
          <p className="ornate-divider text-xs uppercase tracking-[0.3em] my-4">Since 1994</p>
          <p className="text-muted-foreground leading-relaxed mt-4">
            Since 1994, Shashikant Oak has been deeply engaged with the renowned South-Indian
            <strong> Naadi Granth</strong> tradition — ancient palm-leaf manuscripts said to contain
            personal life-readings authored by sages such as Maharshi Agastya and Bhrigu. Through
            interviews, workshops, lectures and articles, he has introduced readers to the
            extraordinary scholarly heritage of these ancient seers.
          </p>
          <p className="text-muted-foreground leading-relaxed mt-4">
            His books — written in English, Hindi and Marathi — explore Naadi philosophy, Maratha
            history, biographies of unsung heroes, and personal experiences. In 2012 his work received
            the <strong>First Prize</strong> in a special Naadi Granth issue, and he has presented at
            international workshops on Indology in Chennai.
          </p>
        </div>
      </Reveal>
    </section>

    <section className="container py-12 text-center">
      <Link to="/shop" className="inline-flex items-center gap-2 rounded-full gradient-warm text-primary-foreground font-semibold px-8 py-4 hover:scale-105 transition">
        Explore the Library <ArrowRight className="h-4 w-4" />
      </Link>
    </section>
  </>
);

export default About;
