Rendering thousands of rows in the DOM kills performance. Every DOM node consumes memory, and browsers struggle when the element count grows into the thousands. TanStack Virtual solves this by only rendering the items currently visible in the viewport — a technique called virtualization.

## The Problem

Consider a table with 10,000 rows. Without virtualization:

- The browser creates 10,000+ DOM elements.
- Initial render takes seconds.
- Scrolling becomes janky.
- Memory usage spikes.

With virtualization, only the ~20-30 visible rows are rendered at any time. The user sees a scrollbar that represents all 10,000 rows, but the DOM stays lightweight.

## Installation

```bash
npm install @tanstack/react-virtual
```

## Basic List Virtualization

The `useVirtualizer` hook is the core API:

```tsx
import { useVirtualizer } from "@tanstack/react-virtual";

function VirtualList({ items }: { items: string[] }) {
  const parentRef = useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40, // Estimated row height in pixels
  });

  return (
    <div ref={parentRef} style={{ height: "400px", overflow: "auto" }}>
      <div
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: "relative",
        }}
      >
        {virtualizer.getVirtualItems().map((virtualItem) => (
          <div
            key={virtualItem.key}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              width: "100%",
              height: `${virtualItem.size}px`,
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            {items[virtualItem.index]}
          </div>
        ))}
      </div>
    </div>
  );
}
```

### How It Works

1. **Outer container**: A fixed-height, scrollable div.
2. **Inner container**: A tall div whose height equals the total size of all items, creating the correct scrollbar.
3. **Virtual items**: Only the visible items are rendered, absolutely positioned at their correct scroll offset.

## Dynamic Row Heights

Not all rows are the same height. TanStack Virtual supports dynamic sizing through measurement:

```tsx
const virtualizer = useVirtualizer({
  count: items.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 50, // Initial estimate
});

// In your render:
{
  virtualizer.getVirtualItems().map((virtualItem) => (
    <div
      key={virtualItem.key}
      ref={virtualizer.measureElement}
      data-index={virtualItem.index}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        transform: `translateY(${virtualItem.start}px)`,
      }}
    >
      {/* Content with variable height */}
      <p>{items[virtualItem.index]}</p>
    </div>
  ));
}
```

The `measureElement` ref callback measures each element after render and updates the virtualizer with actual sizes.

## Column Virtualization

For wide tables with many columns, virtualize horizontally too:

```tsx
const columnVirtualizer = useVirtualizer({
  horizontal: true,
  count: columns.length,
  getScrollElement: () => parentRef.current,
  estimateSize: (index) => columns[index].width,
});
```

## Integrating with TanStack Table

Combining TanStack Virtual with TanStack Table creates high-performance data grids:

```tsx
function VirtualTable({ data, columns }: Props) {
  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const parentRef = useRef<HTMLDivElement>(null);
  const { rows } = table.getRowModel();

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 40,
    overscan: 10,
  });

  return (
    <div ref={parentRef} style={{ height: "600px", overflow: "auto" }}>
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
        <tbody
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            position: "relative",
          }}
        >
          {virtualizer.getVirtualItems().map((virtualRow) => {
            const row = rows[virtualRow.index];
            return (
              <tr
                key={row.id}
                ref={virtualizer.measureElement}
                data-index={virtualRow.index}
                style={{
                  position: "absolute",
                  transform: `translateY(${virtualRow.start}px)`,
                  width: "100%",
                }}
              >
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id}>
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
```

## Overscan

The `overscan` option renders extra items above and below the visible area. This prevents blank flashes during fast scrolling:

```tsx
const virtualizer = useVirtualizer({
  count: items.length,
  getScrollElement: () => parentRef.current,
  estimateSize: () => 40,
  overscan: 5, // Render 5 extra items above and below
});
```

Higher overscan values produce smoother scrolling but render more DOM nodes. A value of 5-10 is a good starting point.

## Scrolling to Specific Items

```tsx
// Scroll to index
virtualizer.scrollToIndex(500, { align: "center" });

// Scroll to offset
virtualizer.scrollToOffset(5000, { align: "start" });
```

## Performance Results

The difference is dramatic. A table with 50,000 rows:

- **Without virtualization**: ~15 seconds initial render, laggy scrolling, 500MB+ memory.
- **With virtualization**: ~50ms initial render, smooth 60fps scrolling, <50MB memory.

TanStack Virtual is lightweight (~3KB gzipped) and framework-agnostic. For any list or table beyond a few hundred items, virtualization should be your default approach.

> This post is AI generated and only serves as an example. Please consult the official docs.
