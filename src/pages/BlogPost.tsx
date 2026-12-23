import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { getPost, posts, formatDate } from "@/lib/posts";
import { Reveal } from "@/components/Reveal";

const BlogPost = () => {
  const { slug = "" } = useParams();
  const post = getPost(slug);

  if (!post) {
    return (
      <div className="container py-32 text-center">
        <h1 className="font-serif text-4xl text-primary">Article not found</h1>
        <Link to="/blog" className="mt-6 inline-block story-link text-primary">Back to blog</Link>
      </div>
    );
  }

  const others = posts.filter((p) => p.slug !== post.slug).slice(0, 3);

  return (
    <>
      <div className="container pt-8">
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to blog
        </Link>
      </div>

      <article className="container py-10 max-w-3xl">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.3em] text-gold">Article</p>
          <h1 className="mt-3 font-serif text-3xl md:text-5xl text-primary leading-tight">{post.title}</h1>
          <div className="mt-4 flex items-center gap-5 text-xs uppercase tracking-wider text-muted-foreground">
            <span className="inline-flex items-center gap-1.5"><Calendar className="h-3.5 w-3.5" /> {formatDate(post.date) || "Jun 2025"}</span>
            <span className="inline-flex items-center gap-1.5"><User className="h-3.5 w-3.5" /> Alka Oak</span>
          </div>
        </Reveal>

        {post.image && (
          <Reveal delay={120}>
            <img
              src={post.image}
              alt={post.title}
              className="mt-8 w-full rounded-2xl shadow-elegant aspect-[16/9] object-cover"
            />
          </Reveal>
        )}

        <Reveal delay={200}>
          <div className="prose prose-stone max-w-none mt-8 space-y-5">
            {post.content.map((block, i) => {
              if (block.tag === "h2")
                return <h2 key={i} className="font-serif text-2xl md:text-3xl text-primary mt-10">{block.text}</h2>;
              if (block.tag === "h3")
                return <h3 key={i} className="font-serif text-xl md:text-2xl text-primary mt-8">{block.text}</h3>;
              return <p key={i} className="text-muted-foreground leading-relaxed text-[15px]">{block.text}</p>;
            })}
          </div>
        </Reveal>

        <div className="mt-12 pt-8 border-t border-border">
          <a
            href={post.url}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-primary story-link"
          >
            View original article ↗
          </a>
        </div>
      </article>

      {others.length > 0 && (
        <section className="container py-16">
          <h2 className="font-serif text-3xl text-primary mb-8 text-center">More from the blog</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {others.map((p) => (
              <Link key={p.slug} to={`/blog/${p.slug}`}
                className="group rounded-2xl overflow-hidden bg-card border border-border/60 hover-lift">
                <div className="aspect-[16/10] overflow-hidden bg-paper">
                  {p.image && <img src={p.image} alt={p.title} className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110" />}
                </div>
                <div className="p-4">
                  <h3 className="font-serif text-lg text-primary line-clamp-2">{p.title}</h3>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </>
  );
};

export default BlogPost;
