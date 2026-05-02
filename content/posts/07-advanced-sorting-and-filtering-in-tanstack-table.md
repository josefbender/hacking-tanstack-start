Once you have a basic table set up with TanStack Table, you'll quickly want more sophisticated sorting and filtering capabilities. This article explores multi-column sorting, fuzzy filtering, faceted filters, and global search — all built on top of TanStack Table's flexible API.

## Multi-Column Sorting

By default, TanStack Table supports multi-column sorting. Users can hold Shift and click column headers to add secondary, tertiary, and further sort criteria:

```tsx
const table = useReactTable({
  data,
  columns,
  state: { sorting },
  onSortingChange: setSorting,
  getCoreRowModel: getCoreRowModel(),
  getSortedRowModel: getSortedRowModel(),
  enableMultiSort: true, // This is true by default
  maxMultiSortColCount: 3, // Limit to 3 sort columns
});
```

Display the sort order in your headers:

```tsx
{
  table.getHeaderGroups().map((headerGroup) => (
    <tr key={headerGroup.id}>
      {headerGroup.headers.map((header) => {
        const sorted = header.column.getIsSorted();
        const sortIndex = header.column.getSortIndex();

        return (
          <th
            key={header.id}
            onClick={header.column.getToggleSortingHandler()}
            style={{ cursor: "pointer" }}
          >
            {flexRender(header.column.columnDef.header, header.getContext())}
            {sorted && (
              <span>
                {sorted === "asc" ? " ↑" : " ↓"}
                {sortIndex > 0 && <sup>{sortIndex + 1}</sup>}
              </span>
            )}
          </th>
        );
      })}
    </tr>
  ));
}
```

## Custom Sort Functions

You can define custom sorting logic per column:

```tsx
columnHelper.accessor("priority", {
  header: "Priority",
  sortingFn: (rowA, rowB) => {
    const order = { critical: 0, high: 1, medium: 2, low: 3 };
    return order[rowA.original.priority] - order[rowB.original.priority];
  },
});
```

TanStack Table also ships with built-in sort functions: `'alphanumeric'`, `'text'`, `'datetime'`, `'basic'`, and more.

## Column Filters

Column filters let users filter individual columns. Each column can have its own filter UI:

```tsx
function ColumnFilter({ column }: { column: Column<any> }) {
  const filterValue = column.getFilterValue();

  return (
    <input
      value={(filterValue as string) ?? ""}
      onChange={(e) => column.setFilterValue(e.target.value)}
      placeholder={`Filter ${column.id}...`}
    />
  );
}
```

### Custom Filter Functions

Define custom filter logic for specific data types:

```tsx
import { FilterFn } from "@tanstack/react-table";

const numberRangeFilter: FilterFn<any> = (row, columnId, filterValue) => {
  const [min, max] = filterValue as [number, number];
  const value = row.getValue<number>(columnId);
  if (min !== undefined && value < min) return false;
  if (max !== undefined && value > max) return false;
  return true;
};

columnHelper.accessor("price", {
  header: "Price",
  filterFn: numberRangeFilter,
});
```

## Fuzzy Filtering

For a more forgiving search experience, implement fuzzy filtering with a library like `match-sorter`:

```bash
npm install match-sorter
```

```tsx
import { rankItem } from "@tanstack/match-sorter-utils";

const fuzzyFilter: FilterFn<any> = (row, columnId, value, addMeta) => {
  const itemRank = rankItem(row.getValue(columnId), value);
  addMeta({ itemRank });
  return itemRank.passed;
};

const table = useReactTable({
  data,
  columns,
  filterFns: { fuzzy: fuzzyFilter },
  globalFilterFn: "fuzzy",
  state: { globalFilter },
  onGlobalFilterChange: setGlobalFilter,
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getSortedRowModel: getSortedRowModel(),
});
```

## Global Search

A global filter searches across all columns simultaneously:

```tsx
const [globalFilter, setGlobalFilter] = useState('')

const table = useReactTable({
  data,
  columns,
  state: { globalFilter },
  onGlobalFilterChange: setGlobalFilter,
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
})

// Global search input
<input
  value={globalFilter}
  onChange={(e) => setGlobalFilter(e.target.value)}
  placeholder="Search all columns..."
/>
```

### Debouncing Search Input

For large datasets, debounce the filter input to avoid excessive re-renders:

```tsx
function DebouncedInput({
  value: initialValue,
  onChange,
  debounce = 300,
  ...props
}: {
  value: string;
  onChange: (value: string) => void;
  debounce?: number;
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange">) {
  const [value, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timeout = setTimeout(() => onChange(value), debounce);
    return () => clearTimeout(timeout);
  }, [value, debounce, onChange]);

  return (
    <input
      {...props}
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
}
```

## Faceted Filters

Faceted filters show users the available values and their counts, similar to what you see on e-commerce sites:

```tsx
import {
  getFacetedRowModel,
  getFacetedUniqueValues,
} from "@tanstack/react-table";

const table = useReactTable({
  data,
  columns,
  getCoreRowModel: getCoreRowModel(),
  getFilteredRowModel: getFilteredRowModel(),
  getFacetedRowModel: getFacetedRowModel(),
  getFacetedUniqueValues: getFacetedUniqueValues(),
});

// Get unique values and counts for a column
function FacetedFilter({ column }: { column: Column<any> }) {
  const facetedValues = column.getFacetedUniqueValues();
  const selectedValues = new Set(column.getFilterValue() as string[]);

  return (
    <div>
      {Array.from(facetedValues.entries()).map(([value, count]) => (
        <label key={value}>
          <input
            type="checkbox"
            checked={selectedValues.has(value)}
            onChange={() => {
              const next = new Set(selectedValues);
              if (next.has(value)) next.delete(value);
              else next.add(value);
              column.setFilterValue(next.size ? Array.from(next) : undefined);
            }}
          />
          {value} ({count})
        </label>
      ))}
    </div>
  );
}
```

## Combining Everything

The real power comes from combining these features. A production table might have global search, per-column filters, multi-column sorting, and faceted filters — all working together seamlessly. TanStack Table's composable architecture makes this straightforward: each feature is a separate row model or utility that you opt into, and they all compose without conflicts.

> This post is AI generated and only serves as an example. Please consult the official docs.
