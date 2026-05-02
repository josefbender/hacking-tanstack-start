Thinking about switching to TanStack Router? If you're coming from React Router v6, the migration is methodical. The core routing concepts map cleanly between the two libraries, but TanStack Router adds type safety, search param validation, and integrated data loading that you'll want to take advantage of along the way.

## Why Migrate?

Before diving into the how, consider the why:

- **End-to-end type safety**: Route params, search params, and loader data are fully typed.
- **Built-in search param validation**: No more manual URL parsing.
- **Integrated data loading**: Route loaders with caching integration.
- **Better devtools**: A dedicated panel for inspecting route state.
- **Active development**: TanStack Router is actively developed with a focus on modern React patterns.

## Mapping Route Definitions

### React Router

```tsx
// React Router v6
const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <Home /> },
      { path: "about", element: <About /> },
      {
        path: "posts",
        element: <PostsLayout />,
        children: [
          { index: true, element: <PostsList /> },
          { path: ":postId", element: <PostDetail /> },
        ],
      },
    ],
  },
]);
```

### TanStack Router

```tsx
// TanStack Router
const rootRoute = createRootRoute({ component: Layout });

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Home,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: About,
});

const postsLayoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/posts",
  component: PostsLayout,
});

const postsIndexRoute = createRoute({
  getParentRoute: () => postsLayoutRoute,
  path: "/",
  component: PostsList,
});

const postDetailRoute = createRoute({
  getParentRoute: () => postsLayoutRoute,
  path: "/$postId",
  component: PostDetail,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  aboutRoute,
  postsLayoutRoute.addChildren([postsIndexRoute, postDetailRoute]),
]);
```

Key differences:

- Routes are created as individual objects, not a single config array.
- Parent-child relationships are explicit via `getParentRoute`.
- Dynamic params use `$` prefix instead of `:`.

## Replacing useNavigate

### React Router

```tsx
import { useNavigate } from "react-router-dom";

function Component() {
  const navigate = useNavigate();

  navigate("/posts/123");
  navigate("/posts/123", { replace: true });
  navigate(-1); // Go back
}
```

### TanStack Router

```tsx
import { useNavigate } from "@tanstack/react-router";

function Component() {
  const navigate = useNavigate();

  navigate({ to: "/posts/$postId", params: { postId: "123" } });
  navigate({ to: "/posts/$postId", params: { postId: "123" }, replace: true });
  window.history.back(); // Or use router.history.back()
}
```

The TanStack version is more verbose but fully type-safe — you'll get an error if `postId` is missing or if the route path doesn't exist.

## Replacing useParams

### React Router

```tsx
import { useParams } from "react-router-dom";

function PostDetail() {
  const { postId } = useParams(); // postId: string | undefined
  // ...
}
```

### TanStack Router

```tsx
function PostDetail() {
  const { postId } = postDetailRoute.useParams(); // postId: string (always defined)
  // ...
}
```

In TanStack Router, params are typed based on the route definition. A route with `/$postId` always has `postId` as a string — no `undefined` to handle.

## Replacing useSearchParams

This is where TanStack Router really shines.

### React Router

```tsx
import { useSearchParams } from "react-router-dom";

function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();

  const page = Number(searchParams.get("page")) || 1;
  const sort = searchParams.get("sort") || "date";

  const setPage = (newPage: number) => {
    setSearchParams((prev) => {
      prev.set("page", String(newPage));
      return prev;
    });
  };
}
```

### TanStack Router

```tsx
import { z } from "zod";

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/products",
  validateSearch: z.object({
    page: z.number().default(1),
    sort: z.enum(["date", "price", "name"]).default("date"),
  }),
});

function ProductList() {
  const { page, sort } = productsRoute.useSearch();
  const navigate = useNavigate();

  const setPage = (newPage: number) => {
    navigate({ search: (prev) => ({ ...prev, page: newPage }) });
  };
}
```

No string parsing, no type casting, no manual defaults. The search params are validated and typed automatically.

## Replacing Loaders

### React Router

```tsx
// React Router loader
export async function loader({ params }: LoaderFunctionArgs) {
  const post = await fetchPost(params.postId!);
  return json({ post });
}

function PostDetail() {
  const { post } = useLoaderData() as { post: Post };
}
```

### TanStack Router

```tsx
const postDetailRoute = createRoute({
  getParentRoute: () => postsLayoutRoute,
  path: "/$postId",
  loader: async ({ params }) => {
    const post = await fetchPost(params.postId); // params.postId is typed
    return { post };
  },
  component: () => {
    const { post } = postDetailRoute.useLoaderData(); // Fully typed
    return <PostDetail post={post} />;
  },
});
```

No type assertions needed — `useLoaderData` returns the exact type from the loader.

## Replacing Link Components

### React Router

```tsx
import { Link, NavLink } from 'react-router-dom'

<Link to="/about">About</Link>
<Link to={`/posts/${post.id}`}>View Post</Link>
<NavLink to="/about" className={({ isActive }) => isActive ? 'active' : ''}>
  About
</NavLink>
```

### TanStack Router

```tsx
import { Link } from '@tanstack/react-router'

<Link to="/about">About</Link>
<Link to="/posts/$postId" params={{ postId: post.id }}>View Post</Link>
<Link to="/about" activeProps={{ className: 'active' }}>About</Link>
```

TanStack Router's `Link` handles active state styling through `activeProps` and `inactiveProps` instead of a separate `NavLink` component.

## Replacing Outlet

Both libraries use `Outlet` for nested route rendering:

```tsx
// React Router
import { Outlet } from "react-router-dom";

// TanStack Router
import { Outlet } from "@tanstack/react-router";
```

The API is identical. Layout components render `<Outlet />` where child routes should appear.

## Migration Strategy

### Incremental Approach

1. **Install TanStack Router** alongside React Router.
2. **Start with leaf routes**: Convert the simplest, deepest routes first.
3. **Work up the tree**: Convert parent routes once all their children are migrated.
4. **Add search param validation**: This is the biggest win — convert untyped search params to validated schemas.
5. **Integrate with TanStack Query**: Replace React Router loaders with TanStack Router loaders that prefetch query data.
6. **Remove React Router** once all routes are converted.

### Big Bang Approach

For smaller applications, converting everything at once is often faster:

1. Map out all routes in a spreadsheet.
2. Create all TanStack Router route definitions.
3. Convert components one by one.
4. Test each route.
5. Remove React Router.

## Common Gotchas

- **`$` vs `:`**: TanStack Router uses `$postId`, not `:postId`.
- **No `useLoaderData` without route reference**: In TanStack Router, you call `route.useLoaderData()` on the specific route, not a generic hook.
- **Search params are validated**: Invalid search params throw by default. Use `.catch()` in your Zod schema for graceful fallbacks.
- **Route tree must be explicit**: Unlike React Router's flat config, TanStack Router requires explicit parent-child relationships.

The migration effort pays off quickly. Once you experience type-safe routing with validated search params and integrated data loading, the investment in migration feels small compared to the daily productivity gains.

> This post is AI generated and only serves as an example. Please consult the official docs.
