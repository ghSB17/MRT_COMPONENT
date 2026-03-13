import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { DataGrid } from './DataGrid';
import type { MRT_ColumnDef } from 'material-react-table';
import type { DataGridEditingCallbacks, DataGridHeaderAction, DataGridRowAction } from './DataGrid';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import { useMemo, useState } from 'react';

const theme = createTheme({ palette: { mode: 'light' } });

interface User {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

const initialData: User[] = [
  { id: '1', firstName: 'John', lastName: 'Doe', email: 'john@example.com' },
  { id: '2', firstName: 'Jane', lastName: 'Smith', email: 'jane@example.com' },
];

export default function App() {
  const [data, setData] = useState<User[]>(initialData);

  const columns = useMemo<MRT_ColumnDef<User>[]>(
    () => [
      { accessorKey: 'id', header: 'Id', enableEditing: false, size: 80 },
      { accessorKey: 'firstName', header: 'First Name' },
      { accessorKey: 'lastName', header: 'Last Name' },
      { accessorKey: 'email', header: 'Email' },
    ],
    []
  );

  const editing: DataGridEditingCallbacks<User> = useMemo(
    () => ({
      onSaveRow: ({ values, row, exitEditingMode }) => {
        setData((prev) =>
          prev.map((u) => (u.id === row.original.id ? { ...u, ...values } : u))
        );
        exitEditingMode();
      },
      onSaveNewRow: ({ values, exitCreatingMode }) => {
        setData((prev) => [
          ...prev,
          {
            id: String(prev.length + 1),
            firstName: (values.firstName as string) ?? '',
            lastName: (values.lastName as string) ?? '',
            email: (values.email as string) ?? '',
          },
        ]);
        exitCreatingMode();
      },
      onDeleteRow: ({ row }) => {
        setData((prev) => prev.filter((u) => u.id !== row.original.id));
      },
    }),
    []
  );

  const headerActions: DataGridHeaderAction[] = useMemo(
    () => [
      {
        key: 'create',
        label: 'Create',
        icon: <AddIcon />,
        color: 'primary',
        onClick: (table) => table.setCreatingRow(true),
      },
      {
        key: 'refresh',
        label: 'Refresh',
        icon: <RefreshIcon />,
        onClick: () => setData([...initialData]),
      },
    ],
    []
  );

  const rowActions: DataGridRowAction<User>[] = useMemo(
    () => [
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
        confirmationMessage: 'Delete this user?',
        onClick: (row) => {
          setData((prev) => prev.filter((u) => u.id !== row.original.id));
        },
      },
    ],
    []
  );

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <div style={{ padding: 24 }}>
        <DataGrid<User>
          title="Users"
          columns={columns}
          data={data}
          headerActions={headerActions}
          rowActions={rowActions}
          editing={editing}
          enableCreating
          createButtonLabel="New user"
          getRowId={(row) => row.id}
        />
      </div>
    </ThemeProvider>
  );
}
