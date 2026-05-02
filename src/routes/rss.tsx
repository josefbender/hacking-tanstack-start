import xmlEscape from "xml-escape";
import { createFileRoute } from "@tanstack/react-router";
import { getAllPostsFn } from "@/lib/posts";
import { Post } from "@/lib/posts.server";

export const Route = createFileRoute("/rss")({
  server: {
    handlers: {
      GET: async () => {
        const posts = await getAllPostsFn();
        const rss = mapPostsToRSS(posts);
        return new Response(rss, {
          headers: {
            "Content-Type": "application/rss+xml",
          },
        });
      },
    },
  },
});
function mapPostsToRSS(posts: Post[]) {
  const items = posts
    .map(
      (post) => `
    <item>
      <title>${xmlEscape(post.title)}</title>
      <link>http://localhost:3000/posts/${post.id}</link>
      <description>${xmlEscape(post.content)}</description>
      <author>${xmlEscape(post.author_email)}</author>
      <pubDate>${new Date(post.created_at).toUTCString()}</pubDate>
    </item>
  `,
    )
    .join("");

  return `
  <?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
    <channel>
      <title>Your Blog Title</title>
      <link>http://localhost:3000</link>
      <description>A description of your blog</description>
      ${items}
    </channel>
  </rss>
  `;
}
