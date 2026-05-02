Good caching is key to a fast app. TanStack Query gives you fine-grained control over when data is fetched, how long it's considered fresh, and when it should be thrown away. Understanding these controls lets you build apps that feel instant while staying in sync with the server.

## staleTime vs gcTime

These two settings are the foundation of TanStack Query's caching behavior:

### staleTime

How long data is considered fresh after being fetched. Fresh data is never automatically refetched.

```tsx
useQuery({
  queryKey: ["config"],
  queryFn: fetchAppConfig,
  staleTime: 10 * 60 * 1000, // Fresh for 10 minutes
});
```

- **Default**: `0` (data is immediately stale).
- **Effect**: Stale queries are refetched when a component mounts, the window refocuses, or the network reconnects.
- **Use long staleTime for**: Rarely changing data (app config, user preferences, static content).
- **Use short/zero staleTime for**: Frequently changing data (notifications, real-time feeds).

### gcTime (Garbage Collection Time)

How long unused query data stays in the cache after all components using it unmount.

```tsx
useQuery({
  queryKey: ["user", userId],
  queryFn: () => fetchUser(userId),
  gcTime: 30 * 60 * 1000, // Keep in cache for 30 minutes after last use
});
```

- **Default**: `5 * 60 * 1000` (5 minutes).
- **Effect**: When a query has no active observers (no mounted components using it), a timer starts. After `gcTime`, the data is removed from the cache entirely.
- **Use long gcTime for**: Data the user is likely to revisit (navigation targets, recently viewed items).

### How They Work Together

```
User visits /users/1      → Query fetches, data cached
User navigates away        → gcTime countdown starts (data still in cache)
User returns within gcTime → Cache hit! Shows cached data instantly
                             If staleTime has passed → background refetch
User returns after gcTime  → Cache miss, fresh fetch with loading state
```

## Prefetching Strategies

### Prefetch on Hover

Prefetch data when the user hovers over a link. By the time they click, the data is already cached:

```tsx
function UserLink({ userId }: { userId: string }) {
  const queryClient = useQueryClient();

  const prefetchUser = () => {
    queryClient.prefetchQuery({
      queryKey: ["user", userId],
      queryFn: () => fetchUser(userId),
      staleTime: 5 * 60 * 1000,
    });
  };

  return (
    <Link
      to="/users/$userId"
      params={{ userId }}
      onMouseEnter={prefetchUser}
      onFocus={prefetchUser}
    >
      View User
    </Link>
  );
}
```

### Prefetch on Route Transition

With TanStack Router, you can prefetch query data in route loaders:

```tsx
const userRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/users/$userId",
  loader: ({ params, context }) => {
    context.queryClient.ensureQueryData({
      queryKey: ["user", params.userId],
      queryFn: () => fetchUser(params.userId),
    });
  },
});
```

`ensureQueryData` only fetches if the data isn't already in the cache or has become stale.

### Prefetch Adjacent Data

After loading a list, prefetch the first few items:

```tsx
const { data: users } = useQuery({
  queryKey: ["users"],
  queryFn: fetchUsers,
});

useEffect(() => {
  users?.slice(0, 5).forEach((user) => {
    queryClient.prefetchQuery({
      queryKey: ["user", user.id],
      queryFn: () => fetchUser(user.id),
    });
  });
}, [users, queryClient]);
```

## Placeholder Data

Show stale or computed data immediately while fresh data loads:

```tsx
// Use data from the list cache as placeholder for the detail view
useQuery({
  queryKey: ["user", userId],
  queryFn: () => fetchUser(userId),
  placeholderData: () => {
    return queryClient
      .getQueryData<User[]>(["users"])
      ?.find((user) => user.id === userId);
  },
});
```

With placeholder data:

- The component renders immediately with the placeholder.
- `isPlaceholderData` is `true` until real data arrives.
- No loading spinner needed for the initial render.

## Initial Data

Similar to placeholder data, but treated as real cached data:

```tsx
useQuery({
  queryKey: ["user", userId],
  queryFn: () => fetchUser(userId),
  initialData: () => {
    return queryClient
      .getQueryData<User[]>(["users"])
      ?.find((user) => user.id === userId);
  },
  initialDataUpdatedAt: () => {
    return queryClient.getQueryState(["users"])?.dataUpdatedAt;
  },
});
```

The difference: `initialData` is treated as if the query had already fetched successfully. `staleTime` is measured from `initialDataUpdatedAt`, so the query knows how old the data really is.

## Global Defaults

Configure caching behavior globally for consistency:

```tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      gcTime: 10 * 60 * 1000, // 10 minutes
      refetchOnWindowFocus: true,
      refetchOnReconnect: true,
      retry: 2,
    },
  },
});
```

Override per-query when specific data has different caching needs:

```tsx
// App config: rarely changes
useQuery({
  queryKey: ["config"],
  queryFn: fetchConfig,
  staleTime: Infinity, // Never automatically refetch
});

// Notifications: changes frequently
useQuery({
  queryKey: ["notifications"],
  queryFn: fetchNotifications,
  staleTime: 0, // Always refetch
  refetchInterval: 30 * 1000, // Poll every 30 seconds
});
```

## Cache Invalidation Patterns

### Targeted Invalidation

```tsx
// Invalidate a specific query
queryClient.invalidateQueries({ queryKey: ["user", userId] });

// Invalidate all queries starting with 'users'
queryClient.invalidateQueries({ queryKey: ["users"] });

// Invalidate everything
queryClient.invalidateQueries();
```

### Invalidation After Mutations

```tsx
const mutation = useMutation({
  mutationFn: updateUser,
  onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ["users"] });
  },
});
```

### Conditional Invalidation

```tsx
queryClient.invalidateQueries({
  queryKey: ["users"],
  predicate: (query) => {
    // Only invalidate queries for users in the 'admin' role
    const data = query.state.data as User;
    return data?.role === "admin";
  },
});
```

## Choosing the Right Strategy

| Scenario       | staleTime  | gcTime     | Prefetch    |
| -------------- | ---------- | ---------- | ----------- |
| Static config  | `Infinity` | `Infinity` | On app load |
| User profile   | `5 min`    | `30 min`   | On hover    |
| Dashboard data | `1 min`    | `10 min`   | On route    |
| Real-time feed | `0`        | `5 min`    | None        |
| Search results | `30 sec`   | `5 min`    | None        |

The right caching strategy depends on how often your data changes and how important freshness is to your users. TanStack Query gives you the controls to tune this precisely.

> This post is AI generated and only serves as an example. Please consult the official docs.
