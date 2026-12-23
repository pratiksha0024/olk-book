import { useMemo, useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, Tag } from "lucide-react";
import { books, languages, cleanTitle, CATEGORIES } from "@/lib/books";
import { BookCard } from "@/components/BookCard";

const shortLabel = (name: string) => {
  const m = name.match(/^([०-९\d]+[.\s]?)\s*(.*)$/);
  const rest = (m ? m[2] : name).trim();
  return rest.length > 42 ? rest.slice(0, 40) + "…" : rest;
};

const Shop = () => {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState(params.get("q") || "");
  const [lang, setLang] = useState(params.get("lang") || "All");
  const [cat, setCat] = useState(params.get("cat") || "All");
  const [sort, setSort] = useState("featured");
  const [page, setPage] = useState(1);
  const perPage = 24;

  // keep local state in sync when URL params change (e.g. clicking a category link)
  useEffect(() => {
    setQ(params.get("q") || "");
    setLang(params.get("lang") || "All");
    setCat(params.get("cat") || "All");
  }, [params]);

  useEffect(() => {
    const next: Record<string, string> = {};
    if (q) next.q = q;
    if (lang !== "All") next.lang = lang;
    if (cat !== "All") next.cat = cat;
    setParams(next, { replace: true });
    setPage(1);
  }, [q, lang, cat]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    let r = books.filter((b) => {
      if (lang !== "All" && b.language !== lang) return false;
      if (cat !== "All" && !(b.categories ?? []).includes(cat)) return false;
      if (needle) {
        const hay = `${cleanTitle(b.title)} ${b.title} ${b.description ?? ""} ${b.shortDescription ?? ""} ${(b.categories ?? []).join(" ")}`.toLowerCase();
        if (!hay.includes(needle)) return false;
      }
      return true;
    });
    if (sort === "price-asc") r = [...r].sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    if (sort === "price-desc") r = [...r].sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
    if (sort === "name") r = [...r].sort((a, b) => cleanTitle(a.title).localeCompare(cleanTitle(b.title)));
    return r;
  }, [q, lang, cat, sort]);



  const paged = filtered.slice(0, page * perPage);

  return (
    <>
      {/* page hero */}
      <section className="gradient-warm text-primary-foreground">
        <div className="container py-16 text-center">
          <p className="text-xs uppercase tracking-[0.3em] text-accent mb-3">Library</p>
          <h1 className="font-serif text-5xl md:text-6xl">Shop All Books</h1>
          <p className="mt-4 text-primary-foreground/85">{books.length} carefully crafted titles in Marathi, Hindi & English</p>
        </div>
      </section>

      <section className="container py-10">
        {/* toolbar */}
        <div className="flex flex-wrap items-center gap-3 mb-8 rounded-2xl bg-card border border-border/60 p-4 shadow-book">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search titles…"
              className="w-full rounded-full border border-border bg-background pl-10 pr-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/40"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-muted-foreground"><SlidersHorizontal className="inline h-3.5 w-3.5 mr-1" />Language:</span>
            {["All", ...languages].map((l) => (
              <button key={l} onClick={() => setLang(l)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium border transition ${lang === l ? "gradient-warm text-primary-foreground border-transparent" : "border-border hover:border-primary"}`}>
                {l}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <span className="text-xs uppercase tracking-wider text-muted-foreground whitespace-nowrap"><Tag className="inline h-3.5 w-3.5 mr-1" />Category:</span>
            <select value={cat} onChange={(e) => setCat(e.target.value)}
              className="flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm max-w-[320px]">
              <option value="All">All Categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{shortLabel(c)}</option>
              ))}
            </select>
          </div>


          <select value={sort} onChange={(e) => setSort(e.target.value)}
            className="rounded-full border border-border bg-background px-4 py-2 text-sm">
            <option value="featured">Featured</option>
            <option value="name">Name (A → Z)</option>
            <option value="price-asc">Price (low → high)</option>
            <option value="price-desc">Price (high → low)</option>
          </select>
        </div>

        <p className="text-sm text-muted-foreground mb-5">
          Showing <strong>{paged.length}</strong> of {filtered.length} books
        </p>

        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-serif text-2xl text-primary">No books match your search</p>
            <button onClick={() => { setQ(""); setLang("All"); }} className="mt-4 text-primary story-link">Clear filters</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {paged.map((b, i) => <BookCard key={b.slug} book={b} index={i} />)}
          </div>
        )}

        {paged.length < filtered.length && (
          <div className="text-center mt-12">
            <button onClick={() => setPage((p) => p + 1)}
              className="rounded-full gradient-warm text-primary-foreground font-semibold px-8 py-3.5 hover:scale-105 transition">
              Load More Books
            </button>
          </div>
        )}
      </section>
    </>
  );
};

export default Shop;
