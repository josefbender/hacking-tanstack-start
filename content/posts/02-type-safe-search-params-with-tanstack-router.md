One of the standout features of TanStack Router is its approach to search parameters. Instead of treating them as untyped strings, you can define schemas using Zod or Valibot and get full validation and type inference. This transforms search params from a source of runtime bugs into a reliable, typed part of your application state.

## The Problem with Traditional Search Params

In most routing libraries, search params are an afterthought. You pull them out as strings, manually parse them, and hope for the best:

```tsx
// The old way — fragile and untyped
const searchParams = new URLSearchParams(window.location.search);
const page = Number(searchParams.get("page")) || 1;
const sort = searchParams.get("sort") || "date";
```

This approach has several issues: no validation, no type inference, no default values, and scattered parsing logic across components.

## Defining Search Param Schemas

TanStack Router lets you define a `validateSearch` function on your route that validates and types your search params:

```tsx
import { createRoute } from "@tanstack/react-router";
import { z } from "zod";

const productsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/products",
  validateSearch: z.object({
    page: z.number().default(1),
    sort: z.enum(["date", "price", "name"]).default("date"),
    category: z.string().optional(),
    inStock: z.boolean().default(true),
  }),
});
```

Now your search params are validated on every navigation. Invalid values fall back to defaults, and TypeScript knows the exact shape of your search state.

## Reading Search Params in Components

Use the `useSearch` hook to access validated search params:

```tsx
function ProductList() {
  const { page, sort, category, inStock } = productsRoute.useSearch();

  // page: number (always defined, defaults to 1)
  // sort: 'date' | 'price' | 'name' (always defined)
  // category: string | undefined
  // inStock: boolean (always defined, defaults to true)

  return (
    <div>
      <p>
        Page {page}, sorted by {sort}
      </p>
      {category && <p>Filtered by: {category}</p>}
    </div>
  );
}
```

## Updating Search Params

The `useNavigate` hook and `Link` component both support typed search param updates:

```tsx
function Pagination() {
  const navigate = useNavigate();
  const { page } = productsRoute.useSearch();

  return (
    <div>
      <button
        onClick={() =>
          navigate({
            search: (prev) => ({ ...prev, page: prev.page - 1 }),
          })
        }
        disabled={page <= 1}
      >
        Previous
      </button>
      <span>Page {page}</span>
      <button
        onClick={() =>
          navigate({
            search: (prev) => ({ ...prev, page: prev.page + 1 }),
          })
        }
      >
        Next
      </button>
    </div>
  );
}
```

The `search` updater function receives the previous search state and returns the new state. TypeScript ensures you can only set valid values.

## Using Link with Search Params

```tsx
<Link to="/products" search={{ page: 1, sort: "price", inStock: true }}>
  View Products by Price
</Link>;

{
  /* Partial updates preserve existing params */
}
<Link to="." search={(prev) => ({ ...prev, sort: "name" })}>
  Sort by Name
</Link>;
```

## Default Values and Serialization

TanStack Router handles serialization automatically. Numbers stay as numbers, booleans stay as booleans, and arrays are serialized and deserialized correctly. Your Zod schema's `.default()` values kick in when a param is missing from the URL, so you always have a complete, valid search state.

## Practical Tips

- **Keep schemas simple**: Search params should represent UI state (filters, pagination, sorting), not complex data structures.
- **Use `.catch()` for resilience**: If you want to silently handle invalid values instead of throwing, use Zod's `.catch()` method.
- **Centralize search param types**: Export the validated type from your route definition so other components can reference it.

Type-safe search params eliminate an entire class of bugs and make your URL state as reliable as your component state.

> This post is AI generated and only serves as an example. Please consult the official docs.
