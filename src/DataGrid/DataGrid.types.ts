import type {
  MRT_ColumnDef,
  MRT_Row,
  MRT_TableInstance,
  MRT_TableOptions,
} from 'material-react-table';
import type { ReactNode } from 'react';

/**
 * Props for a single header action icon (e.g. refresh, export, add).
 */
export interface DataGridHeaderAction {
  /** Unique key for the action */
  key: string;
  /** Tooltip or aria-label */
  label: string;
  /** Icon to render (e.g. from @mui/icons-material) */
  icon: ReactNode;
  /** Click handler; table instance is typed loosely so any DataGrid table can be passed */
  onClick: (table: MRT_TableInstance<Record<string, any>>) => void;
  /** Optional color (e.g. 'primary', 'default') */
  color?: 'inherit' | 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  /** Optional disabled state */
  disabled?: boolean;
}

/**
 * Props for a single row action (e.g. edit, delete, custom).
 */
export interface DataGridRowAction<TData extends Record<string, any>> {
  /** Unique key for the action */
  key: string;
  /** Tooltip or aria-label */
  label: string;
  /** Icon to render */
  icon: ReactNode;
  /** Click handler; receives the row and table instance */
  onClick: (row: MRT_Row<TData>, table: MRT_TableInstance<TData>) => void;
  /** Optional color */
  color?: 'inherit' | 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning';
  /** Optional disabled state or function per row */
  disabled?: boolean | ((row: MRT_Row<TData>) => boolean);
  /** If true, show a confirmation before calling onClick (e.g. for delete) */
  requireConfirmation?: boolean;
  /** Confirmation message when requireConfirmation is true */
  confirmationMessage?: string;
}

/**
 * Callbacks for editing and CRUD. Values are the row data to save.
 */
export interface DataGridEditingCallbacks<TData extends Record<string, any>> {
  /** Called when user saves an edited row. Call exitEditingMode() when done (e.g. after API success). */
  onSaveRow?: (params: {
    values: Partial<TData>;
    row: MRT_Row<TData>;
    table: MRT_TableInstance<TData>;
    exitEditingMode: () => void;
  }) => void | Promise<void>;

  /** Called when user saves a newly created row. */
  onSaveNewRow?: (params: {
    values: Partial<TData>;
    table: MRT_TableInstance<TData>;
    exitCreatingMode: () => void;
  }) => void | Promise<void>;

  /** Called when user deletes a row (e.g. from row actions). */
  onDeleteRow?: (params: { row: MRT_Row<TData>; table: MRT_TableInstance<TData> }) => void | Promise<void>;

  /** Called when user cancels editing. Use to clear validation state. */
  onCancelEdit?: () => void;

  /** Called when user cancels creating. */
  onCancelCreate?: () => void;
}

/**
 * Reusable DataGrid props. Extends MRT table options so you can override or add any MRT prop.
 */
export interface DataGridProps<TData extends Record<string, any>>
  extends Omit<
    MRT_TableOptions<TData>,
    | 'columns'
    | 'data'
    | 'renderTopToolbarCustomActions'
    | 'renderRowActions'
    | 'onEditingRowSave'
    | 'onCreatingRowSave'
    | 'onEditingRowCancel'
    | 'onCreatingRowCancel'
    | 'getRowId'
  > {
  /** Column definitions (MRT columns) */
  columns: MRT_ColumnDef<TData>[];

  /** Table data */
  data: TData[];

  /** Optional table title (rendered in the top toolbar) */
  title?: ReactNode;

  /** Optional action icons in the table header (e.g. Create, Refresh, Export) */
  headerActions?: DataGridHeaderAction[];

  /** Optional custom content to render in the top toolbar (left side, after title). Overridden if headerActions is used for the right side. */
  renderTopToolbarLeft?: (table: MRT_TableInstance<TData>) => ReactNode;

  /** Optional custom content to render in the top toolbar (right side). If provided, headerActions are rendered before this. */
  renderTopToolbarRight?: (table: MRT_TableInstance<TData>) => ReactNode;

  /** Row action icons (e.g. Edit, Delete). If not provided and enableEditing/onSaveRow is set, default Edit/Delete can be used internally. */
  rowActions?: DataGridRowAction<TData>[];

  /** Enable built-in row actions column (default true when rowActions or editing callbacks are provided) */
  enableRowActions?: boolean;

  /** Editing and CRUD callbacks. When provided, enables editing and wiring of save/delete. */
  editing?: DataGridEditingCallbacks<TData>;

  /** Edit display mode: 'modal' | 'row' | 'cell' | 'table' | 'custom'. Default 'modal'. */
  editDisplayMode?: 'modal' | 'row' | 'cell' | 'table' | 'custom';

  /** Create display mode: 'modal' | 'row' | 'custom'. Default 'modal'. */
  createDisplayMode?: 'modal' | 'row' | 'custom';

  /** Enable creating new rows (e.g. "Add" in header). When true and editing.onSaveNewRow is set, header can show create button. */
  enableCreating?: boolean;

  /** Label for the create new row button (default: "Create" or from headerActions) */
  createButtonLabel?: string;

  /** Optional custom render for edit dialog content */
  renderEditRowDialogContent?: MRT_TableOptions<TData>['renderEditRowDialogContent'];

  /** Optional custom render for create dialog content */
  renderCreateRowDialogContent?: MRT_TableOptions<TData>['renderCreateRowDialogContent'];

  /** Optional row id getter (required for editing when row identity is not 'id') */
  getRowId?: (row: TData) => string;
}
