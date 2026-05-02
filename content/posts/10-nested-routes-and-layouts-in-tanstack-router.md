TanStack Router excels at nested routing with shared layouts. If you're building a dashboard with a sidebar, a settings page with tabs, or any UI with persistent navigation around changing content, nested routes are the tool you need.

## How Nested Routes Work

In TanStack Router, routes form a tree. A parent route renders an `Outlet` component where its child routes appear. This naturally maps to layouts that persist while content changes.

```
rootRoute
├── layoutRoute (sidebar + header)
│   ├── dashboardRoute
│   ├── settingsRoute
│   │   ├── profileRoute
│   │   └── notificationsRoute
│   └── usersRoute
└── authRoute (minimal layout)
    ├── loginRoute
    └── registerRoute
```

## Defining a Layout Route

```tsx
import { createRoute, Outlet } from "@tanstack/react-router";

const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "layout",
  component: () => (
    <div className="app-layout">
      <Sidebar />
      <div className="main-content">
        <Header />
        <Outlet />
      </div>
    </div>
  ),
});
```

Layout routes with an `id` instead of a `path` are called **pathless routes**. They contribute layout structure without adding a URL segment.

## Child Routes

Child routes render inside the parent's `Outlet`:

```tsx
const dashboardRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/dashboard",
  component: () => <DashboardPage />,
});

const settingsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/settings",
  component: () => (
    <div>
      <h1>Settings</h1>
      <nav>
        <Link to="/settings/profile">Profile</Link>
        <Link to="/settings/notifications">Notifications</Link>
      </nav>
      <Outlet />
    </div>
  ),
});

const profileRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: "/profile",
  component: () => <ProfileSettings />,
});

const notificationsRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: "/notifications",
  component: () => <NotificationSettings />,
});
```

When navigating to `/settings/profile`:

1. `layoutRoute` renders the sidebar and header.
2. `settingsRoute` renders inside the layout's `Outlet` with its own nav.
3. `profileRoute` renders inside the settings' `Outlet`.

## Sharing Data with Route Context

Parent routes can pass data to children through route context:

```tsx
const layoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: "layout",
  beforeLoad: async () => {
    const user = await fetchCurrentUser();
    return { user };
  },
  component: () => <Outlet />,
});

// Child routes access the context
const dashboardRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/dashboard",
  component: () => {
    const { user } = dashboardRoute.useRouteContext();
    return <h1>Welcome, {user.name}</h1>;
  },
});
```

Context flows down the route tree. Each route can add to the context, and children see the accumulated context from all ancestors.

## Route Loaders

Each route can define a `loader` that fetches data before the route renders:

```tsx
const dashboardRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/dashboard",
  loader: async () => {
    const [stats, recentActivity] = await Promise.all([
      fetchDashboardStats(),
      fetchRecentActivity(),
    ]);
    return { stats, recentActivity };
  },
  component: () => {
    const { stats, recentActivity } = dashboardRoute.useLoaderData();
    return <Dashboard stats={stats} activity={recentActivity} />;
  },
});
```

When navigating from one child to another within the same layout, the parent route stays mounted (no re-render) and only the child route's loader and component update.

## Building a Breadcrumb System

Nested routes make breadcrumbs straightforward. Each route can define metadata:

```tsx
const settingsRoute = createRoute({
  getParentRoute: () => layoutRoute,
  path: "/settings",
  meta: () => [{ title: "Settings" }],
});

const profileRoute = createRoute({
  getParentRoute: () => settingsRoute,
  path: "/profile",
  meta: () => [{ title: "Profile" }],
});

// Breadcrumb component
function Breadcrumbs() {
  const matches = useMatches();

  return (
    <nav>
      {matches
        .filter((match) => match.meta)
        .flatMap((match) => match.meta)
        .map((meta, index) => (
          <span key={index}>
            {index > 0 && " / "}
            {meta.title}
          </span>
        ))}
    </nav>
  );
}
```

## Active Link Styling

TanStack Router's `Link` component supports active state styling:

```tsx
<Link
  to="/dashboard"
  activeProps={{ className: "active" }}
  inactiveProps={{ className: "inactive" }}
>
  Dashboard
</Link>
```

The `activeOptions` prop controls matching behavior:

```tsx
<Link
  to="/settings"
  activeOptions={{ exact: false }} // Active for /settings and all child routes
>
  Settings
</Link>
```

## Building a Dashboard Layout

Putting it all together:

```tsx
function DashboardLayout() {
  return (
    <div className="flex h-screen">
      <aside className="w-64 border-r p-4">
        <nav className="space-y-2">
          <Link to="/dashboard" activeProps={{ className: "font-bold" }}>
            Overview
          </Link>
          <Link to="/users" activeProps={{ className: "font-bold" }}>
            Users
          </Link>
          <Link to="/settings" activeProps={{ className: "font-bold" }}>
            Settings
          </Link>
        </nav>
      </aside>
      <main className="flex-1 p-8">
        <Breadcrumbs />
        <Outlet />
      </main>
    </div>
  );
}
```

Nested routes and layouts are one of TanStack Router's strongest features. They let you compose complex page structures from simple, focused route definitions — each responsible for its own layout, data loading, and rendering.

> This post is AI generated and only serves as an example. Please consult the official docs.
