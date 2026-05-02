Testing data-fetching components requires wrapping them in a `QueryClientProvider` and managing cache state. Without proper setup, tests become flaky — they might pass or fail depending on cached data from previous tests, or they might make real API calls. This article covers the patterns for reliable, fast testing with TanStack Query.

## The Core Problem

Components that use `useQuery` need a `QueryClient` and `QueryClientProvider`. In tests, you need to:

1. Create a fresh `QueryClient` for each test (no shared cache).
2. Mock API responses (no real network requests).
3. Control loading, error, and success states.
4. Clean up properly between tests.

## Setting Up a Test Wrapper

Create a reusable wrapper that provides a fresh `QueryClient` for each test:

```tsx
// test/utils.tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, type RenderOptions } from "@testing-library/react";

function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false, // Don't retry failed queries in tests
        gcTime: Infinity, // Don't garbage collect during tests
      },
    },
  });
}

export function renderWithClient(
  ui: React.ReactElement,
  options?: Omit<RenderOptions, "wrapper">,
) {
  const testQueryClient = createTestQueryClient();

  return render(ui, {
    wrapper: ({ children }) => (
      <QueryClientProvider client={testQueryClient}>
        {children}
      </QueryClientProvider>
    ),
    ...options,
  });
}
```

### Why retry: false?

In tests, you want failures to surface immediately. Retries add unnecessary waiting and can mask real errors. Your tests should control exactly when and how queries succeed or fail.

## Mocking API Responses with MSW

Mock Service Worker (MSW) intercepts network requests at the service worker level, making it the recommended approach for mocking API calls:

```bash
npm install -D msw
```

### Setting Up Handlers

```tsx
// test/mocks/handlers.ts
import { http, HttpResponse } from "msw";

export const handlers = [
  http.get("/api/users", () => {
    return HttpResponse.json([
      { id: "1", name: "Alice", email: "alice@example.com" },
      { id: "2", name: "Bob", email: "bob@example.com" },
    ]);
  }),

  http.get("/api/users/:userId", ({ params }) => {
    return HttpResponse.json({
      id: params.userId,
      name: "Alice",
      email: "alice@example.com",
    });
  }),
];
```

### Setting Up the Server

```tsx
// test/mocks/server.ts
import { setupServer } from "msw/node";
import { handlers } from "./handlers";

export const server = setupServer(...handlers);
```

### Test Setup

```tsx
// test/setup.ts (or vitest.setup.ts)
import { server } from "./mocks/server";

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

## Writing Tests

### Testing a Successful Query

```tsx
import { screen, waitFor } from "@testing-library/react";
import { renderWithClient } from "../test/utils";
import { UserList } from "./UserList";

test("renders a list of users", async () => {
  renderWithClient(<UserList />);

  // Initially shows loading state
  expect(screen.getByText("Loading...")).toBeInTheDocument();

  // Wait for data to appear
  await waitFor(() => {
    expect(screen.getByText("Alice")).toBeInTheDocument();
  });

  expect(screen.getByText("Bob")).toBeInTheDocument();
});
```

### Testing Loading State

```tsx
import { http, HttpResponse, delay } from "msw";
import { server } from "../test/mocks/server";

test("shows loading spinner while fetching", async () => {
  // Override handler to add delay
  server.use(
    http.get("/api/users", async () => {
      await delay(100);
      return HttpResponse.json([]);
    }),
  );

  renderWithClient(<UserList />);

  expect(screen.getByRole("progressbar")).toBeInTheDocument();
});
```

### Testing Error State

```tsx
test("shows error message when fetch fails", async () => {
  server.use(
    http.get("/api/users", () => {
      return HttpResponse.json(
        { message: "Internal Server Error" },
        { status: 500 },
      );
    }),
  );

  renderWithClient(<UserList />);

  await waitFor(() => {
    expect(screen.getByText(/error/i)).toBeInTheDocument();
  });
});
```

### Testing Mutations

```tsx
import { userEvent } from "@testing-library/user-event";

test("creates a new user", async () => {
  const user = userEvent.setup();

  server.use(
    http.post("/api/users", async ({ request }) => {
      const body = await request.json();
      return HttpResponse.json({ id: "3", ...body }, { status: 201 });
    }),
  );

  renderWithClient(<CreateUserForm />);

  await user.type(screen.getByLabelText("Name"), "Charlie");
  await user.type(screen.getByLabelText("Email"), "charlie@example.com");
  await user.click(screen.getByRole("button", { name: "Create" }));

  await waitFor(() => {
    expect(screen.getByText("User created successfully")).toBeInTheDocument();
  });
});
```

## Testing Hooks Directly

If you want to test custom hooks that wrap `useQuery`, use `renderHook`:

```tsx
import { renderHook, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useUser } from "./useUser";

test("useUser returns user data", async () => {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  const wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  const { result } = renderHook(() => useUser("1"), { wrapper });

  await waitFor(() => {
    expect(result.current.isSuccess).toBe(true);
  });

  expect(result.current.data).toEqual({
    id: "1",
    name: "Alice",
    email: "alice@example.com",
  });
});
```

## Testing Cache Behavior

Sometimes you need to verify caching logic:

```tsx
test("uses cached data on re-render", async () => {
  const testQueryClient = createTestQueryClient();
  let fetchCount = 0;

  server.use(
    http.get("/api/users", () => {
      fetchCount++;
      return HttpResponse.json([{ id: "1", name: "Alice" }]);
    }),
  );

  const { unmount } = render(
    <QueryClientProvider client={testQueryClient}>
      <UserList />
    </QueryClientProvider>,
  );

  await waitFor(() => {
    expect(screen.getByText("Alice")).toBeInTheDocument();
  });

  expect(fetchCount).toBe(1);

  // Unmount and remount — should use cache
  unmount();

  render(
    <QueryClientProvider client={testQueryClient}>
      <UserList />
    </QueryClientProvider>,
  );

  // Data is available immediately from cache
  expect(screen.getByText("Alice")).toBeInTheDocument();
  // staleTime: 0 means it will refetch, but data is shown immediately
});
```

## Common Pitfalls

1. **Shared QueryClient between tests**: Always create a new `QueryClient` per test. Shared cache causes test interdependence.
2. **Not waiting for async states**: Use `waitFor` or `findBy` queries to handle async state changes.
3. **Forgetting to reset handlers**: Call `server.resetHandlers()` in `afterEach` to clean up per-test overrides.
4. **Testing implementation details**: Test what the user sees, not internal query states. Check for rendered text, not `isLoading` booleans.
5. **Not disabling retries**: Default retry behavior adds 3 retries with exponential backoff — your error tests will be slow.

## Tips for Fast, Reliable Tests

- **Use MSW over manual mocking**: MSW intercepts at the network level, so your actual fetch/axios calls run unchanged.
- **Create query-specific test factories**: Write helpers like `mockUserEndpoint(users)` to reduce boilerplate.
- **Disable `refetchOnWindowFocus`** in test `QueryClient` to prevent unexpected refetches.
- **Use `vi.useFakeTimers()` carefully**: TanStack Query uses timers for retries and garbage collection. Fake timers can cause unexpected behavior if not managed properly.

Testing TanStack Query components is straightforward once you have the right setup. A fresh `QueryClient` per test, MSW for API mocking, and `waitFor` for async assertions give you fast, reliable, and deterministic tests.

> This post is AI generated and only serves as an example. Please consult the official docs.
