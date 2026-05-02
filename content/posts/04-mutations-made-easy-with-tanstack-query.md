Handling data mutations — creating, updating, and deleting resources — is a breeze with TanStack Query. While `useQuery` handles reading data, `useMutation` is its counterpart for writing data. Together, they give you a complete toolkit for managing server state.

## The useMutation Hook

At its simplest, `useMutation` wraps an async function that modifies data on the server:

```tsx
import { useMutation } from "@tanstack/react-query";

function CreatePost() {
  const mutation = useMutation({
    mutationFn: (newPost: { title: string; content: string }) =>
      fetch("/api/posts", {
        method: "POST",
        body: JSON.stringify(newPost),
        headers: { "Content-Type": "application/json" },
      }).then((res) => res.json()),
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        mutation.mutate({
          title: formData.get("title") as string,
          content: formData.get("content") as string,
        });
      }}
    >
      <input name="title" placeholder="Title" />
      <textarea name="content" placeholder="Content" />
      <button type="submit" disabled={mutation.isPending}>
        {mutation.isPending ? "Creating..." : "Create Post"}
      </button>
      {mutation.isError && <p>Error: {mutation.error.message}</p>}
      {mutation.isSuccess && <p>Post created!</p>}
    </form>
  );
}
```

## Mutation States

Like queries, mutations have clear state indicators:

- **`idle`**: The mutation hasn't been triggered yet.
- **`pending`**: The mutation is in progress.
- **`error`**: The mutation failed.
- **`success`**: The mutation completed successfully.

## Invalidating Queries After Mutations

The most common pattern after a successful mutation is to invalidate related queries so they refetch fresh data:

```tsx
const queryClient = useQueryClient();

const mutation = useMutation({
  mutationFn: createPost,
  onSuccess: () => {
    // Invalidate and refetch the posts list
    queryClient.invalidateQueries({ queryKey: ["posts"] });
  },
});
```

This ensures your UI always reflects the latest server state after a mutation.

## Updating Cache Directly

Sometimes you already know what the server response will look like, so you can update the cache directly instead of refetching:

```tsx
const mutation = useMutation({
  mutationFn: updatePost,
  onSuccess: (updatedPost) => {
    // Update the individual post in cache
    queryClient.setQueryData(["posts", updatedPost.id], updatedPost);

    // Update the post in the list cache
    queryClient.setQueryData(["posts"], (old: Post[]) =>
      old.map((post) => (post.id === updatedPost.id ? updatedPost : post)),
    );
  },
});
```

## Optimistic Updates

For the best user experience, you can update the UI before the server responds and roll back if the mutation fails:

```tsx
const mutation = useMutation({
  mutationFn: updatePost,
  onMutate: async (updatedFields) => {
    // Cancel outgoing refetches
    await queryClient.cancelQueries({ queryKey: ["posts", updatedFields.id] });

    // Snapshot the previous value
    const previousPost = queryClient.getQueryData(["posts", updatedFields.id]);

    // Optimistically update
    queryClient.setQueryData(["posts", updatedFields.id], (old: Post) => ({
      ...old,
      ...updatedFields,
    }));

    // Return snapshot for rollback
    return { previousPost };
  },
  onError: (err, variables, context) => {
    // Roll back on error
    queryClient.setQueryData(["posts", variables.id], context?.previousPost);
  },
  onSettled: () => {
    // Always refetch to ensure consistency
    queryClient.invalidateQueries({ queryKey: ["posts"] });
  },
});
```

## Mutation Callbacks

`useMutation` provides lifecycle callbacks at two levels:

### Hook-level callbacks (defined in useMutation options)

```tsx
const mutation = useMutation({
  mutationFn: deletePost,
  onMutate: (variables) => {
    /* Before mutation fires */
  },
  onSuccess: (data, variables, context) => {
    /* On success */
  },
  onError: (error, variables, context) => {
    /* On error */
  },
  onSettled: (data, error, variables, context) => {
    /* Always runs */
  },
});
```

### Call-level callbacks (defined when calling mutate)

```tsx
mutation.mutate(postId, {
  onSuccess: () => {
    toast.success("Post deleted!");
    navigate({ to: "/posts" });
  },
  onError: (error) => {
    toast.error(`Failed to delete: ${error.message}`);
  },
});
```

Both levels run — hook-level first, then call-level. This is useful for separating concerns: cache invalidation in hook options, UI feedback in mutate callbacks.

## Using mutateAsync

If you prefer working with promises, use `mutateAsync` instead of `mutate`:

```tsx
async function handleSubmit() {
  try {
    const newPost = await mutation.mutateAsync({ title, content });
    navigate({ to: "/posts/$postId", params: { postId: newPost.id } });
  } catch (error) {
    // Handle error
  }
}
```

## Practical Tips

- **Always invalidate related queries** after mutations to keep the UI consistent.
- **Use optimistic updates sparingly** — they add complexity. Only use them where perceived performance matters most.
- **Disable submit buttons** while `isPending` is true to prevent double submissions.
- **Show error states** clearly so users know when something went wrong and can retry.

Mutations in TanStack Query are straightforward yet powerful. The combination of lifecycle callbacks, cache manipulation, and optimistic updates gives you fine-grained control over how your app handles write operations.

> This post is AI generated and only serves as an example. Please consult the official docs.
