import { useEffect, useState } from "react";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { Hero } from "../components/Hero";
import { Ask } from "../components/Section";
import { SEO } from "../components/SEO";
import { formatDate, pagePosts, type PostCard } from "../lib/posts";

export default function BlogIndex() {
  const [posts, setPosts] = useState<PostCard[] | null>(pagePosts);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    fetch("/api/posts")
      .then((response) => {
        if (!response.ok) throw new Error(String(response.status));
        return response.json();
      })
      .then((data) => {
        if (Array.isArray(data)) setPosts(data);
      })
      .catch(() => setFailed(true));
  }, []);

  return (
    <div className="site">
      <SEO
        title="El Dorado Hills Lawn Care Articles | EDH Landscaping"
        description="Lawn care, watering, cleanup and seasonal yard advice for homes in El Dorado Hills and nearby towns."
        path="/blog"
        crumbs={[{ name: "Articles", path: "/blog" }]}
      />
      <SiteHeader />
      <main id="main">
        <Hero title="Articles">
          <p>Lawn care and yard advice for homes and shared spaces around here.</p>
        </Hero>
        <section className="sec">
          {posts && posts.length > 0 && (
            <ul className="posts">
              {posts.map((post) => (
                <li key={post.slug}>
                  <a href={`/blog/${post.slug}`}>
                    {post.coverImageUrl ? (
                      <img
                        src={post.coverImageUrl}
                        alt=""
                        width="630"
                        height="420"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <span />
                    )}
                    <div>
                      <time dateTime={post.publishedAt ?? undefined}>
                        {formatDate(post.publishedAt)}
                      </time>
                      <h2>{post.title}</h2>
                      {post.excerpt && <p>{post.excerpt}</p>}
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          )}
          {!posts && failed && (
            <p className="after">The articles didn't load. Refresh the page to try again.</p>
          )}
          {posts?.length === 0 && <p className="after">No articles yet.</p>}
        </section>
        <Ask href="/#request" />
      </main>
      <SiteFooter />
    </div>
  );
}
