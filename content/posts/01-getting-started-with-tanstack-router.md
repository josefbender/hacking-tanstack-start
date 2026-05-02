TanStack Router is a fully type-safe routing solution for React applications. Unlike traditional routers, it provides first-class search param validation, built-in caching, and automatic code splitting. If you've been looking for a router that treats TypeScript as a first-class citizen rather than an afterthought, TanStack Router is worth your attention.

## Why TanStack Router?

Most React routers were designed in a JavaScript-first world. Type safety was bolted on later through community-maintained type definitions or generic wrappers. TanStack Router flips this around — types are baked into every layer of the API, from route definitions to navigation functions to search parameters.

Here's what sets it apart:

- **End-to-end type safety**: Route params, search params, loader data, and context are all fully typed.
- **Built-in search param management**: No more manual `URLSearchParams` parsing.
- **Automatic code splitting**: Routes are lazily loaded by default.
- **Devtools**: A dedicated devtools panel for inspecting route state.

## Installation

```bash
npm install @tanstack/react-router
```

If you want file-based routing (recommended for most projects), also install the Vite plugin:

```bash
npm install -D @tanstack/router-vite-plugin
```

## Defining Your First Routes

TanStack Router uses a route tree to define your application's routing structure. Each route is created using the `createRoute` function and composed into a tree.

```tsx
import {
  createRootRoute,
  createRoute,
  createRouter,
} from "@tanstack/react-router";

const rootRoute = createRootRoute({
  component: () => (
    <div>
      <nav>
        <Link to="/">Home</Link>
        <Link to="/about">About</Link>
      </nav>
      <Outlet />
    </div>
  ),
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: () => <h1>Welcome Home</h1>,
});

const aboutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/about",
  component: () => <h1>About Us</h1>,
});

const routeTree = rootRoute.addChildren([indexRoute, aboutRoute]);
const router = createRouter({ routeTree });
```

## Setting Up the Router Provider

Wrap your application with `RouterProvider` and pass in the router instance:

```tsx
import { RouterProvider } from "@tanstack/react-router";

function App() {
  return <RouterProvider router={router} />;
}
```

## Navigation

TanStack Router provides the `Link` component and the `useNavigate` hook for navigation. Both are fully type-safe — you'll get autocompletion for route paths and compile-time errors for invalid routes.

```tsx
import { Link, useNavigate } from "@tanstack/react-router";

function Navigation() {
  const navigate = useNavigate();

  return (
    <div>
      <Link to="/about">Go to About</Link>
      <button onClick={() => navigate({ to: "/about" })}>
        Navigate programmatically
      </button>
    </div>
  );
}
```

## Route Parameters

Dynamic route segments are defined with the `$` prefix:

```tsx
const postRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/posts/$postId",
  component: () => {
    const { postId } = postRoute.useParams();
    return <h1>Post {postId}</h1>;
  },
});
```

The `useParams` hook returns a fully typed object — `postId` is inferred as a `string` automatically.

## What's Next

This is just the surface. TanStack Router supports nested layouts, search param validation with Zod, route loaders for data fetching, pending UI states, and much more. Once you experience the developer ergonomics of fully type-safe routing, it's hard to go back.

> This post is AI generated and only serves as an example. Please consult the official docs.
