export interface PostCard {
  id?: number;
  title: string;
  slug: string;
  excerpt: string;
  coverImageUrl: string | null;
  publishedAt: string | null;
}

export interface Post extends PostCard {
  body: string;
}

/** Posts written into the page by the server, so articles show without waiting for a request. */
interface PageData {
  __EDH_POST__?: Post;
  __EDH_POSTS__?: PostCard[];
}

const data = globalThis as unknown as PageData;
export const pagePost = (slug: string) =>
  data.__EDH_POST__?.slug === slug ? data.__EDH_POST__ : null;
export const pagePosts = () => data.__EDH_POSTS__ ?? null;

export function formatDate(value: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "America/Los_Angeles",
  });
}

export function readingTime(html: string) {
  const words = html.replace(/<[^>]+>/g, " ").trim().split(/\s+/).filter(Boolean).length;
  return String(Math.max(1, Math.ceil(words / 220)));
}
