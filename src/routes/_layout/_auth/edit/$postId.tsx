import { createFileRoute, notFound, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerFn } from "@tanstack/react-start";

import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { z } from "zod";
import {
  deletePostFn,
  getPostForEditingFn,
  updatePostFn,
  updatePostInputSchema,
} from "@/lib/posts";

type UpdatePostFormValues = z.infer<typeof updatePostInputSchema>;

export const Route = createFileRoute("/_layout/_auth/edit/$postId")({
  loader: async ({ params }) => {
    const post = await getPostForEditingFn({ data: { postId: params.postId } });
    if (!post) {
      throw notFound();
    }
    return post;
  },
  ssr: false,
  component: EditPostPage,
});

function EditPostPage() {
  const post = Route.useLoaderData();
  const navigate = useNavigate();
  const clientUpdatePostFn = useServerFn(updatePostFn);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<UpdatePostFormValues>({
    resolver: zodResolver(updatePostInputSchema),
    defaultValues: {
      postId: post.id,
      title: post.title,
      content: post.content,
    },
  });

  const onSubmit = async (data: UpdatePostFormValues) => {
    try {
      await clientUpdatePostFn({ data });
      navigate({ to: "/posts/$postId", params: { postId: post.id } });
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Update failed",
      });
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this post?")) return;
    await deletePostFn({ data: { postId: post.id } });
    navigate({ to: "/posts" });
  };

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Edit Post</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="title">Title</FieldLabel>
            <Input id="title" placeholder="Post title" {...register("title")} />
            <FieldError errors={[errors.title]} />
          </Field>
          <Field>
            <FieldLabel htmlFor="content">Content</FieldLabel>
            <Textarea
              id="content"
              placeholder="Write your post..."
              className="min-h-64"
              {...register("content")}
            />
            <FieldError errors={[errors.content]} />
          </Field>
          <FieldError errors={[errors.root]} />
          <div className="flex gap-2">
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                navigate({ to: "/posts/$postId", params: { postId: post.id } })
              }
            >
              Cancel
            </Button>
            <Button type="button" variant="destructive" onClick={handleDelete}>
              Delete
            </Button>
          </div>
        </FieldGroup>
      </form>
    </div>
  );
}
