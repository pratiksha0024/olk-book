import { Link } from "react-router-dom";
import { Calendar, ArrowRight, User } from "lucide-react";
import { posts, formatDate } from "@/lib/posts";
import { Reveal } from "@/components/Reveal";

const Blog = () => {
  return (
    <>
      <section className="gradient-warm text-primary-foreground">
        <div className="container py-16 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-accent mb-3">Journal</p>
          <h1 className="font-serif text-5xl md:text-6xl">Our Latest Articles</h1>
          <p className="mt-4 text-primary-foreground/85">
            Reflections, stories and insights from Wing Commander Shashikant Oak
          </p>
        </div>
      </section>

      <section className="container py-14">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((p, i) => (
            <Reveal key={p.slug} delay={i * 80}>
              <article className="group h-full flex flex-col rounded-2xl overflow-hidden bg-card border border-border/60 hover-lift">
                <Link to={`/blog/${p.slug}`} className="relative block aspect-[16/10] overflow-hidden bg-paper">
                  {p.image ? (
                    <img
                      src={p.image}
                      alt={p.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                    />
                  ) : (
                    <div className="h-full w-full grid place-items-center text-primary/40 font-serif text-2xl">
                      Blog
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-md bg-accent text-accent-foreground text-[10px] font-bold uppercase tracking-wider px-2.5 py-1">
                    Blog
                  </span>
                </Link>
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-center gap-4 text-[11px] uppercase tracking-wider text-muted-foreground mb-3">
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" /> {formatDate(p.date) || "Jun 2025"}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <User className="h-3.5 w-3.5" /> Alka Oak
                    </span>
                  </div>
                  <Link to={`/blog/${p.slug}`}>
                    <h2 className="font-serif text-xl leading-snug text-primary hover:text-primary/70 transition line-clamp-3">
                      {p.title}
                    </h2>
                  </Link>
                  <p className="mt-3 text-sm text-muted-foreground line-clamp-3 flex-1">{p.excerpt}</p>
                  <Link
                    to={`/blog/${p.slug}`}
                    className="mt-4 inline-flex items-center gap-1.5 text-primary font-semibold text-sm story-link"
                  >
                    Read More <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
};

export default Blog;
