TanStack Router and TanStack Query work beautifully together. Both libraries come from the same ecosystem and are designed to complement each other. By combining route loaders with query prefetching, you get data that's ready before the route renders — no loading spinners on navigation.

## The Integration Pattern

The core idea: use TanStack Router's `loader` function to prefetch TanStack Query data. The route ensures the data is in the cache before the component mounts, and the component uses `useQuery` to read from that cache.

```tsx
// Route definition
const postRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/posts/$postId",
  loader: async ({ params, context: { queryClient } }) => {
    await queryClient.ensureQueryData(postQueryOptions(params.postId));
  },
  component: PostPage,
});

// Query options factory
function postQueryOptions(postId: string) {
  return {
    queryKey: ["posts", postId],
    queryFn: () => fetchPost(postId),
  };
}

// Component
function PostPage() {
  const { postId } = postRoute.useParams();
  const { data: post } = useQuery(postQueryOptions(postId));

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </article>
  );
}
```

## Setting Up the QueryClient in Router Context

First, make the `QueryClient` available to all route loaders through router context:

```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createRouter, RouterProvider } from "@tanstack/react-router";

const queryClient = new QueryClient();

const router = createRouter({
  routeTree,
  context: { queryClient },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
```

Define the router context type:

```tsx
import type { QueryClient } from "@tanstack/react-query";

const rootRoute = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  component: RootComponent,
});
```

Now every route's `loader` receives `context.queryClient`.

## ensureQueryData vs prefetchQuery

Both methods populate the cache, but they behave differently:

### ensureQueryData

```tsx
loader: async ({ params, context: { queryClient } }) => {
  await queryClient.ensureQueryData(postQueryOptions(params.postId));
};
```

- Returns the data (useful if the loader needs it).
- **Only fetches if data is missing or stale**.
- Throws on error (route error boundaries catch it).

### prefetchQuery

```tsx
loader: ({ params, context: { queryClient } }) => {
  queryClient.prefetchQuery(postQueryOptions(params.postId));
};
```

- Returns void.
- **Fires and forgets** — doesn't block navigation.
- Never throws — errors are silently caught.

**Use `ensureQueryData`** when the data is critical and you want to block navigation until it's ready.
**Use `prefetchQuery`** when the data is supplementary and you'd rather show the page immediately with a loading state.

## Parallel Data Loading

Load multiple queries in a route loader simultaneously:

```tsx
const dashboardRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/dashboard",
  loader: async ({ context: { queryClient } }) => {
    await Promise.all([
      queryClient.ensureQueryData(statsQueryOptions()),
      queryClient.ensureQueryData(recentActivityQueryOptions()),
      queryClient.ensureQueryData(notificationsQueryOptions()),
    ]);
  },
  component: DashboardPage,
});
```

All three queries fetch in parallel, and the route waits for all of them before rendering.

## Non-Blocking Prefetch with Blocking Critical Data

Sometimes you want to block on essential data but let secondary data load in the background:

```tsx
const postRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/posts/$postId",
  loader: async ({ params, context: { queryClient } }) => {
    // Block on the post data
    await queryClient.ensureQueryData(postQueryOptions(params.postId));

    // Prefetch comments in the background (don't await)
    queryClient.prefetchQuery(commentsQueryOptions(params.postId));
  },
  component: PostPage,
});

function PostPage() {
  const { postId } = postRoute.useParams();
  const { data: post } = useQuery(postQueryOptions(postId));
  const { data: comments, isLoading: commentsLoading } = useQuery(
    commentsQueryOptions(postId),
  );

  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
      {commentsLoading ? <Spinner /> : <Comments data={comments} />}
    </article>
  );
}
```

## Query Options Factories

Extract query options into reusable factory functions. This keeps your route loaders and components in sync:

```tsx
// lib/queries.ts
export function postsQueryOptions() {
  return queryOptions({
    queryKey: ["posts"],
    queryFn: fetchPosts,
  });
}

export function postQueryOptions(postId: string) {
  return queryOptions({
    queryKey: ["posts", postId],
    queryFn: () => fetchPost(postId),
  });
}

export function commentsQueryOptions(postId: string) {
  return queryOptions({
    queryKey: ["posts", postId, "comments"],
    queryFn: () => fetchComments(postId),
    staleTime: 60 * 1000,
  });
}
```

The `queryOptions` helper from TanStack Query ensures type safety between the query key, query function, and returned data.

## Handling Stale Data on Navigation

When the user navigates to a previously visited route, the behavior depends on `staleTime`:

- **Data is fresh**: Route renders instantly from cache, no fetch.
- **Data is stale**: Route renders instantly with stale data, background refetch starts.
- **Data is missing**: Route waits for the fetch (if using `ensureQueryData`).

This gives you the best of both worlds: instant navigation for recently visited pages, guaranteed data for first visits.

## Error Handling

Route loaders that throw errors trigger TanStack Router's error boundaries:

```tsx
const postRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/posts/$postId",
  loader: async ({ params, context: { queryClient } }) => {
    // If this throws, the error boundary catches it
    await queryClient.ensureQueryData(postQueryOptions(params.postId));
  },
  errorComponent: ({ error }) => (
    <div>
      <h1>Failed to load post</h1>
      <p>{error.message}</p>
    </div>
  ),
});
```

The integration between TanStack Router and TanStack Query creates a data-loading experience that rivals framework-level solutions like Next.js and Remix — but with the flexibility of a library-based approach.

> This post is AI generated and only serves as an example. Please consult the official docs.
