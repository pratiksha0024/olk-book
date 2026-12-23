import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Flame, Sparkles, Flower2 } from "lucide-react";
import oakPoster from "@/assets/oak-poster.jpg.asset.json";
import lotusImg from "@/assets/hero-alka-oak.jpeg.asset.json";
import aboutImg from "@/assets/about-books.jpg";
import { books, CATEGORIES } from "@/lib/books";
import { BookCard } from "@/components/BookCard";
import { Reveal } from "@/components/Reveal";

const CATEGORY_CARDS: { n: string; t: string; d: string; cat: string }[] = [
  { n: "०१", t: "मराठी ईपुस्तके", d: "भक्ति मार्ग प्रदीप, गुरुचरित्र, श्रीपाद श्रीवल्लभ, लीला वैभव", cat: CATEGORIES[0] },
  { n: "०२", t: "मराठी – सरमिसळ लेखन", d: "शशिकांत ओक यांचे सरमिसळ विषयांवरील लेखन", cat: CATEGORIES[1] },
  { n: "०३", t: "नाडी ग्रंथ मराठी", d: "मराठी नाडी ग्रंथ ई-पुस्तके व प्रेझेंटेशन्स", cat: CATEGORIES[2] },
  { n: "०४", t: "Naadi – Multi-lingual", d: "English, हिन्दी, गुजराती, तमिळ नाड़ी ग्रंथ भविष्य ई-पुस्तके", cat: CATEGORIES[3] },
  { n: "०५", t: "ऑटोरायटिंग, स्व लेखन, गूढ विद्या, OCCULT ARTS", d: "ऑटोरायटिंग, स्व लेखन, गूढ विद्या आणि OCCULT ARTS संबंधित ग्रंथ", cat: CATEGORIES[4] },
  { n: "०६", t: "बोध अंधश्रद्धेचा", d: "अंधश्रद्धा निर्मूलन व विवेकवादी विचार", cat: CATEGORIES[5] },
  { n: "०७", t: "Battle of Haldi Ghati", d: "The Battle of Haldi Ghati and other Battles (English)", cat: CATEGORIES[6] },
  { n: "०८", t: "हल्दीघाटी की लड़ाईयां", d: "मराठी–हिन्दी – हल्दीघाटी तथा अन्य लड़ाईयां", cat: CATEGORIES[7] },
  { n: "०९", t: "ताजमहाल वास्तू", d: "ताजमहाल वास्तूवर नवा प्रकाश", cat: CATEGORIES[8] },
  { n: "१०", t: "शिवाजी महाराजांच्या लढाया", d: "छत्रपती शिवाजी महाराजांच्या ऐतिहासिक लढाया", cat: CATEGORIES[9] },
  { n: "११", t: "पेशवेकालीन लढाया", d: "पेशवेकालीन कालखंडातील महत्त्वाच्या लढाया", cat: CATEGORIES[10] },
  { n: "१२", t: "मराठी : हवाईदलातील माझे दिवस", d: "भारतीय हवाईदलातील आठवणी आणि किस्से", cat: CATEGORIES[11] },
  { n: "१३", t: "My Days In The Air Force", d: "Memoirs and anecdotes from the Indian Air Force", cat: CATEGORIES[12] },
  { n: "१४", t: "प्राचार्य गळतगे – डार्विनवादी सिद्धांत", d: "प्राचार्य अद्वयानंद गळतगे यांचे विज्ञानवादी व बुद्धिवादी लेखन", cat: CATEGORIES[13] },
  { n: "१५", t: "विज्ञान आणि बुद्धिवाद", d: "प्राचार्य अद्वयानंद गळतगे यांच्या पुस्तकातील प्रकरणे", cat: CATEGORIES[14] },
  { n: "१६", t: "अंनिसवाल्यांचा खरा चेहरा", d: "अंनिसवाल्यांवरील माहितीपूर्ण लेखन", cat: CATEGORIES[15] },
];

