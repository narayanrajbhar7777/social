import React, { useState } from 'react';
import {
  useReactTable,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  ColumnDef,
  flexRender,
  SortingState,
  ColumnFiltersState,
  VisibilityState,
} from '@tanstack/react-table';
import * as XLSX from 'xlsx';
import { useTheme } from '../context/ThemeContext';
import {
  Search,
  SlidersHorizontal,
  Download,
  Printer,
  Trash2,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  CheckSquare,
  Square,
  Eye
} from 'lucide-react';

interface DataTableProps<TData> {
  columns: ColumnDef<TData, any>[];
  data: TData[];
  title?: string;
  onBulkDelete?: (selectedRows: TData[]) => void;
  onAddClick?: () => void;
  addLabel?: string;
}

export function DataTable<TData extends { id?: string }>({
  columns,
  data,
  title,
  onBulkDelete,
  onAddClick,
  addLabel = 'Add New'
}: DataTableProps<TData>) {
  const { getThemeClasses } = useTheme();
  const themeClasses = getThemeClasses();

  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>({});
  const [rowSelection, setRowSelection] = useState({});
  const [globalFilter, setGlobalFilter] = useState('');
  const [showColumnToggle, setShowColumnToggle] = useState(false);

  const table = useReactTable({
    data,
    columns,
    state: {
      sorting,
      columnFilters,
      columnVisibility,
      rowSelection,
      globalFilter,
    },
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: setRowSelection,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  const selectedSelectedRows = table.getFilteredSelectedRowModel().rows.map(r => r.original);

  const handleExportCSV = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `${title || 'export'}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    XLSX.writeFile(wb, `${title || 'export'}_${Date.now()}.xlsx`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className={`rounded-2xl border ${themeClasses.card} transition-all overflow-hidden`}>
      {/* Table Toolbar */}
      <div className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-700/50">
        <div className="flex items-center space-x-3">
          {title && <h2 className="text-lg font-bold tracking-tight">{title}</h2>}
          <div className="relative flex-1 md:w-64">
            <Search className="w-4 h-4 absolute left-3 top-3 opacity-50" />
            <input
              type="text"
              value={globalFilter ?? ''}
              onChange={(e) => setGlobalFilter(e.target.value)}
              placeholder="Search records..."
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-900/60 border border-slate-700/80 focus:outline-none focus:border-indigo-500"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedSelectedRows.length > 0 && onBulkDelete && (
            <button
              onClick={() => onBulkDelete(selectedSelectedRows)}
              className="flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-xs font-semibold border border-rose-500/30 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete ({selectedSelectedRows.length})</span>
            </button>
          )}

          <div className="relative">
            <button
              onClick={() => setShowColumnToggle(!showColumnToggle)}
              className="flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-700 hover:bg-slate-700/40 text-xs font-medium"
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Columns</span>
            </button>

            {showColumnToggle && (
              <div className="absolute right-0 mt-2 w-48 py-2 rounded-xl bg-slate-900 border border-slate-700 shadow-xl z-30">
                <div className="px-3 py-1 text-xs font-semibold border-b border-slate-800 opacity-60">
                  Toggle Columns
                </div>
                {table.getAllLeafColumns().map((column) => (
                  <label key={column.id} className="flex items-center px-3 py-1.5 text-xs hover:bg-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={column.getIsVisible()}
                      onChange={column.getToggleVisibilityHandler()}
                      className="mr-2 rounded border-slate-700 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="capitalize">{column.id}</span>
                  </label>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-700 hover:bg-slate-700/40 text-xs font-medium"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>CSV</span>
          </button>

          <button
            onClick={handleExportExcel}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-700 hover:bg-slate-700/40 text-xs font-medium"
            title="Export Excel"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Excel</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center space-x-1 px-3 py-1.5 rounded-xl border border-slate-700 hover:bg-slate-700/40 text-xs font-medium"
            title="Print Table"
          >
            <Printer className="w-3.5 h-3.5" />
          </button>

          {onAddClick && (
            <button
              onClick={onAddClick}
              className={`flex items-center space-x-1 px-4 py-1.5 rounded-xl text-xs font-semibold ${themeClasses.accent} shadow-md transition-all`}
            >
              <span>+ {addLabel}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Responsive Table */}
      <div className="overflow-x-auto print-area max-h-[600px] overflow-y-auto">
        <table className="w-full text-left text-xs">
          <thead className="sticky top-0 bg-slate-900/90 backdrop-blur border-b border-slate-700/60 z-10 uppercase tracking-wider font-semibold opacity-80">
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id}>
                {headerGroup.headers.map((header) => (
                  <th key={header.id} className="px-4 py-3">
                    {header.isPlaceholder ? null : (
                      <div
                        className={`flex items-center space-x-1 ${
                          header.column.getCanSort() ? 'cursor-pointer select-none hover:text-indigo-400' : ''
                        }`}
                        onClick={header.column.getToggleSortingHandler()}
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {header.column.getCanSort() && (
                          <ArrowUpDown className="w-3 h-3 ml-1 opacity-50" />
                        )}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-slate-800/60">
            {table.getRowModel().rows.length > 0 ? (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className={`hover:bg-slate-800/40 transition-colors ${
                    row.getIsSelected() ? 'bg-indigo-500/10' : ''
                  }`}
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3 whitespace-nowrap">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center opacity-60">
                  No matching records found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div className="px-4 py-3 flex items-center justify-between border-t border-slate-700/50 text-xs">
        <div className="opacity-75">
          Showing {table.getState().pagination.pageIndex * table.getState().pagination.pageSize + 1} to{' '}
          {Math.min(
            (table.getState().pagination.pageIndex + 1) * table.getState().pagination.pageSize,
            table.getFilteredRowModel().rows.length
          )}{' '}
          of {table.getFilteredRowModel().rows.length} entries
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => table.previousPage()}
            disabled={!table.getCanPreviousPage()}
            className="p-1.5 rounded-lg border border-slate-700 hover:bg-slate-700/40 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="font-semibold px-2">
            Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount() || 1}
          </span>

          <button
            onClick={() => table.nextPage()}
            disabled={!table.getCanNextPage()}
            className="p-1.5 rounded-lg border border-slate-700 hover:bg-slate-700/40 disabled:opacity-30 disabled:hover:bg-transparent"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
