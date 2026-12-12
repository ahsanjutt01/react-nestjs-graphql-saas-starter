import {
  flexRender,
  getCoreRowModel,
  useReactTable,
  type ColumnDef,
} from '@tanstack/react-table';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

export interface DataTablePagination {
  /** Zero-based page index */
  pageIndex: number;
  pageSize: number;
  /** Total rows in the dataset (server-side total when paginating remotely) */
  totalCount: number;
  onPageChange: (pageIndex: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  pageSizeOptions?: number[];
}

export interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  /** When set, table assumes rows are already sliced to this page; footer shows controls. */
  pagination?: DataTablePagination;
  emptyMessage?: string;
  isLoading?: boolean;
  className?: string;
  /** Optional click handler for each data row (receives the row's original data). */
  onRowClick?: (row: TData) => void;
}

export function DataTable<TData, TValue>({
  columns,
  data,
  pagination,
  emptyMessage = 'No results.',
  isLoading = false,
  className,
  onRowClick,
}: DataTableProps<TData, TValue>) {
  const pageCount =
    pagination !== undefined
      ? Math.max(1, Math.ceil(pagination.totalCount / pagination.pageSize) || 1)
      : 1;

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: Boolean(pagination),
    pageCount: pagination !== undefined ? pageCount : undefined,
    state:
      pagination !== undefined
        ? {
            pagination: {
              pageIndex: pagination.pageIndex,
              pageSize: pagination.pageSize,
            },
          }
        : undefined,
  });

  const start =
    pagination !== undefined && pagination.totalCount > 0
      ? pagination.pageIndex * pagination.pageSize + 1
      : 0;
  const end =
    pagination !== undefined
      ? Math.min(
          pagination.totalCount,
          (pagination.pageIndex + 1) * pagination.pageSize,
        )
      : data.length;

  return (
    <div className={cn('space-y-4', className)}>
      <div className="overflow-hidden rounded-xl border border-border bg-card text-card-foreground">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="border-b border-border bg-muted/50 hover:bg-muted/50">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="border-b border-border font-semibold text-foreground"
                  >
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  Loading…
                </TableCell>
              </TableRow>
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && 'selected'}
                  onClick={onRowClick ? () => onRowClick(row.original) : undefined}
                  className={cn(
                    'border-b border-border/60 transition-colors hover:bg-muted/40',
                    onRowClick ? 'cursor-pointer' : undefined,
                  )}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {pagination !== undefined && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-1">
          <div className="flex items-center gap-4">
            <p className="text-sm text-muted-foreground tabular-nums">
              {pagination.totalCount === 0
                ? '0 rows'
                : `Showing ${start}–${end} of ${pagination.totalCount}`}
            </p>
            {pagination.onPageSizeChange && (
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground whitespace-nowrap">
                  Rows per page:
                </span>
                <Select
                  value={pagination.pageSize.toString()}
                  onValueChange={(val) =>
                    pagination.onPageSizeChange?.(parseInt(val, 10))
                  }
                >
                  <SelectTrigger aria-label="Rows per page" className="h-8 w-[70px]">
                    <SelectValue placeholder={pagination.pageSize} />
                  </SelectTrigger>
                  <SelectContent>
                    {(pagination.pageSizeOptions ?? [5, 10, 20, 30, 50, 100]).map((size) => (
                      <SelectItem key={size} value={size.toString()}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={pagination.pageIndex <= 0 || isLoading}
              onClick={() => pagination.onPageChange(pagination.pageIndex - 1)}
            >
              Previous
            </Button>
            <span className="text-sm text-muted-foreground tabular-nums">
              Page {pagination.pageIndex + 1} of {pageCount}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={
                pagination.pageIndex >= pageCount - 1 ||
                pagination.totalCount === 0 ||
                isLoading
              }
              onClick={() => pagination.onPageChange(pagination.pageIndex + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
