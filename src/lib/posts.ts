import raw from "@/data/posts.json";

export type PostBlock = { tag: string; text: string };
export type Post = {
  slug: string;
  url: string;
  title: string;
  image: string;
  date: string;
  excerpt: string;
  content: PostBlock[];
};

export const posts: Post[] = raw as Post[];
export const getPost = (slug: string) => posts.find((p) => p.slug === slug);

export const formatDate = (iso: string) => {
  if (!iso) return "Jun 2025";
  try {
    const d = new Date(iso);
    return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
  } catch {
    return iso;
  }
};
