TanStack Table is a headless UI library for building powerful data tables. Unlike opinionated table components that ship with predetermined styles and limited flexibility, TanStack Table gives you the logic and lets you own the rendering. This means full control over markup, styling, and behavior — with complete TypeScript support.

## What "Headless" Means

A headless UI library provides the state management, logic, and API — but no markup or styles. You write the JSX. This approach gives you:

- **Total control over rendering**: Use any CSS framework, component library, or custom styles.
- **No style overrides**: You're not fighting against default styles.
- **Smaller bundle size**: No UI code you don't need.
- **Framework flexibility**: TanStack Table works with React, Vue, Solid, and Svelte.

## Installation

```bash
npm install @tanstack/react-table
```

## Core Concepts

TanStack Table has three building blocks:

1. **Column Definitions**: Describe what columns your table has and how to access row data.
2. **Table Instance**: The core object that manages state and provides APIs.
3. **Row Models**: Processed views of your data (sorted, filtered, paginated, etc.).

## Defining Columns

Column definitions tell the table how to access and display data:

```tsx
import { createColumnHelper } from "@tanstack/react-table";

type User = {
  id: number;
  name: string;
  email: string;
  role: "admin" | "user" | "editor";
  createdAt: Date;
};

const columnHelper = createColumnHelper<User>();

const columns = [
  columnHelper.accessor("name", {
    header: "Name",
    cell: (info) => info.getValue(),
  }),
  columnHelper.accessor("email", {
    header: "Email",
  }),
  columnHelper.accessor("role", {
    header: "Role",
    cell: (info) => (
      <span className={`badge badge-${info.getValue()}`}>
        {info.getValue()}
      </span>
    ),
  }),
  columnHelper.accessor("createdAt", {
    header: "Joined",
    cell: (info) => info.getValue().toLocaleDateString(),
  }),
];
```

The `columnHelper` provides type-safe accessors — you get autocompletion for property names and the cell render function knows the column's data type.

## Creating the Table Instance

```tsx
import { useReactTable, getCoreRowModel } from "@tanstack/react-table";

function UserTable({ data }: { data: User[] }) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <table>
      <thead>
        {table.getHeaderGroups().map((headerGroup) => (
          <tr key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <th key={header.id}>
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                )}
              </th>
            ))}
          </tr>
        ))}
      </thead>
      <tbody>
        {table.getRowModel().rows.map((row) => (
          <tr key={row.id}>
            {row.getVisibleCells().map((cell) => (
              <td key={cell.id}>
                {flexRender(cell.column.columnDef.cell, cell.getContext())}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

## Adding Sorting

Import the sorting row model and wire it up:

```tsx
import { getSortedRowModel, SortingState } from "@tanstack/react-table";

function UserTable({ data }: { data: User[] }) {
  const [sorting, setSorting] = useState<SortingState>([]);

  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  // In your header rendering:
  // <th onClick={header.column.getToggleSortingHandler()}>
  //   {header.column.columnDef.header}
  //   {{ asc: ' ↑', desc: ' ↓' }[header.column.getIsSorted() as string] ?? ''}
  // </th>
}
```

## Adding Filtering

```tsx
import { getFilteredRowModel, ColumnFiltersState } from "@tanstack/react-table";

const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

const table = useReactTable({
  data,
  columns,
  state: { sorting, columnFilters },
  onSortingChange: setSorting,
  onColumnFiltersChange: setColumnFilters,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
});

// Filter input for a specific column:
// <input
//   value={(table.getColumn('name')?.getFilterValue() as string) ?? ''}
//   onChange={(e) => table.getColumn('name')?.setFilterValue(e.target.value)}
//   placeholder="Search by name..."
// />
```

## Adding Pagination

```tsx
import { getPaginationRowModel } from "@tanstack/react-table";

const table = useReactTable({
  data,
  columns,
  getCoreRowModel: getCoreRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
  initialState: {
    pagination: { pageSize: 10 },
  },
});

// Pagination controls:
// <button onClick={() => table.previousPage()} disabled={!table.getCanPreviousPage()}>
//   Previous
// </button>
// <span>Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}</span>
// <button onClick={() => table.nextPage()} disabled={!table.getCanNextPage()}>
//   Next
// </button>
```

## Composing Features

The beauty of TanStack Table is that features compose naturally. Add sorting, filtering, and pagination together by including all the relevant row models:

```tsx
const table = useReactTable({
  data,
  columns,
  state: { sorting, columnFilters },
  onSortingChange: setSorting,
  onColumnFiltersChange: setColumnFilters,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getPaginationRowModel: getPaginationRowModel(),
});
```

The row models are applied in order: core → filtered → sorted → paginated. This means pagination is applied to the filtered and sorted results, which is exactly what you'd expect.

## Why Headless?

At first, writing all the table markup yourself might feel like more work. But in practice, every real project needs custom table styling, custom cell renderers, and specific interaction patterns. With a headless library, you start with a clean slate and build exactly what you need — no fighting against defaults.

TanStack Table handles the hard parts (state management, sorting algorithms, filter functions, pagination math) and lets you handle the easy part (rendering HTML the way you want).

> This post is AI generated and only serves as an example. Please consult the official docs.
