import type { AnyRouteMatch } from "@tanstack/react-router";

type SeoParams = {
  title: string;
  description: string;
  image?: string;
  blog?: {
    author: string;
    createdDate: string;
  };
  // when set to true, it adds a noindex meta tag to prevent search engines from indexing the page
  noIndex?: boolean;
};
type SeoMetaResult = {
  meta: AnyRouteMatch["meta"];
  scripts: AnyRouteMatch["scripts"];
};

export const seoHead = ({
  title,
  description,
  image,
  blog,
  noIndex,
}: SeoParams): SeoMetaResult => ({
  meta: [
    // Basic meta tags (minimum for SEO)
    { title } as const,
    {
      name: "description",
      content: description,
    },
    ...(noIndex ? [{ name: "robots", content: "noindex" }] : []),
    // Open Graph
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    ...(image ? [{ property: "og:image", content: image }] : []),
    { property: "og:type", content: "article" },
    // Twitter Card
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: description },
    ...(image ? [{ property: "twitter:image", content: image }] : []),
  ],
  scripts: blog
    ? [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: title,
            description,
            image,
            author: {
              "@type": "Person",
              name: blog.author,
            },
            datePublished: blog.createdDate,
          }),
        },
      ]
    : [],
});
