import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { z } from "zod";
import { createPostFn, createPostInputSchema } from "@/lib/posts";

export const Route = createFileRoute("/_layout/_auth/posts/new")({
  component: CreatePostPage,
});

type CreatePostFormValues = z.infer<typeof createPostInputSchema>;

function CreatePostPage() {
  const navigate = useNavigate();
  const clientCreatePostFn = useServerFn(createPostFn);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CreatePostFormValues>({
    resolver: zodResolver(createPostInputSchema),
  });

  const onSubmit = async (data: CreatePostFormValues) => {
    try {
      const post = await clientCreatePostFn({ data });
      navigate({ to: "/posts/$postId", params: { postId: post.id } });
    } catch (error) {
      setError("root", {
        message: error instanceof Error ? error.message : "Failed to create post",
      });
    }
  };

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">New Post</h1>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FieldGroup>
          <Field>
            <FieldLabel htmlFor="title">Title</FieldLabel>
            <Input
              id="title"
              placeholder="Post title"
              {...register("title")}
            />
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
              {isSubmitting ? "Publishing..." : "Publish"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate({ to: "/posts" })}
            >
              Cancel
            </Button>
          </div>
        </FieldGroup>
      </form>
    </div>
  );
}
