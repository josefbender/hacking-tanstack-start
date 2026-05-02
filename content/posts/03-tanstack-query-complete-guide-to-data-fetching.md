TanStack Query (formerly React Query) revolutionizes how we handle server state in React apps. It provides automatic caching, background refetching, stale-while-revalidate strategies, and much more. If you're still managing server data with `useEffect` and `useState`, this guide will show you a better way.

## The Problem with Manual Data Fetching

The traditional approach to data fetching in React looks something like this:

```tsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then(setUser)
      .catch(setError)
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <Spinner />;
  if (error) return <Error message={error.message} />;
  return <div>{user.name}</div>;
}
```

This seems simple enough, but it doesn't handle caching, deduplication, background refetching, stale data, race conditions, or cleanup. Real-world data fetching is a lot more complex than a single `useEffect`.

## Setting Up TanStack Query

Install the package:

```bash
npm install @tanstack/react-query
```

Create a `QueryClient` and wrap your app:

```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <YourApp />
    </QueryClientProvider>
  );
}
```

## Your First Query

The `useQuery` hook is the primary way to fetch data:

```tsx
import { useQuery } from "@tanstack/react-query";

function UserProfile({ userId }) {
  const {
    data: user,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["user", userId],
    queryFn: () => fetch(`/api/users/${userId}`).then((res) => res.json()),
  });

  if (isLoading) return <Spinner />;
  if (error) return <Error message={error.message} />;
  return <div>{user.name}</div>;
}
```

Two things matter here:

1. **`queryKey`**: A unique identifier for this query. TanStack Query uses it for caching and deduplication. If two components use the same key, only one request is made.
2. **`queryFn`**: The function that fetches the data. It can be any async function that returns data or throws an error.

## Understanding the Query Lifecycle

Every query goes through a lifecycle of states:

- **`pending`**: No data yet, first fetch in progress.
- **`error`**: The query failed. Error data is available.
- **`success`**: Data is available.

Additionally, queries can be:

- **`fetching`**: A request is currently in flight (including background refetches).
- **`stale`**: The cached data is considered outdated based on `staleTime`.
- **`fresh`**: The cached data is still considered up-to-date.

## Configuring Stale Time and Cache Time

Two key configuration options control caching behavior:

```tsx
const { data } = useQuery({
  queryKey: ["user", userId],
  queryFn: fetchUser,
  staleTime: 5 * 60 * 1000, // Data is fresh for 5 minutes
  gcTime: 30 * 60 * 1000, // Unused data is garbage collected after 30 minutes
});
```

- **`staleTime`**: How long data is considered fresh. Fresh data is never refetched automatically.
- **`gcTime`** (garbage collection time): How long inactive query data stays in the cache before being removed.

## Automatic Refetching

TanStack Query refetches stale data automatically when:

- A component using the query mounts
- The window regains focus
- The network reconnects
- The query is explicitly invalidated

You can configure each of these:

```tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000,
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      retry: 3,
    },
  },
});
```

## Query Keys Are Everything

Query keys are the backbone of TanStack Query's caching system. They should be structured hierarchically:

```tsx
// All users
useQuery({ queryKey: ['users'], ... })

// A specific user
useQuery({ queryKey: ['users', userId], ... })

// A user's posts
useQuery({ queryKey: ['users', userId, 'posts'], ... })

// A user's posts with filters
useQuery({ queryKey: ['users', userId, 'posts', { status: 'published' }], ... })
```

This structure lets you invalidate at any level:

```tsx
// Invalidate everything related to users
queryClient.invalidateQueries({ queryKey: ["users"] });

// Invalidate only a specific user
queryClient.invalidateQueries({ queryKey: ["users", userId] });
```

## DevTools

Install the devtools to inspect your query cache in real time:

```bash
npm install @tanstack/react-query-devtools
```

```tsx
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <YourApp />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

The devtools panel shows every query's state, data, and timing — invaluable for debugging caching issues.

## Key Takeaways

TanStack Query replaces a mountain of boilerplate with a declarative, cache-aware approach to server state. It handles the hard problems — deduplication, caching, background updates, garbage collection — so you can focus on building features. Once you adopt it, you'll wonder how you ever managed without it.

> This post is AI generated and only serves as an example. Please consult the official docs.
