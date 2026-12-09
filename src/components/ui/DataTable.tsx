import { LuArrowDown, LuArrowUp, LuArrowUpDown } from 'react-icons/lu';
import { useState, type ReactNode } from 'react';
import { cn } from '../../utils/cn';
import { Checkbox } from './Checkbox';

export interface DataColumn<T> {
  key: string;
  header: string;
  sortable?: boolean;
  sortValue?: (row: T) => string | number;
  align?: 'left' | 'right';
  priorityMobile?: boolean;
  widthClass?: string;
  render: (row: T) => ReactNode;
}

interface DataTableProps<T extends { id: string }> {
  caption: string;
  rows: T[];
  columns: DataColumn<T>[];
  selectable?: boolean;
  selectedIds?: string[];
  onSelectionChange?: (ids: string[]) => void;
  onRowClick?: (row: T) => void;
  emptyState?: ReactNode;
}

export function DataTable<T extends { id: string }>({
  caption,
  rows,
  columns,
  selectable = false,
  selectedIds = [],
  onSelectionChange,
  onRowClick,
  emptyState,
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');

  const sortedRows = (() => {
    if (!sortKey) return rows;
    const col = columns.find((c) => c.key === sortKey);
    if (!col?.sortValue) return rows;
    const getVal = col.sortValue;
    return [...rows].sort((a, b) => {
      const va = getVal(a);
      const vb = getVal(b);
      if (typeof va === 'number' && typeof vb === 'number') {
        return sortDir === 'asc' ? va - vb : vb - va;
      }
      return sortDir === 'asc'
        ? String(va).localeCompare(String(vb), 'es-AR')
        : String(vb).localeCompare(String(va), 'es-AR');
    });
  })();

  const toggleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const allSelected =
    rows.length > 0 && rows.every((r) => selectedIds.includes(r.id));

  const toggleAll = () => {
    if (!onSelectionChange) return;
    if (allSelected) {
      onSelectionChange([]);
    } else {
      onSelectionChange(rows.map((r) => r.id));
    }
  };

  const toggleOne = (id: string) => {
    if (!onSelectionChange) return;
    if (selectedIds.includes(id)) {
      onSelectionChange(selectedIds.filter((x) => x !== id));
    } else {
      onSelectionChange([...selectedIds, id]);
    }
  };

  if (rows.length === 0 && emptyState) {
    return <>{emptyState}</>;
  }

  return (
    <div className="w-full">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto border border-line rounded-lg bg-surface">
        <table className="w-full text-left border-collapse">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr className="border-b border-line bg-paper/60 text-xs font-medium text-muted">
              {selectable && (
                <th scope="col" className="w-10 px-3 py-3">
                  <Checkbox
                    id="select-all-rows"
                    aria-label="Seleccionar todas las filas"
                    checked={allSelected}
                    onChange={toggleAll}
                  />
                </th>
              )}
              {columns.map((col) => {
                const isSorted = sortKey === col.key;
                const ariaSort = isSorted
                  ? sortDir === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none';
                return (
                  <th
                    key={col.key}
                    scope="col"
                    aria-sort={col.sortable ? ariaSort : undefined}
                    className={cn(
                      'px-3.5 py-3 whitespace-nowrap',
                      col.align === 'right' && 'text-right',
                      col.widthClass
                    )}
                  >
                    {col.sortable ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(col.key)}
                        className="inline-flex items-center gap-1.5 hover:text-ink transition-colors cursor-pointer"
                      >
                        <span>{col.header}</span>
                        {isSorted ? (
                          sortDir === 'asc' ? (
                            <LuArrowUp size={13} strokeWidth={1.5} aria-hidden="true" />
                          ) : (
                            <LuArrowDown size={13} strokeWidth={1.5} aria-hidden="true" />
                          )
                        ) : (
                          <LuArrowUpDown size={13} strokeWidth={1.5} className="opacity-50" aria-hidden="true" />
                        )}
                      </button>
                    ) : (
                      col.header
                    )}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-line text-sm">
            {sortedRows.map((row) => {
              const checked = selectedIds.includes(row.id);
              return (
                <tr
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={cn(
                    'transition-colors hover:bg-paper/45',
                    checked && 'bg-accent-soft/25',
                    onRowClick && 'cursor-pointer'
                  )}
                >
                  {selectable && (
                    <td
                      className="px-3 py-2.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <Checkbox
                        id={`row-${row.id}`}
                        aria-label={`Seleccionar fila ${row.id}`}
                        checked={checked}
                        onChange={() => toggleOne(row.id)}
                      />
                    </td>
                  )}
                  {columns.map((col) => (
                    <td
                      key={col.key}
                      className={cn(
                        'px-3.5 py-2.5 align-middle',
                        col.align === 'right' && 'text-right tabular-nums'
                      )}
                    >
                      {col.render(row)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Rows (<768px) */}
      <div className="md:hidden space-y-3">
        {sortedRows.map((row) => (
          <div
            key={row.id}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className="border border-line rounded-lg bg-surface p-4 space-y-2.5"
          >
            {columns.map((col) => (
              <div
                key={col.key}
                className="flex items-center justify-between gap-3 text-sm"
              >
                <span className="text-xs text-muted shrink-0">{col.header}</span>
                <div className="text-right min-w-0">{col.render(row)}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
