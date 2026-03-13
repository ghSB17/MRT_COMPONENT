# DataGrid Component

Reusable DataGrid built on [Material React Table](https://material-react-table.com/) (MRT) with Material-UI. Exposes a simple API for custom title, header actions, row actions, and full CRUD (create, edit, save, delete).

## Features

- **Custom title** – Optional table title in the top toolbar
- **Header action icons** – Add Create, Refresh, Export, or any custom icon buttons
- **Row action icons** – Edit, Delete, or custom actions per row (with optional confirmation)
- **Editing** – Modal or inline edit with `onSaveRow` / `onSaveNewRow` / `onDeleteRow` callbacks
- **Extensible** – Accepts any MRT table options via rest props

## Usage

```tsx
import { DataGrid } from './DataGrid';
import type { DataGridHeaderAction, DataGridRowAction, DataGridEditingCallbacks } from './DataGrid';
import type { MRT_ColumnDef } from 'material-react-table';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

const columns: MRT_ColumnDef<User>[] = [
  { accessorKey: 'id', header: 'Id', enableEditing: false },
  { accessorKey: 'firstName', header: 'First Name' },
  { accessorKey: 'lastName', header: 'Last Name' },
  { accessorKey: 'email', header: 'Email' },
];

const headerActions: DataGridHeaderAction[] = [
  {
    key: 'create',
    label: 'Create',
    icon: <AddIcon />,
    color: 'primary',
    onClick: (table) => table.setCreatingRow(true),
  },
];

const rowActions: DataGridRowAction<User>[] = [
  {
    key: 'edit',
    label: 'Edit',
    icon: <EditIcon />,
    onClick: (row, table) => table.setEditingRow(row),
  },
  {
    key: 'delete',
    label: 'Delete',
    icon: <DeleteIcon />,
    color: 'error',
    requireConfirmation: true,
    confirmationMessage: 'Delete this row?',
    onClick: (row) => { /* delete row */ },
  },
];

const editing: DataGridEditingCallbacks<User> = {
  onSaveRow: ({ values, row, exitEditingMode }) => {
    // persist and then:
    exitEditingMode();
  },
  onSaveNewRow: ({ values, exitCreatingMode }) => {
    // create and then:
    exitCreatingMode();
  },
  onDeleteRow: ({ row }) => { /* delete */ },
};

<DataGrid<User>
  title="Users"
  columns={columns}
  data={data}
  headerActions={headerActions}
  rowActions={rowActions}
  editing={editing}
  enableCreating
  getRowId={(row) => row.id}
/>
```

## Props (main)

| Prop | Type | Description |
|------|------|-------------|
| `columns` | `MRT_ColumnDef<TData>[]` | Column definitions |
| `data` | `TData[]` | Row data |
| `title` | `ReactNode` | Optional table title in toolbar |
| `headerActions` | `DataGridHeaderAction[]` | Icons/buttons in the header (e.g. Create, Refresh) |
| `rowActions` | `DataGridRowAction<TData>[]` | Per-row action icons (Edit, Delete, custom) |
| `editing` | `DataGridEditingCallbacks<TData>` | `onSaveRow`, `onSaveNewRow`, `onDeleteRow`, etc. |
| `editDisplayMode` | `'modal' \| 'row' \| 'cell' \| 'table' \| 'custom'` | How edit UI is shown (default `'modal'`) |
| `createDisplayMode` | `'modal' \| 'row' \| 'custom'` | How create UI is shown (default `'modal'`) |
| `enableCreating` | `boolean` | When true, you can use `table.setCreatingRow(true)` in header actions |
| `getRowId` | `(row: TData) => string` | Row id (required for stable editing) |
| `renderEditRowDialogContent` | MRT render prop | Custom edit dialog content |
| `renderCreateRowDialogContent` | MRT render prop | Custom create dialog content |

All other [MRT table options](https://material-react-table.com/docs/api/table-options) are passed through and can be used on `<DataGrid>`.
