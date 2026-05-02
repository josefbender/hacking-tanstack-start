TanStack Start is the full-stack framework built on TanStack Router. It brings server-side rendering, streaming, server functions, and deployment flexibility to the TanStack ecosystem. If you've been building with TanStack Router and TanStack Query on the client, TanStack Start extends that foundation to the server.

## What Is TanStack Start?

TanStack Start is a full-stack React framework that combines:

- **TanStack Router** for type-safe routing
- **Server-side rendering (SSR)** with streaming support
- **Server functions** for secure server-side logic
- **Vinxi** as the build tool and dev server (built on Vite and Nitro)

It's opinionated about routing (you use TanStack Router) but flexible about everything else — your database, your auth, your styling.

## Getting Started

Create a new TanStack Start project:

```bash
npx create-start-app my-app
cd my-app
npm install
npm run dev
```

Or add TanStack Start to an existing TanStack Router project:

```bash
npm install @tanstack/start vinxi
```

## Project Structure

A typical TanStack Start project looks like this:

```
├── app/
│   ├── routes/
│   │   ├── __root.tsx
│   │   ├── index.tsx
│   │   ├── about.tsx
│   │   └── posts/
│   │       ├── index.tsx
│   │       └── $postId.tsx
│   ├── client.tsx
│   ├── router.tsx
│   └── ssr.tsx
├── app.config.ts
└── package.json
```

## Server Functions

Server functions are the key feature that separates TanStack Start from client-only TanStack Router. They let you write server-side logic that's callable from the client:

```tsx
import { createServerFn } from "@tanstack/start";

const fetchPosts = createServerFn({ method: "GET" }).handler(async () => {
  const posts = await db.query("SELECT * FROM posts ORDER BY created_at DESC");
  return posts;
});

const createPost = createServerFn({ method: "POST" })
  .validator(
    z.object({
      title: z.string().min(1),
      content: z.string(),
    }),
  )
  .handler(async ({ data }) => {
    const post = await db.query(
      "INSERT INTO posts (title, content) VALUES ($1, $2) RETURNING *",
      [data.title, data.content],
    );
    return post;
  });
```

Server functions:

- Run exclusively on the server (database access, secrets, etc.).
- Are callable from client components like regular async functions.
- Support input validation with Zod.
- Are type-safe end-to-end.

## SSR with Route Loaders

Route loaders run on the server during SSR and on the client during navigation:

```tsx
const postsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/posts",
  loader: async () => {
    const posts = await fetchPosts();
    return { posts };
  },
  component: PostsPage,
});

function PostsPage() {
  const { posts } = postsRoute.useLoaderData();

  return (
    <div>
      <h1>Blog Posts</h1>
      {posts.map((post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.content}</p>
        </article>
      ))}
    </div>
  );
}
```

During SSR:

1. The server runs the loader and fetches data.
2. The component renders to HTML with the data.
3. HTML is streamed to the client.
4. The client hydrates with the same data — no refetch.

## Streaming HTML

TanStack Start supports streaming SSR out of the box. The server sends the HTML shell immediately and streams in content as data becomes available:

```tsx
// app/ssr.tsx
import {
  createStartHandler,
  defaultStreamHandler,
} from "@tanstack/start/server";
import { createRouter } from "./router";

export default createStartHandler({
  createRouter,
})(defaultStreamHandler);
```

This means the browser can start rendering the page header and navigation while data for the main content is still loading on the server.

## Client-Side Hydration

The client entry point hydrates the server-rendered HTML:

```tsx
// app/client.tsx
import { hydrateRoot } from "react-dom/client";
import { StartClient } from "@tanstack/start";
import { createRouter } from "./router";

const router = createRouter();

hydrateRoot(document, <StartClient router={router} />);
```

After hydration, the app becomes a fully interactive SPA. Subsequent navigations happen on the client with route loaders fetching data directly.

## Authentication with Server Functions

Server functions are perfect for auth because they have access to request headers:

```tsx
const getCurrentUser = createServerFn({ method: "GET" }).handler(
  async ({ request }) => {
    const session = await getSession(request.headers.get("cookie"));
    if (!session) return null;
    return session.user;
  },
);

const loginFn = createServerFn({ method: "POST" })
  .validator(
    z.object({
      email: z.string().email(),
      password: z.string(),
    }),
  )
  .handler(async ({ data }) => {
    const user = await authenticateUser(data.email, data.password);
    if (!user) throw new Error("Invalid credentials");

    const session = await createSession(user);
    return new Response(null, {
      headers: { "Set-Cookie": session.cookie },
    });
  });
```

## Comparison with Next.js and Remix

| Feature          | TanStack Start            | Next.js           | Remix           |
| ---------------- | ------------------------- | ----------------- | --------------- |
| Router           | TanStack Router           | File-based        | React Router    |
| Type safety      | End-to-end                | Partial           | Partial         |
| SSR              | Streaming                 | Streaming         | Streaming       |
| Server functions | `createServerFn`          | Server Actions    | Actions/Loaders |
| Build tool       | Vinxi (Vite)              | Webpack/Turbopack | Vite            |
| Data fetching    | TanStack Query compatible | fetch/cache       | Loaders         |
| Deployment       | Nitro (multi-platform)    | Vercel-optimized  | Multi-platform  |

TanStack Start's key advantage is its deep integration with the TanStack ecosystem. If you're already using TanStack Router and TanStack Query, Start adds SSR and server functions without changing your mental model. The type safety is unmatched — from route definitions to server function inputs and outputs, everything is inferred.

## When to Choose TanStack Start

Choose TanStack Start when:

- You value end-to-end type safety above all else.
- You're already invested in the TanStack ecosystem.
- You want SSR without being locked to a specific hosting platform.
- You prefer a library-based approach over a framework-based approach.

TanStack Start is newer than Next.js and Remix, but it brings a fresh perspective to full-stack React development — one rooted in type safety, composability, and developer control.

> This post is AI generated and only serves as an example. Please consult the official docs.
