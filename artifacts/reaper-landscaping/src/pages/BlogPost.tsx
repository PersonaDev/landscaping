import { useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { SEO } from "../components/SEO";
import { PHONE_DISPLAY, PHONE_HREF } from "../lib/site";
import { formatDate, pagePost, readingTime, type Post } from "../lib/posts";
import NotFound from "./not-found";

/** Also rendered at build time with placeholder text, which the server swaps for the real article. */
export function ArticleView({
  post,
  date = formatDate(post.publishedAt),
  minutes = readingTime(post.body),
}: {
  post: Post;
  date?: string;
  minutes?: string;
}) {
  return (
    <div className="site">
      <SEO
        title={`${post.title} | EDH Landscaping`}
        description={post.excerpt}
        path={`/blog/${post.slug}`}
        pageType="article"
        image={post.coverImageUrl ?? undefined}
        article={{ publishedAt: post.publishedAt }}
        crumbs={[
          { name: "Articles", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
      />
      <SiteHeader />
      <main id="main" className="blog-post-page">
        <header className="blog-post-masthead">
          <div className="blog-post-masthead-inner">
            <a href="/blog" className="blog-back-link">
              <ArrowLeft size={16} aria-hidden="true" /> Articles
            </a>
            <h1>{post.title}</h1>
            <p className="blog-post-deck">{post.excerpt}</p>
            <p className="blog-post-meta">
              <time dateTime={post.publishedAt ?? undefined}>{date}</time>
              <span>{minutes} min read</span>
            </p>
          </div>
        </header>
        <div className="blog-post-wrap">
          {post.coverImageUrl && (
            <figure className="blog-cover-frame">
              <img src={post.coverImageUrl} alt="" className="blog-cover-image" />
            </figure>
          )}
          <div className="blog-reading-layout">
            <article>
              <div className="blog-article-body" dangerouslySetInnerHTML={{ __html: post.body }} />
            </article>
            <aside className="blog-quote-card" aria-label="Request a quote">
              <p className="blog-quote-card-title">Want help with your yard?</p>
              <p>Tell us what it needs and we'll text or call with a price.</p>
              <a className="btn btn-go" href="/#request">
                Request a quote
              </a>
              <a className="blog-quote-phone" href={PHONE_HREF}>
                Call {PHONE_DISPLAY}
              </a>
            </aside>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

export default function BlogPost({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const [post, setPost] = useState<Post | null>(() => pagePost(slug));
  const [state, setState] = useState<"loading" | "missing" | "failed">("loading");

  useEffect(() => {
    if (pagePost(slug)) return;
    fetch(`/api/posts/${encodeURIComponent(slug)}`)
      .then(async (response) => {
        if (response.status === 404) return setState("missing");
        if (!response.ok) throw new Error(String(response.status));
        setPost(await response.json());
      })
      .catch(() => setState("failed"));
  }, [slug]);

  if (post) return <ArticleView post={post} />;
  if (state === "missing") return <NotFound />;
  return (
    <div className="site">
      <SiteHeader />
      <main id="main" className="sec sec-first" style={{ minHeight: "60vh" }}>
        {state === "failed" ? (
          <p>The article didn't load. Refresh the page to try again.</p>
        ) : (
          <p>Loading the article…</p>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
