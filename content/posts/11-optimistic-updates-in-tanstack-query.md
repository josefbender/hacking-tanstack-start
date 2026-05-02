Optimistic updates make your app feel instant by updating the UI before the server responds. Instead of showing a loading spinner and waiting, you immediately reflect the user's action in the interface and reconcile with the server response afterward. TanStack Query provides a clean pattern for implementing this.

## The Basic Pattern

Every optimistic update follows three steps:

1. **Snapshot** the current data.
2. **Optimistically update** the cache.
3. **Roll back** if the server returns an error.

```tsx
const queryClient = useQueryClient();

const toggleLikeMutation = useMutation({
  mutationFn: (postId: string) => toggleLike(postId),

  onMutate: async (postId) => {
    // Step 0: Cancel in-flight queries to prevent overwrites
    await queryClient.cancelQueries({ queryKey: ["posts", postId] });

    // Step 1: Snapshot current data
    const previousPost = queryClient.getQueryData(["posts", postId]);

    // Step 2: Optimistically update
    queryClient.setQueryData(["posts", postId], (old: Post) => ({
      ...old,
      liked: !old.liked,
      likeCount: old.liked ? old.likeCount - 1 : old.likeCount + 1,
    }));

    // Return snapshot for potential rollback
    return { previousPost };
  },

  onError: (error, postId, context) => {
    // Step 3: Roll back on error
    queryClient.setQueryData(["posts", postId], context?.previousPost);
  },

  onSettled: (data, error, postId) => {
    // Always refetch to ensure server/client consistency
    queryClient.invalidateQueries({ queryKey: ["posts", postId] });
  },
});
```

## Why Cancel Queries First?

Before applying an optimistic update, you should cancel any in-flight queries for the same data. If you don't, a refetch response could arrive after your optimistic update and overwrite it with stale data.

```tsx
await queryClient.cancelQueries({ queryKey: ["posts", postId] });
```

This cancels the request but keeps the cached data intact.

## Real-World Example: Reordering a List

Drag-and-drop reordering is a perfect candidate for optimistic updates. Without them, items would snap back to their original position while waiting for the server:

```tsx
const reorderMutation = useMutation({
  mutationFn: ({ itemId, newIndex }: { itemId: string; newIndex: number }) =>
    reorderItem(itemId, newIndex),

  onMutate: async ({ itemId, newIndex }) => {
    await queryClient.cancelQueries({ queryKey: ["items"] });
    const previousItems = queryClient.getQueryData<Item[]>(["items"]);

    queryClient.setQueryData<Item[]>(["items"], (old) => {
      if (!old) return old;
      const items = [...old];
      const currentIndex = items.findIndex((item) => item.id === itemId);
      const [removed] = items.splice(currentIndex, 1);
      items.splice(newIndex, 0, removed);
      return items;
    });

    return { previousItems };
  },

  onError: (error, variables, context) => {
    queryClient.setQueryData(["items"], context?.previousItems);
  },

  onSettled: () => {
    queryClient.invalidateQueries({ queryKey: ["items"] });
  },
});
```

## Real-World Example: Inline Editing

Inline editing fields benefit from optimistic updates — the user sees their change immediately:

```tsx
const updateFieldMutation = useMutation({
  mutationFn: ({
    id,
    field,
    value,
  }: {
    id: string;
    field: string;
    value: string;
  }) => updateRecord(id, { [field]: value }),

  onMutate: async ({ id, field, value }) => {
    await queryClient.cancelQueries({ queryKey: ["record", id] });
    const previousRecord = queryClient.getQueryData(["record", id]);

    queryClient.setQueryData(["record", id], (old: Record) => ({
      ...old,
      [field]: value,
    }));

    return { previousRecord };
  },

  onError: (error, { id }, context) => {
    queryClient.setQueryData(["record", id], context?.previousRecord);
    toast.error("Failed to save. Your change has been reverted.");
  },

  onSettled: (data, error, { id }) => {
    queryClient.invalidateQueries({ queryKey: ["record", id] });
  },
});
```

## Updating Multiple Cache Entries

Sometimes a mutation affects multiple queries. For example, toggling a like might need to update both the individual post and the posts list:

```tsx
onMutate: async (postId) => {
  await queryClient.cancelQueries({ queryKey: ['posts'] })

  const previousPost = queryClient.getQueryData(['posts', postId])
  const previousPosts = queryClient.getQueryData(['posts'])

  // Update individual post
  queryClient.setQueryData(['posts', postId], (old: Post) => ({
    ...old,
    liked: !old.liked,
  }))

  // Update post in list
  queryClient.setQueryData(['posts'], (old: Post[]) =>
    old?.map((post) =>
      post.id === postId ? { ...post, liked: !post.liked } : post
    )
  )

  return { previousPost, previousPosts }
},

onError: (error, postId, context) => {
  queryClient.setQueryData(['posts', postId], context?.previousPost)
  queryClient.setQueryData(['posts'], context?.previousPosts)
},
```

## When to Use Optimistic Updates

Optimistic updates add complexity. Use them when:

- **The action is very likely to succeed** (>99% success rate).
- **Perceived latency matters** (likes, toggles, reordering, inline edits).
- **The rollback UX is acceptable** (users won't lose significant work).

Skip them when:

- **The action frequently fails** (e.g., creating resources with complex validation).
- **The rollback would be confusing** (e.g., a purchase or payment).
- **A loading state is expected** (e.g., form submissions, file uploads).

## Tips for Robust Optimistic Updates

1. **Always invalidate on settled**: The `onSettled` callback runs after both success and error, making it the right place to ensure the cache eventually matches the server.
2. **Handle concurrent mutations**: If users can trigger the same mutation rapidly (e.g., toggling a like), each `onMutate` should read the latest cache state.
3. **Show rollback feedback**: When an optimistic update is rolled back, show a toast or notification so the user understands what happened.
4. **Keep snapshots minimal**: Only snapshot the data you need for rollback, not entire query caches.

Optimistic updates are one of the most impactful UX patterns you can implement. TanStack Query's mutation lifecycle makes the pattern clean and predictable, turning what would otherwise be complex cache management into a straightforward three-step process.

> This post is AI generated and only serves as an example. Please consult the official docs.