const Home = () => {
  const featured = books.filter((b) => b.image).slice(0, 8);
  const onSale = books.filter((b) => b.oldPrice && b.price && b.price < b.oldPrice).slice(0, 4);
  const newArrivals = [...books].reverse().filter((b) => b.image).slice(0, 6);
  const bestSellers = [...books]
    .sort((a, b) => {
      const sa = a.totalSales ?? 0, sb = b.totalSales ?? 0;
      if (sb !== sa) return sb - sa;
      const da = a.oldPrice && a.price ? (a.oldPrice - a.price) / a.oldPrice : 0;
      const db = b.oldPrice && b.price ? (b.oldPrice - b.price) / b.oldPrice : 0;
      return db - da;
    })
    .filter((b) => b.image)
    .slice(0, 8);
  const total = books.length;

  return (
    <>

      {/* LOTUS FESTIVAL INTRO */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 -z-10 opacity-60"
          style={{ background: "radial-gradient(ellipse at center, hsl(var(--gold-soft) / 0.5), transparent 70%)" }} />
        <div className="container max-w-5xl rounded-[2rem] border-2 border-gold/40 gradient-paper shadow-elegant px-6 md:px-12 py-12 relative">
          <div className="pointer-events-none absolute -inset-1 rounded-[2.2rem] gradient-gold opacity-15 blur-2xl -z-10" />

          <Reveal direction="left">
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl gradient-gold opacity-20 blur-2xl" />
              <img
                src={lotusImg.url}
                alt="अलका ओक ई-बुक शॉपी — ज्ञानसरोवरातील कमलोत्सव"
                loading="lazy"
                className="relative rounded-3xl shadow-elegant w-full object-cover"
              />
            </div>
          </Reveal>
          <Reveal direction="right" delay={150} className="mt-10 text-center">
            <p className="inline-flex items-center justify-center gap-2 text-xs uppercase tracking-[0.3em] text-gold mb-3">
              <Flower2 className="h-4 w-4" /> ज्ञानसरोवरातील कमलोत्सव
            </p>
            <h2 className="font-deva text-3xl md:text-4xl text-primary leading-snug">
              🌸 अलका ओक ई-बुक शॉपी – <span className="text-gradient-gold">ज्ञानसरोवरातील कमलोत्सव</span> 🌸
            </h2>
            <div className="mt-5 space-y-4 font-deva text-muted-foreground leading-relaxed text-[17px] max-w-3xl mx-auto">
              <p>
                विंग कमांडर शशिकांत ओक यांचे इतिहास, अध्यात्म, सैन्यकथा, विज्ञान, ध्यान, स्थापत्य व नाडीशास्त्र अशा विविध
                विषयांवरील लेखन — विचारकमळांसारखे येथे उमलले आहे.
              </p>
              <p className="italic text-primary/80">
                प्रत्येक पुस्तक एक कमळ… प्रत्येक विषय एक सुगंध…
              </p>
              <p>
                आधुनिक तंत्रज्ञानाने सजलेला हा डिजिटल कमलोत्सव आता तुमच्यासाठी खुला आहे!
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* POPULAR BY CATEGORY */}
      <section className="container py-16">
        <Reveal>
          <div className="text-center mb-10">
            <p className="ornate-divider text-xs uppercase tracking-[0.3em] mb-3"><BookOpen className="h-3.5 w-3.5" /> Browse Collections</p>
            <h2 className="font-serif text-4xl md:text-5xl text-primary">Popular by Category</h2>
            <p className="text-muted-foreground mt-2 font-deva">विषयानुसार ग्रंथसंपदा शोधा</p>
          </div>
        </Reveal>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {CATEGORY_CARDS.map((c, i) => (
            <Reveal key={c.t} delay={i * 60}>
              <Link
                to={`/shop?cat=${encodeURIComponent(c.cat)}`}
                className="group relative block h-full rounded-2xl bg-card border border-border/60 p-6 hover-lift overflow-hidden"
              >
                <div className="absolute -top-6 -right-6 h-24 w-24 rounded-full gradient-gold opacity-10 group-hover:opacity-30 transition" />
                <div className="flex items-start gap-4">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl gradient-warm text-primary-foreground font-serif text-lg shadow-book">
                    {c.n}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-deva text-lg text-primary leading-snug group-hover:text-primary/80 transition">
                      {c.t}
                    </h3>
                    <p className="mt-2 text-sm text-muted-foreground font-deva line-clamp-3">{c.d}</p>
                    <span className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-gold story-link">
                      Explore <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      {/* BEST SELLERS */}
      {bestSellers.length > 0 && (
        <section className="container py-16">
          <Reveal>
            <div className="text-center mb-10">
              <p className="ornate-divider text-xs uppercase tracking-[0.3em] mb-3"><Flame className="h-3.5 w-3.5" /> Reader Favourites</p>
              <h2 className="font-serif text-4xl md:text-5xl text-primary">Best Sellers</h2>
              <p className="text-muted-foreground mt-2">Our most-loved titles across every language</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {bestSellers.map((b, i) => <BookCard key={b.slug} book={b} index={i} />)}
          </div>
        </section>
      )}

      {/* DISCOUNTED */}
      {onSale.length > 0 && (
        <section className="container py-16">
          <Reveal>
            <div className="text-center mb-10">
              <p className="ornate-divider text-xs uppercase tracking-[0.3em] mb-3"><Sparkles className="h-3.5 w-3.5" /> Special Prices</p>
              <h2 className="font-serif text-4xl md:text-5xl text-primary">Discounted E-Books</h2>
              <p className="text-muted-foreground mt-2">Limited-time offers on selected titles</p>
            </div>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {onSale.map((b, i) => <BookCard key={b.slug} book={b} index={i} />)}
          </div>
        </section>
      )}


      {/* FEATURED */}
      <section className="container py-16">
        <Reveal>
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gold mb-2">Curated Picks</p>
              <h2 className="font-serif text-4xl md:text-5xl text-primary">Featured Reads</h2>
            </div>
            <Link to="/shop" className="story-link text-primary font-semibold inline-flex items-center gap-2">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
          {featured.map((b, i) => <BookCard key={b.slug} book={b} index={i} />)}
        </div>
      </section>

      {/* ABOUT BLOCK */}
      <section className="relative py-20">
        <div className="container grid md:grid-cols-2 gap-12 items-center">
          <Reveal>
            <div className="relative">
              <img src={aboutImg} alt="Open book with golden particles" loading="lazy"
                className="rounded-2xl shadow-elegant w-full" />
              <div className="absolute -bottom-6 -right-6 hidden md:block rounded-2xl gradient-gold p-6 text-accent-foreground shadow-glow animate-float">
                <p className="text-3xl font-bold font-serif">{total}+</p>
                <p className="text-xs uppercase tracking-wider">Books Published</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={150}>
            <p className="text-xs uppercase tracking-[0.3em] text-gold mb-3">About the Author</p>
            <h2 className="font-serif text-4xl md:text-5xl text-primary leading-tight">
              A lifetime devoted to <span className="text-gradient-gold">stories & wisdom</span>
            </h2>
            <p className="mt-5 text-muted-foreground leading-relaxed">
              Wing Commander Shashikant Oak (b. 1949, Pune) served the Indian Air Force for 32 years
              before turning his passion into prose. Since 1994 he has researched the South-Indian
              Naadi Granth tradition — and his work spans Marathi, Hindi and English readers worldwide.
            </p>
            <p className="mt-4 text-muted-foreground leading-relaxed">
              From Naadi philosophy and Maratha history to memoirs and fiction — every title is a
              window into India's living heritage.
            </p>
            <Link to="/about" className="mt-7 inline-flex items-center gap-2 rounded-full gradient-warm text-primary-foreground font-semibold px-7 py-3.5 hover:scale-105 transition">
              Read Full Story <ArrowRight className="h-4 w-4" />
            </Link>
          </Reveal>
        </div>
      </section>

      {/* NEW ARRIVALS */}
      <section className="container py-16">
        <Reveal>
          <div className="text-center mb-10">
            <p className="text-xs uppercase tracking-[0.3em] text-gold mb-2">Fresh from the Press</p>
            <h2 className="font-serif text-4xl md:text-5xl text-primary">New Arrivals</h2>
          </div>
        </Reveal>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {newArrivals.map((b, i) => <BookCard key={b.slug} book={b} index={i} />)}
        </div>
      </section>

      {/* PROMO POSTER */}
      <section className="container py-16">
        <Reveal>
          <div className="grid md:grid-cols-2 gap-10 items-center rounded-3xl bg-card border border-border/60 p-6 md:p-10 shadow-elegant">
            <div className="relative mx-auto max-w-sm">
              <div className="absolute -inset-4 rounded-2xl gradient-gold opacity-20 blur-2xl" />
              <img src={oakPoster.url} alt="Wing Commander Shashikant Oak — Get any 10 e-books in Rs 100 only" loading="lazy" className="relative rounded-2xl shadow-book w-full" />
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] text-gold mb-3">Special Offer</p>
              <h2 className="font-serif text-3xl md:text-4xl text-primary leading-tight">
                Any E-Book for just <span className="text-gradient-gold">₹10</span>
              </h2>
              <p className="mt-3 font-deva text-lg text-primary/80">वाचा कोणतेही E-Book फक्त १० रुपयांत</p>
              <p className="mt-4 text-muted-foreground leading-relaxed">
                Get any <strong>10 e-books for just ₹100</strong> — explore Wing Commander Shashikant Oak's
                distinctive writings on history, spirituality, Naadi philosophy, autowriting, and more.
                Read at pleasure on mobile or laptop.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/shop" className="inline-flex items-center gap-2 rounded-full gradient-gold text-accent-foreground font-semibold px-7 py-3.5 shadow-glow hover:scale-105 transition">
                  Grab the Offer <ArrowRight className="h-4 w-4" />
                </Link>
                <a href="https://wa.me/919881901049" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full border border-border px-7 py-3.5 hover:bg-muted transition">
                  संपर्क: 9881901049
                </a>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* CTA */}
      <section className="container py-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl gradient-warm text-primary-foreground p-12 md:p-16 text-center shadow-elegant">
            <div className="absolute inset-0 opacity-10">
              <div className="absolute -top-10 -left-10 h-60 w-60 rounded-full bg-accent blur-3xl" />
              <div className="absolute -bottom-10 -right-10 h-60 w-60 rounded-full bg-primary-glow blur-3xl" />
            </div>
            <div className="relative">
              <h2 className="font-serif text-4xl md:text-5xl">Begin your reading journey today</h2>
              <p className="mt-4 text-primary-foreground/85 max-w-xl mx-auto">
                Hundreds of e-books, instantly delivered. Perfect for your morning chai or quiet evenings.
              </p>
              <Link to="/shop" className="mt-8 inline-flex items-center gap-2 rounded-full bg-background text-primary font-semibold px-8 py-4 hover:scale-105 transition">
                Explore Shop <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Reveal>
      </section>
    </>
  );
};

const Stat = ({ n, label }: { n: string; label: string }) => (
  <div>
    <p className="font-serif text-3xl text-accent">{n}</p>
    <p className="text-xs uppercase tracking-wider">{label}</p>
  </div>
);

export default Home;
