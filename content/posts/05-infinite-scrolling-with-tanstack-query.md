Building infinite scroll or load-more patterns is straightforward with `useInfiniteQuery`. This specialized hook manages paginated data as a series of pages, handling the complexity of fetching, caching, and merging results so you can focus on the UI.

## The useInfiniteQuery Hook

`useInfiniteQuery` is similar to `useQuery`, but designed for data that comes in pages:

```tsx
import { useInfiniteQuery } from "@tanstack/react-query";

function PostFeed() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useInfiniteQuery({
    queryKey: ["posts"],
    queryFn: ({ pageParam }) =>
      fetch(`/api/posts?cursor=${pageParam}&limit=20`).then((res) =>
        res.json(),
      ),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });

  if (isLoading) return <Spinner />;
  if (error) return <Error message={error.message} />;

  return (
    <div>
      {data.pages.flatMap((page) =>
        page.posts.map((post) => <PostCard key={post.id} post={post} />),
      )}
      {hasNextPage && (
        <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? "Loading more..." : "Load More"}
        </button>
      )}
    </div>
  );
}
```

## Key Concepts

### Pages Array

Unlike `useQuery` which stores a single data value, `useInfiniteQuery` stores an array of pages. Each call to `fetchNextPage` adds a new page to this array.

```tsx
// data.pages structure
[
  { posts: [...], nextCursor: 20 },   // Page 1
  { posts: [...], nextCursor: 40 },   // Page 2
  { posts: [...], nextCursor: null },  // Page 3 (last page)
]
```

### Page Params

- **`initialPageParam`**: The parameter used for the first page fetch.
- **`getNextPageParam`**: A function that receives the last page and returns the param for the next page. Return `undefined` to signal there are no more pages.

## Implementing Scroll-Based Triggers

Instead of a "Load More" button, you can trigger fetching automatically when the user scrolls near the bottom. The Intersection Observer API makes this clean:

```tsx
import { useEffect, useRef } from "react";

function InfinitePostFeed() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } =
    useInfiniteQuery({
      queryKey: ["posts"],
      queryFn: fetchPosts,
      initialPageParam: 0,
      getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
    });

  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loadMoreRef.current || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <div>
      {data?.pages.flatMap((page) =>
        page.posts.map((post) => <PostCard key={post.id} post={post} />),
      )}
      <div ref={loadMoreRef}>{isFetchingNextPage && <Spinner />}</div>
    </div>
  );
}
```

## Bidirectional Infinite Scrolling

Some use cases — like chat applications — need to scroll in both directions. TanStack Query supports this with `fetchPreviousPage` and `getPreviousPageParam`:

```tsx
const { data, fetchNextPage, fetchPreviousPage, hasNextPage, hasPreviousPage } =
  useInfiniteQuery({
    queryKey: ["messages", channelId],
    queryFn: ({ pageParam }) => fetchMessages(channelId, pageParam),
    initialPageParam: "latest",
    getNextPageParam: (lastPage) => lastPage.olderCursor,
    getPreviousPageParam: (firstPage) => firstPage.newerCursor,
  });
```

## Flattening Pages for Rendering

Since data is stored as an array of pages, you'll typically flatten it for rendering:

```tsx
// Simple flat list
const allPosts = data?.pages.flatMap((page) => page.posts) ?? [];

// With select for automatic flattening
const { data: allPosts } = useInfiniteQuery({
  queryKey: ["posts"],
  queryFn: fetchPosts,
  initialPageParam: 0,
  getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  select: (data) => data.pages.flatMap((page) => page.posts),
});
```

## Refetching Infinite Queries

When an infinite query is invalidated, all pages are refetched in order. This ensures your data stays consistent. If you only want to refetch the first page, you can use `refetchPage`:

```tsx
queryClient.invalidateQueries({
  queryKey: ["posts"],
  refetchPage: (page, index) => index === 0,
});
```

## Handling Loading and Error States

Infinite queries provide granular loading states:

- **`isLoading`**: True during the initial load (no pages yet).
- **`isFetchingNextPage`**: True when fetching the next page.
- **`isFetchingPreviousPage`**: True when fetching the previous page.
- **`isFetching`**: True whenever any fetch is in progress (including background refetches).

Use these to show appropriate loading indicators:

```tsx
{
  isLoading && <FullPageSpinner />;
}
{
  isFetchingNextPage && <InlineSpinner />;
}
{
  !hasNextPage && <p>You've reached the end!</p>;
}
```

## Performance Tips

- **Virtualize long lists**: Combine with TanStack Virtual to only render visible items.
- **Keep page sizes reasonable**: 20-50 items per page is a good starting point.
- **Use `placeholderData`** to show the previous data while new pages load, preventing layout shifts.

`useInfiniteQuery` handles the tricky parts of pagination — cursor management, page merging, cache invalidation — while giving you full control over the UI. Whether you're building a social feed, a product catalog, or a chat interface, it provides a solid foundation.

> This post is AI generated and only serves as an example. Please consult the official docs.
