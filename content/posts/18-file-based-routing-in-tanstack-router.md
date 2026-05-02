TanStack Router supports file-based routing similar to Next.js, where your file system structure defines your route tree. Instead of manually creating route objects and composing them, you organize files in a routes directory and the router generates the route tree for you.

## Setup

File-based routing requires the TanStack Router Vite plugin:

```bash
npm install -D @tanstack/router-vite-plugin
```

Configure it in your Vite config:

```ts
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { TanStackRouterVite } from "@tanstack/router-vite-plugin";

export default defineConfig({
  plugins: [react(), TanStackRouterVite()],
});
```

The plugin watches your routes directory, generates a `routeTree.gen.ts` file, and keeps it in sync as you add, remove, or rename route files.

## File Naming Conventions

### Basic Routes

```
routes/
├── __root.tsx          → Root layout (always rendered)
├── index.tsx           → / (home page)
├── about.tsx           → /about
└── contact.tsx         → /contact
```

### Nested Routes

```
routes/
├── __root.tsx
├── posts/
│   ├── index.tsx       → /posts
│   └── $postId.tsx     → /posts/:postId
└── settings/
    ├── index.tsx       → /settings
    ├── profile.tsx     → /settings/profile
    └── notifications.tsx → /settings/notifications
```

### Dynamic Segments

Prefix a file or directory name with `$` to create a dynamic route parameter:

```
routes/
├── users/
│   ├── $userId.tsx       → /users/:userId
│   └── $userId/
│       ├── posts.tsx     → /users/:userId/posts
│       └── settings.tsx  → /users/:userId/settings
```

### Catch-All Routes

Use `$.tsx` to match any remaining path segments:

```
routes/
├── docs/
│   └── $.tsx            → /docs/* (matches /docs/anything/here)
```

### Pathless Layout Routes

Prefix with underscore to create a layout route that doesn't add a URL segment:

```
routes/
├── _auth/
│   ├── login.tsx        → /login (rendered inside _auth layout)
│   └── register.tsx     → /register (rendered inside _auth layout)
├── _auth.tsx            → Layout component for auth routes
├── _dashboard/
│   ├── overview.tsx     → /overview
│   └── analytics.tsx    → /analytics
└── _dashboard.tsx       → Layout component for dashboard routes
```

The `_auth.tsx` file defines the layout:

```tsx
// routes/_auth.tsx
import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_auth")({
  component: () => (
    <div className="auth-layout">
      <div className="auth-card">
        <Outlet />
      </div>
    </div>
  ),
});
```

## Route File Structure

Each route file exports a `Route` object created with `createFileRoute`:

```tsx
// routes/posts/$postId.tsx
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/posts/$postId")({
  loader: async ({ params }) => {
    const post = await fetchPost(params.postId);
    return { post };
  },
  component: PostPage,
});

function PostPage() {
  const { post } = Route.useLoaderData();
  return (
    <article>
      <h1>{post.title}</h1>
      <p>{post.content}</p>
    </article>
  );
}
```

The string passed to `createFileRoute` must match the route's path — the plugin verifies this and shows errors if they don't match.

## The Root Route

Every file-based routing setup needs a root route at `routes/__root.tsx`:

```tsx
// routes/__root.tsx
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import type { QueryClient } from "@tanstack/react-query";

export const Route = createRootRouteWithContext<{
  queryClient: QueryClient;
}>()({
  component: () => (
    <div>
      <Navigation />
      <Outlet />
    </div>
  ),
});

function Navigation() {
  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/posts">Posts</Link>
      <Link to="/about">About</Link>
    </nav>
  );
}
```

## Lazy Loading

Split large route components into separate files for code splitting:

```tsx
// routes/posts/$postId.tsx
export const Route = createFileRoute("/posts/$postId")({
  loader: async ({ params }) => fetchPost(params.postId),
});

// routes/posts/$postId.lazy.tsx
import { createLazyFileRoute } from "@tanstack/react-router";

export const Route = createLazyFileRoute("/posts/$postId")({
  component: PostPage,
});

function PostPage() {
  const post = Route.useLoaderData();
  return <article>{/* ... */}</article>;
}
```

The `.lazy.tsx` file is only loaded when the route is navigated to. The non-lazy file contains the loader and other critical-path options that need to be available immediately.

## Mixing File-Based and Code-Based Routes

You can use both approaches in the same project. The generated route tree can be extended with code-based routes:

```tsx
// router.tsx
import { routeTree } from "./routeTree.gen";
import { createRouter } from "@tanstack/react-router";

const router = createRouter({
  routeTree,
  // Additional configuration
});
```

If you have routes that don't fit neatly into the file system convention, define them in code and merge them with the generated tree.

## Generated Route Tree

The plugin generates a `routeTree.gen.ts` file that looks like:

```ts
// This file is auto-generated by TanStack Router

import { Route as rootRoute } from "./routes/__root";
import { Route as IndexRoute } from "./routes/index";
import { Route as AboutRoute } from "./routes/about";
import { Route as PostsIndexRoute } from "./routes/posts/index";
import { Route as PostsPostIdRoute } from "./routes/posts/$postId";

const routeTree = rootRoute.addChildren([
  IndexRoute,
  AboutRoute,
  PostsIndexRoute.addChildren([PostsPostIdRoute]),
]);

export { routeTree };
```

This file is fully type-safe, and your editor gets autocompletion for route paths based on the generated types.

## Tips

- **Don't edit `routeTree.gen.ts`** — it's regenerated on every change.
- **Use the Vite plugin's watch mode** during development for instant route tree updates.
- **Organize by feature**: Group related routes in directories rather than having a flat file structure.
- **Use pathless layouts** (`_prefix`) to share UI structure without affecting URLs.

File-based routing reduces boilerplate and makes your route structure visible at a glance. Combined with TanStack Router's type safety, it's a productive way to organize routes in projects of any size.

> This post is AI generated and only serves as an example. Please consult the official docs.
