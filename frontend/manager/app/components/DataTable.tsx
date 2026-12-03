"use client";
import { useState } from "react";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, ChevronDown, ChevronRight as ChevronRightIcon } from "lucide-react";

interface Column<T> {
  key: keyof T | string;
  title: string;
  render?: (item: T, index: number) => React.ReactNode;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  loading?: boolean;
  total?: number;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  emptyText?: string;
  expandable?: boolean;
  renderExpanded?: (item: T) => React.ReactNode;
  expandedRowKeys?: (number | string)[];
  onExpand?: (item: T, expanded: boolean) => void;
}

export default function DataTable<T extends { id?: number | string }>({
  columns,
  data,
  loading = false,
  total = 0,
  page = 1,
  pageSize = 50,
  onPageChange,
  onPageSizeChange,
  emptyText = "No data",
  expandable = false,
  renderExpanded,
  expandedRowKeys = [],
  onExpand,
}: DataTableProps<T>) {
  const [internalPageSize, setInternalPageSize] = useState(pageSize);
  const totalPages = Math.ceil(total / internalPageSize);

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newSize = parseInt(e.target.value);
    setInternalPageSize(newSize);
    if (onPageSizeChange) {
      onPageSizeChange(newSize);
    }
  };

  const renderPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisible = 5;
    
    if (totalPages <= maxVisible) {
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      
      const start = Math.max(2, page - 1);
      const end = Math.min(totalPages - 1, page + 1);
      
      for (let i = start; i <= end; i++) {
        pages.push(i);
      }
      
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    
    return pages;
  };

  const isExpanded = (item: T) => {
    return item.id !== undefined && expandedRowKeys.includes(item.id);
  };

  const handleExpand = (item: T) => {
    if (onExpand) {
      onExpand(item, !isExpanded(item));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="overflow-x-auto border border-border rounded-lg">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50 border-b border-border">
              {expandable && (
                <th className="w-10 px-2 py-3" />
              )}
              {columns.map((col, index) => (
                <th
                  key={index}
                  className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider"
                >
                  {col.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={columns.length + (expandable ? 1 : 0)}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <>
                  <tr key={item.id || index} className="hover:bg-muted/30 ">
                    {expandable && (
                      <td className="w-10 px-2 py-3">
                        <button
                          onClick={() => handleExpand(item)}
                          className="p-1 rounded hover:bg-muted "
                        >
                          {isExpanded(item) ? (
                            <ChevronDown className="w-4 h-4 text-muted-foreground" />
                          ) : (
                            <ChevronRightIcon className="w-4 h-4 text-muted-foreground" />
                          )}
                        </button>
                      </td>
                    )}
                    {columns.map((col, colIndex) => (
                      <td key={colIndex} className="px-4 py-3 text-foreground">
                        {col.render
                          ? col.render(item, index)
                          : String(item[col.key as keyof T] ?? "-")}
                      </td>
                    ))}
                  </tr>
                  {expandable && isExpanded(item) && renderExpanded && (
                    <tr key={`${item.id || index}-expanded`}>
                      <td colSpan={columns.length + 1} className="px-4 py-3 bg-muted/20">
                        {renderExpanded(item)}
                      </td>
                    </tr>
                  )}
                </>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Rows per page:</span>
          <select
            value={internalPageSize}
            onChange={handlePageSizeChange}
            className="px-2 py-1 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={() => onPageChange?.(1)}
            disabled={page <= 1}
            className="p-1.5 rounded-md border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed "
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onPageChange?.(page - 1)}
            disabled={page <= 1}
            className="p-1.5 rounded-md border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed "
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          
          {renderPageNumbers().map((p, index) => (
            p === "..." ? (
              <span key={index} className="px-2 text-muted-foreground">...</span>
            ) : (
              <button
                key={index}
                onClick={() => onPageChange?.(p as number)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium  ${
                  page === p
                    ? "bg-foreground text-background"
                    : "border border-border hover:bg-muted"
                }`}
              >
                {p}
              </button>
            )
          ))}
          
          <button
            onClick={() => onPageChange?.(page + 1)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-md border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed "
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onPageChange?.(totalPages)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-md border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed "
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="text-xs text-muted-foreground">
          Total: {total}
        </div>
      </div>
    </div>
  );
}