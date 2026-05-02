For wide data sets with many columns, horizontal scrolling is inevitable. Column pinning keeps important columns visible while the user scrolls, and column resizing lets users adjust column widths to fit their needs. Both features are built into TanStack Table's headless API.

## Column Pinning

Column pinning locks columns to the left or right edge of the table so they stay visible during horizontal scrolling.

### Setting Up Pinning

```tsx
import {
  useReactTable,
  getCoreRowModel,
  ColumnPinningState,
} from "@tanstack/react-table";

function DataTable({ data, columns }) {
  const [columnPinning, setColumnPinning] = useState<ColumnPinningState>({
    left: ["name"], // Pin 'name' column to the left
    right: ["actions"], // Pin 'actions' column to the right
  });

  const table = useReactTable({
    data,
    columns,
    state: { columnPinning },
    onColumnPinningChange: setColumnPinning,
    getCoreRowModel: getCoreRowModel(),
  });
}
```

### Rendering Pinned Columns

The key to rendering pinned columns is using CSS `position: sticky`:

```tsx
function TableHeader({ table }) {
  return (
    <thead>
      {table.getHeaderGroups().map((headerGroup) => (
        <tr key={headerGroup.id}>
          {headerGroup.headers.map((header) => {
            const isPinned = header.column.getIsPinned();

            return (
              <th
                key={header.id}
                style={{
                  position: isPinned ? "sticky" : "relative",
                  left:
                    isPinned === "left"
                      ? `${header.getStart("left")}px`
                      : undefined,
                  right:
                    isPinned === "right"
                      ? `${header.getAfter("right")}px`
                      : undefined,
                  zIndex: isPinned ? 1 : 0,
                  backgroundColor: "white",
                  width: header.getSize(),
                }}
              >
                {flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                )}
              </th>
            );
          })}
        </tr>
      ))}
    </thead>
  );
}
```

### Toggling Pin State

Let users pin and unpin columns through a UI:

```tsx
function PinButton({ column }) {
  const isPinned = column.getIsPinned();

  if (isPinned === "left") {
    return (
      <button onClick={() => column.pin(false)} title="Unpin">
        📌 Unpin
      </button>
    );
  }

  return (
    <div>
      <button onClick={() => column.pin("left")} title="Pin left">
        ← Pin Left
      </button>
      <button onClick={() => column.pin("right")} title="Pin right">
        Pin Right →
      </button>
    </div>
  );
}
```

## Column Resizing

Column resizing lets users drag column borders to adjust widths.

### Setting Up Resizing

```tsx
const table = useReactTable({
  data,
  columns,
  getCoreRowModel: getCoreRowModel(),
  columnResizeMode: "onChange", // or 'onEnd'
  columnResizeDirection: "ltr",
});
```

- **`onChange`**: Column widths update in real-time as the user drags.
- **`onEnd`**: Column widths only update when the user releases the mouse.

### Adding Resize Handles

Add a draggable handle to each column header:

```tsx
{
  table.getHeaderGroups().map((headerGroup) => (
    <tr key={headerGroup.id}>
      {headerGroup.headers.map((header) => (
        <th
          key={header.id}
          style={{
            width: header.getSize(),
            position: "relative",
          }}
        >
          {flexRender(header.column.columnDef.header, header.getContext())}

          {/* Resize handle */}
          {header.column.getCanResize() && (
            <div
              onMouseDown={header.getResizeHandler()}
              onTouchStart={header.getResizeHandler()}
              onDoubleClick={() => header.column.resetSize()}
              style={{
                position: "absolute",
                right: 0,
                top: 0,
                height: "100%",
                width: "4px",
                cursor: "col-resize",
                backgroundColor: header.column.getIsResizing()
                  ? "blue"
                  : "transparent",
              }}
            />
          )}
        </th>
      ))}
    </tr>
  ));
}
```

### Setting Column Width Constraints

Define minimum, maximum, and default widths in column definitions:

```tsx
const columns = [
  columnHelper.accessor("name", {
    header: "Name",
    size: 200, // Default width
    minSize: 100, // Minimum width
    maxSize: 400, // Maximum width
  }),
  columnHelper.accessor("email", {
    header: "Email",
    size: 250,
    minSize: 150,
  }),
  columnHelper.accessor("actions", {
    header: "",
    size: 80,
    enableResizing: false, // Disable resizing for this column
  }),
];
```

### Performance Optimization

For `onChange` mode, avoid expensive re-renders by using CSS transforms instead of width changes:

```tsx
const columnSizeVars = useMemo(() => {
  const headers = table.getFlatHeaders()
  const colSizes: Record<string, number> = {}
  headers.forEach((header) => {
    colSizes[`--header-${header.id}-size`] = header.getSize()
    colSizes[`--col-${header.column.id}-size`] = header.column.getSize()
  })
  return colSizes
}, [table.getState().columnSizingInfo, table.getState().columnSizing])

// Apply as CSS variables on the table element
<table style={{ ...columnSizeVars, width: table.getTotalSize() }}>
```

Then reference these CSS variables in your column styles:

```css
th,
td {
  width: calc(var(--header-name-size) * 1px);
}
```

## Persisting Column Preferences

Save the user's pinning and sizing preferences to localStorage:

```tsx
const [columnPinning, setColumnPinning] = useState<ColumnPinningState>(() => {
  const saved = localStorage.getItem("table-column-pinning");
  return saved ? JSON.parse(saved) : { left: [], right: [] };
});

const [columnSizing, setColumnSizing] = useState<ColumnSizingState>(() => {
  const saved = localStorage.getItem("table-column-sizing");
  return saved ? JSON.parse(saved) : {};
});

// Save on change
useEffect(() => {
  localStorage.setItem("table-column-pinning", JSON.stringify(columnPinning));
}, [columnPinning]);

useEffect(() => {
  localStorage.setItem("table-column-sizing", JSON.stringify(columnSizing));
}, [columnSizing]);
```

## Combining Pinning and Resizing

Both features work together seamlessly. Pinned columns can be resized, and resized columns can be pinned. The table instance manages both states independently, so there are no conflicts.

Column pinning and resizing turn a basic data table into a professional-grade data grid. Because TanStack Table is headless, you have complete control over the visual implementation — from minimal resize handles to elaborate column management panels.

> This post is AI generated and only serves as an example. Please consult the official docs.
