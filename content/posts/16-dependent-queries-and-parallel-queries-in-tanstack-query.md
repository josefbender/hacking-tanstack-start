Not all queries are independent. Sometimes you need data from one query before you can start another. Other times, you want multiple queries to fire simultaneously. TanStack Query handles both patterns elegantly with simple configuration options.

## Parallel Queries

The simplest case: multiple queries that don't depend on each other. Just call `useQuery` multiple times — TanStack Query runs them in parallel automatically:

```tsx
function Dashboard() {
  const statsQuery = useQuery({
    queryKey: ["stats"],
    queryFn: fetchStats,
  });

  const notificationsQuery = useQuery({
    queryKey: ["notifications"],
    queryFn: fetchNotifications,
  });

  const activityQuery = useQuery({
    queryKey: ["recent-activity"],
    queryFn: fetchRecentActivity,
  });

  if (statsQuery.isLoading || notificationsQuery.isLoading) {
    return <Spinner />;
  }

  return (
    <div>
      <StatsPanel data={statsQuery.data} />
      <NotificationsList data={notificationsQuery.data} />
      <ActivityFeed data={activityQuery.data} />
    </div>
  );
}
```

All three requests fire at the same time when the component mounts.

## Dynamic Parallel Queries with useQueries

When you have a dynamic number of queries (e.g., fetching details for a list of IDs), use `useQueries`:

```tsx
function UserCards({ userIds }: { userIds: string[] }) {
  const userQueries = useQueries({
    queries: userIds.map((id) => ({
      queryKey: ["user", id],
      queryFn: () => fetchUser(id),
    })),
  });

  const isLoading = userQueries.some((q) => q.isLoading);
  const users = userQueries.map((q) => q.data).filter(Boolean);

  if (isLoading) return <Spinner />;

  return (
    <div className="grid">
      {users.map((user) => (
        <UserCard key={user.id} user={user} />
      ))}
    </div>
  );
}
```

`useQueries` returns an array of query results in the same order as the input. All queries run in parallel.

### Combining Results

You can use the `combine` option to merge results:

```tsx
const userQueries = useQueries({
  queries: userIds.map((id) => ({
    queryKey: ["user", id],
    queryFn: () => fetchUser(id),
  })),
  combine: (results) => ({
    data: results.map((r) => r.data).filter(Boolean),
    isLoading: results.some((r) => r.isLoading),
    error: results.find((r) => r.error)?.error,
  }),
});

// Now userQueries has a combined shape:
// userQueries.data - all user data
// userQueries.isLoading - true if any is loading
// userQueries.error - first error, if any
```

## Dependent Queries

Dependent queries wait for data from a previous query before executing. Use the `enabled` option to control this:

```tsx
function UserOrders({ userId }: { userId: string }) {
  // First query: fetch the user
  const userQuery = useQuery({
    queryKey: ["user", userId],
    queryFn: () => fetchUser(userId),
  });

  // Second query: depends on user data
  const ordersQuery = useQuery({
    queryKey: ["orders", { customerId: userQuery.data?.customerId }],
    queryFn: () => fetchOrders(userQuery.data!.customerId),
    enabled: !!userQuery.data?.customerId, // Only run when customerId is available
  });

  if (userQuery.isLoading) return <Spinner />;
  if (userQuery.error) return <Error message={userQuery.error.message} />;

  return (
    <div>
      <h1>{userQuery.data.name}'s Orders</h1>
      {ordersQuery.isLoading && <Spinner />}
      {ordersQuery.data?.map((order) => (
        <OrderRow key={order.id} order={order} />
      ))}
    </div>
  );
}
```

The `ordersQuery` won't fire until `userQuery.data?.customerId` is truthy. When `enabled` is `false`, the query stays in a `pending` state with `fetchStatus: 'idle'`.

## Chaining Multiple Dependent Queries

You can chain three or more queries:

```tsx
function OrderDetails({ orderId }: { orderId: string }) {
  const orderQuery = useQuery({
    queryKey: ["order", orderId],
    queryFn: () => fetchOrder(orderId),
  });

  const productQueries = useQueries({
    queries: (orderQuery.data?.productIds ?? []).map((productId) => ({
      queryKey: ["product", productId],
      queryFn: () => fetchProduct(productId),
      enabled: !!orderQuery.data, // Wait for order data
    })),
  });

  const shippingQuery = useQuery({
    queryKey: ["shipping", orderQuery.data?.shippingId],
    queryFn: () => fetchShipping(orderQuery.data!.shippingId),
    enabled: !!orderQuery.data?.shippingId,
  });

  // Render based on combined states...
}
```

Here, `productQueries` and `shippingQuery` both depend on `orderQuery`, but they're independent of each other — so they run in parallel once the order data is available.

## Mixing Dependent and Parallel Queries

A common real-world pattern: fetch a resource, then fetch related data in parallel:

```tsx
function ProjectPage({ projectId }: { projectId: string }) {
  // Step 1: Fetch the project
  const projectQuery = useQuery({
    queryKey: ["project", projectId],
    queryFn: () => fetchProject(projectId),
  });

  // Step 2: Fetch related data in parallel (depends on project)
  const membersQuery = useQuery({
    queryKey: ["project", projectId, "members"],
    queryFn: () => fetchProjectMembers(projectId),
    enabled: !!projectQuery.data,
  });

  const tasksQuery = useQuery({
    queryKey: ["project", projectId, "tasks"],
    queryFn: () => fetchProjectTasks(projectId),
    enabled: !!projectQuery.data,
  });

  const filesQuery = useQuery({
    queryKey: ["project", projectId, "files"],
    queryFn: () => fetchProjectFiles(projectId),
    enabled: !!projectQuery.data,
  });

  // ...
}
```

The timeline looks like:

```
Request:  |---project---|
                        |---members---|
                        |---tasks-----|
                        |---files-----|
```

## Avoiding Waterfall Requests

Dependent queries create request waterfalls by nature. To minimize their impact:

1. **Flatten dependencies where possible**: If you can fetch all data with a single API call, do that instead of chaining queries.
2. **Prefetch in route loaders**: Use TanStack Router loaders to start fetching before the component mounts.
3. **Use parallel queries**: When multiple queries depend on the same data, they run in parallel — not sequentially.

```tsx
// Instead of: fetch user → fetch user's settings → fetch user's theme
// Consider: fetch user with settings and theme included
useQuery({
  queryKey: ["user", userId],
  queryFn: () => fetchUser(userId, { include: ["settings", "theme"] }),
});
```

## Tips

- **`enabled: false`** prevents the query from running at all — no request, no loading state, no caching.
- **Use `isPending` and `fetchStatus`** to distinguish between "hasn't started" (`isPending` + `fetchStatus: 'idle'`) and "first fetch in progress" (`isPending` + `fetchStatus: 'fetching'`).
- **Query keys should reflect dependencies**: Include dependent values in the key so TanStack Query creates separate cache entries.

Dependent and parallel queries cover the full spectrum of data fetching patterns. TanStack Query's `enabled` option and `useQueries` hook give you precise control over execution order without complex state management.

> This post is AI generated and only serves as an example. Please consult the official docs.
