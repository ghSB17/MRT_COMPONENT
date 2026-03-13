import {
  MaterialReactTable,
  MRT_GlobalFilterTextField,
  MRT_ShowHideColumnsButton,
  MRT_ToggleDensePaddingButton,
  MRT_ToggleFiltersButton,
  MRT_ToggleFullScreenButton,
  useMaterialReactTable,
  type MRT_Row,
  type MRT_TableInstance,
} from 'material-react-table';
import { Box, IconButton, Tooltip, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { useState } from 'react';
import type { DataGridProps } from './DataGrid.types';

/**
 * Reusable DataGrid built on Material React Table.
 * Exposes: custom title, header action icons, row action icons, and full editing/save/delete callbacks.
 */
export function DataGrid<TData extends Record<string, any>>(props: DataGridProps<TData>) {
  const {
    columns,
    data,
    title,
    headerActions = [],
    renderTopToolbarLeft,
    renderTopToolbarRight,
    rowActions = [],
    enableRowActions: enableRowActionsProp,
    editing,
    editDisplayMode = 'modal',
    createDisplayMode = 'modal',
    enableCreating = false,
    createButtonLabel = 'Create',
    renderEditRowDialogContent,
    renderCreateRowDialogContent,
    getRowId,
    ...restTableOptions
  } = props;

  const hasEditing = Boolean(
    editing?.onSaveRow || editing?.onSaveNewRow || editing?.onDeleteRow
  );
  const enableRowActions =
    enableRowActionsProp ?? (rowActions.length > 0 || hasEditing);
  const [searchOpen, setSearchOpen] = useState(false);

  const table = useMaterialReactTable({
    columns,
    data,
    getRowId: getRowId ? (row) => getRowId(row as TData) : undefined,
    enableEditing: hasEditing,
    editDisplayMode,
    createDisplayMode,
    enableRowActions,
    positionGlobalFilter: 'none', // we render search in custom toolbar only
    renderToolbarInternalActions: ({ table: t }) => {
      const opts = (t as MRT_TableInstance<TData>).options;
      return (
        <>
          {opts.enableFilters &&
            opts.enableColumnFilters &&
            (opts as { columnFilterDisplayMode?: string }).columnFilterDisplayMode !== 'popover' && (
              <MRT_ToggleFiltersButton table={t} />
            )}
          {(opts.enableHiding || opts.enableColumnOrdering || opts.enableColumnPinning) && (
            <MRT_ShowHideColumnsButton table={t} />
          )}
          {opts.enableDensityToggle && <MRT_ToggleDensePaddingButton table={t} />}
          {opts.enableFullScreenToggle && <MRT_ToggleFullScreenButton table={t} />}
        </>
      );
    },

    onEditingRowSave: editing?.onSaveRow
      ? async ({ values, row, table: t, exitEditingMode }) => {
          await editing.onSaveRow!({
            values: values as Partial<TData>,
            row: row as MRT_Row<TData>,
            table: t as MRT_TableInstance<TData>,
            exitEditingMode,
          });
        }
      : undefined,

    onCreatingRowSave: editing?.onSaveNewRow
      ? async ({ values, table: t, exitCreatingMode }) => {
          await editing.onSaveNewRow!({
            values: values as Partial<TData>,
            table: t as MRT_TableInstance<TData>,
            exitCreatingMode,
          });
        }
      : undefined,

    onEditingRowCancel: editing?.onCancelEdit ?? undefined,
    onCreatingRowCancel: editing?.onCancelCreate ?? undefined,

    renderTopToolbarCustomActions: ({ table: t }) => (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          width: '100%',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flex: 1 }}>
          {title != null && (
            <Typography variant="h6" component="span">
              {title}
            </Typography>
          )}
          {renderTopToolbarLeft?.(t as MRT_TableInstance<TData>)}
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          {searchOpen && (
            <Box sx={{ minWidth: 200 }}>
              <MRT_GlobalFilterTextField table={t} placeholder="Search…" />
            </Box>
          )}
          <Tooltip title={searchOpen ? 'Hide search' : 'Search'}>
            <IconButton
              onClick={() => setSearchOpen((prev) => !prev)}
              aria-label={searchOpen ? 'Hide search' : 'Search'}
              size="small"
            >
              <SearchIcon />
            </IconButton>
          </Tooltip>
          {headerActions.map((action) => (
            <Tooltip key={action.key} title={action.label}>
              <span>
                <IconButton
                  color={action.color ?? 'default'}
                  disabled={action.disabled}
                  onClick={() => action.onClick(t as MRT_TableInstance<Record<string, any>>)}
                  aria-label={action.label}
                >
                  {action.icon}
                </IconButton>
              </span>
            </Tooltip>
          ))}
          {renderTopToolbarRight?.(t as MRT_TableInstance<TData>)}
        </Box>
      </Box>
    ),

    renderRowActions: ({ row, table: t }) => {
      const instance = t as MRT_TableInstance<TData>;
      const r = row as MRT_Row<TData>;

      if (rowActions.length === 0 && hasEditing) {
        return (
          <Box sx={{ display: 'flex', gap: '0.25rem' }}>
            {editing?.onSaveRow && (
              <Tooltip title="Edit">
                <IconButton onClick={() => t.setEditingRow(row)} size="small" aria-label="Edit">
                  <EditIcon />
                </IconButton>
              </Tooltip>
            )}
            {editing?.onDeleteRow && (
              <Tooltip title="Delete">
                <IconButton
                  size="small"
                  color="error"
                  aria-label="Delete"
                  onClick={() => {
                    if (typeof window === 'undefined' || !window.confirm?.('Delete this row?')) return;
                    editing.onDeleteRow!({ row: r, table: instance });
                  }}
                >
                  <DeleteIcon />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        );
      }

      return (
        <Box sx={{ display: 'flex', gap: '0.25rem' }}>
          {rowActions.map((action) => {
            const disabled =
              typeof action.disabled === 'function' ? action.disabled(r) : action.disabled;
            const handleClick = () => {
              if (action.requireConfirmation && typeof window !== 'undefined' && window.confirm) {
                const msg = action.confirmationMessage ?? 'Are you sure?';
                if (window.confirm(msg)) action.onClick(r, instance);
              } else {
                action.onClick(r, instance);
              }
            };
            return (
              <Tooltip key={action.key} title={action.label}>
                <span>
                  <IconButton
                    size="small"
                    color={action.color ?? 'default'}
                    disabled={disabled}
                    onClick={handleClick}
                    aria-label={action.label}
                  >
                    {action.icon}
                  </IconButton>
                </span>
              </Tooltip>
            );
          })}
        </Box>
      );
    },

    renderEditRowDialogContent: renderEditRowDialogContent as never,
    renderCreateRowDialogContent: renderCreateRowDialogContent as never,

    ...restTableOptions,
  });

  return <MaterialReactTable table={table} />;
}

// Default icons so the component works without requiring consumer to pass icons for default edit/delete
function EditIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04c.39-.39.39-1.02 0-1.41l-2.34-2.34c-.39-.39-1.02-.39-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z" />
    </svg>
  );
}

export type { DataGridProps, DataGridHeaderAction, DataGridRowAction, DataGridEditingCallbacks } from './DataGrid.types';
