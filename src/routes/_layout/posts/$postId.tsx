import { ErrorLoadingPost } from "@/components/ErrorLoadingPost";
import { LoadingPostSkeleton } from "@/components/LoadingPostSkeleton";
import { Button } from "@/components/ui/button";
import { getPostFn } from "@/lib/posts";
import { seoHead } from "@/lib/seo";
import { Link, createFileRoute, notFound } from "@tanstack/react-router";
import ReactMarkdown from "react-markdown";

export const Route = createFileRoute("/_layout/posts/$postId")({
  loader: async ({ params }) => {
    const post = await getPostFn({ data: { postId: params.postId } });
    if (!post) {
      throw notFound();
    }
    return { post };
  },
  pendingComponent: LoadingPostSkeleton,
  errorComponent: ErrorLoadingPost,
  component: PostViewPage,
  head: ({ loaderData }) =>
    loaderData
      ? seoHead({
          title: loaderData.post.title,
          description: `Read the post "${loaderData.post.title}" by ${loaderData.post.author_email}`,
          image: "/blog-images/" + loaderData.post.id,
          blog: {
            author: loaderData.post.author_email,
            createdDate: loaderData.post.created_at,
          },
        })
      : {},
});

function PostViewPage() {
  const { post } = Route.useLoaderData();

  return (
    <div>
      <div className="mb-4">
        <Link to="/posts">
          <Button variant="ghost" size="sm">
            &larr; Back to posts
          </Button>
        </Link>
      </div>

      <article>
        <header className="mb-6">
          <h1 className="mb-2 text-3xl font-bold">{post.title}</h1>
          <p className="text-muted-foreground text-sm">
            By {post.author_email} &middot;{" "}
            {new Date(post.created_at).toLocaleDateString()}
            {post.updated_at !== post.created_at && (
              <>
                {" "}
                &middot; Updated{" "}
                {new Date(post.updated_at).toLocaleDateString()}
              </>
            )}
          </p>
        </header>

        <div className="prose prose-invert">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </article>
    </div>
  );
}
