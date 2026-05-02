Interactive tables often need row selection and expandable rows. Whether you're building a bulk-action toolbar, a hierarchical data view, or a master-detail layout, TanStack Table provides the state management and APIs you need — all fully type-safe and headless.

## Row Selection

### Basic Setup

```tsx
import {
  useReactTable,
  getCoreRowModel,
  RowSelectionState,
} from "@tanstack/react-table";

function DataTable({ data, columns }) {
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const table = useReactTable({
    data,
    columns,
    state: { rowSelection },
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    enableRowSelection: true,
  });
}
```

`RowSelectionState` is a record of row IDs to booleans: `{ '0': true, '3': true }`.

### Adding Checkbox Columns

Create a selection column with header and cell checkboxes:

```tsx
const columns = [
  {
    id: "select",
    header: ({ table }) => (
      <input
        type="checkbox"
        checked={table.getIsAllRowsSelected()}
        indeterminate={table.getIsSomeRowsSelected()}
        onChange={table.getToggleAllRowsSelectedHandler()}
      />
    ),
    cell: ({ row }) => (
      <input
        type="checkbox"
        checked={row.getIsSelected()}
        disabled={!row.getCanSelect()}
        onChange={row.getToggleSelectedHandler()}
      />
    ),
    size: 40,
  },
  // ... other columns
];
```

### Indeterminate Checkbox State

The "select all" checkbox has three states:

- **Unchecked**: No rows selected.
- **Checked**: All rows selected.
- **Indeterminate**: Some rows selected.

Handle the indeterminate state with a ref:

```tsx
function IndeterminateCheckbox({
  indeterminate,
  ...rest
}: { indeterminate?: boolean } & HTMLProps<HTMLInputElement>) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ref.current) {
      ref.current.indeterminate = indeterminate ?? false;
    }
  }, [indeterminate]);

  return <input type="checkbox" ref={ref} {...rest} />;
}
```

### Conditional Row Selection

Disable selection for specific rows:

```tsx
const table = useReactTable({
  data,
  columns,
  enableRowSelection: (row) => row.original.status !== "archived",
  // ...
});
```

### Bulk Actions on Selected Rows

```tsx
function BulkActions({ table }: { table: Table<User> }) {
  const selectedRows = table.getSelectedRowModel().rows;

  if (selectedRows.length === 0) return null;

  return (
    <div className="bulk-actions">
      <span>{selectedRows.length} selected</span>
      <button
        onClick={() => handleBulkDelete(selectedRows.map((r) => r.original.id))}
      >
        Delete Selected
      </button>
      <button
        onClick={() => handleBulkExport(selectedRows.map((r) => r.original))}
      >
        Export Selected
      </button>
      <button onClick={() => table.resetRowSelection()}>Clear Selection</button>
    </div>
  );
}
```

### Selection Modes

**Single selection** — only one row at a time:

```tsx
const table = useReactTable({
  data,
  columns,
  enableMultiRowSelection: false, // Single selection only
  // ...
});
```

**Row click selection** — clicking anywhere on the row toggles selection:

```tsx
<tr
  key={row.id}
  onClick={row.getToggleSelectedHandler()}
  style={{
    cursor: "pointer",
    backgroundColor: row.getIsSelected() ? "#e0e7ff" : undefined,
  }}
>
  {row.getVisibleCells().map((cell) => (
    <td key={cell.id}>
      {flexRender(cell.column.columnDef.cell, cell.getContext())}
    </td>
  ))}
</tr>
```

## Row Expansion

### Basic Setup

```tsx
import { getExpandedRowModel, ExpandedState } from "@tanstack/react-table";

const [expanded, setExpanded] = useState<ExpandedState>({});

const table = useReactTable({
  data,
  columns,
  state: { expanded },
  onExpandedChange: setExpanded,
  getCoreRowModel: getCoreRowModel(),
  getExpandedRowModel: getExpandedRowModel(),
});
```

### Expand/Collapse Toggle

Add an expander column:

```tsx
const columns = [
  {
    id: "expander",
    header: () => null,
    cell: ({ row }) =>
      row.getCanExpand() ? (
        <button onClick={row.getToggleExpandedHandler()}>
          {row.getIsExpanded() ? "▼" : "▶"}
        </button>
      ) : null,
    size: 40,
  },
  // ... other columns
];
```

### Rendering Expanded Content

Render additional content below expanded rows:

```tsx
<tbody>
  {table.getRowModel().rows.map((row) => (
    <Fragment key={row.id}>
      <tr>
        {row.getVisibleCells().map((cell) => (
          <td key={cell.id}>
            {flexRender(cell.column.columnDef.cell, cell.getContext())}
          </td>
        ))}
      </tr>
      {row.getIsExpanded() && (
        <tr>
          <td colSpan={row.getVisibleCells().length}>
            <ExpandedRowContent data={row.original} />
          </td>
        </tr>
      )}
    </Fragment>
  ))}
</tbody>
```

### Hierarchical Data (Sub-Rows)

TanStack Table supports tree-structured data through the `getSubRows` option:

```tsx
type Department = {
  name: string;
  headCount: number;
  budget: number;
  subDepartments?: Department[];
};

const table = useReactTable({
  data: departments,
  columns,
  getSubRows: (row) => row.subDepartments,
  getCoreRowModel: getCoreRowModel(),
  getExpandedRowModel: getExpandedRowModel(),
});
```

Sub-rows are rendered with indentation:

```tsx
cell: ({ row, getValue }) => (
  <div style={{ paddingLeft: `${row.depth * 20}px` }}>
    {row.getCanExpand() && (
      <button onClick={row.getToggleExpandedHandler()}>
        {row.getIsExpanded() ? "▼" : "▶"}
      </button>
    )}
    {getValue()}
  </div>
);
```

### Expand All / Collapse All

```tsx
<div>
  <button onClick={table.getToggleAllRowsExpandedHandler()}>
    {table.getIsAllRowsExpanded() ? "Collapse All" : "Expand All"}
  </button>
</div>
```

## Combining Selection and Expansion

Both features work independently and compose naturally:

```tsx
const table = useReactTable({
  data,
  columns,
  state: { rowSelection, expanded },
  onRowSelectionChange: setRowSelection,
  onExpandedChange: setExpanded,
  getCoreRowModel: getCoreRowModel(),
  getExpandedRowModel: getExpandedRowModel(),
  enableRowSelection: true,
});
```

When using both with hierarchical data, selecting a parent row can optionally select all children:

```tsx
const table = useReactTable({
  // ...
  enableSubRowSelection: true, // Selecting parent selects all children
});
```

Row selection and expansion are essential building blocks for interactive data tables. TanStack Table's headless approach means you have complete control over the visual implementation — checkboxes, highlight colors, expanded content layout, and animation are all yours to design.

> This post is AI generated and only serves as an example. Please consult the official docs.
