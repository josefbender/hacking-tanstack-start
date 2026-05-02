import { createFileRoute, Link } from "@tanstack/react-router";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getAllCurrentUserPostsFn } from "@/lib/posts";
import { IconPlus } from "@tabler/icons-react";

export const Route = createFileRoute("/_layout/_auth/edit/")({
  loader: async () => await getAllCurrentUserPostsFn(),
  component: EditPostsPage,
});

function EditPostsPage() {
  const posts = Route.useLoaderData();

  return (
    <div>
      <h1 className="mb-4">Edit Posts</h1>
      <Link to="/posts/new">
        <Card className="transition-colors hover:bg-accent/50">
          <CardHeader>
            <CardTitle>
              <p>
                <IconPlus className="inline size-4 mb-1 mr-2" />
                New Blog Post
              </p>
            </CardTitle>
            <CardDescription>Write a new blog post.</CardDescription>
          </CardHeader>
        </Card>
      </Link>
      {posts.length === 0 ? (
        <p className="text-muted-foreground">No posts yet.</p>
      ) : (
        <div className="space-y-4">
          {posts.map((post) => (
            <Link
              key={post.id}
              to="/edit/$postId"
              params={{ postId: post.id }}
            >
              <Card className="transition-colors hover:bg-accent/50">
                <CardHeader>
                  <CardTitle>{post.title}</CardTitle>
                  <CardDescription>
                    By {post.author_email} &middot;{" "}
                    {new Date(post.created_at).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
