"use client";
import { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  ChevronUp,
  ChevronRight as ChevronRightIcon,
  ArrowUpDown,
} from "lucide-react";
type SortDirection = "asc" | "desc" | null;
interface SortConfig {
  key: string;
  direction: SortDirection;
}
interface Column<T> {
  key: keyof T | string;
  title: string;
  render?: (item: T, index: number) => React.ReactNode;
  sortable?: boolean;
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
  selectable?: boolean;
  selectedRowKeys?: (number | string)[];
  onSelect?: (selectedKeys: (number | string)[]) => void;
  onSort?: (config: SortConfig) => void;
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
  selectable = false,
  selectedRowKeys = [],
  onSelect,
  onSort,
}: DataTableProps<T>) {
  const [internalPageSize, setInternalPageSize] = useState(pageSize);
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: "",
    direction: null,
  });
  const [internalSelectedKeys, setInternalSelectedKeys] =
    useState<(number | string)[]>(selectedRowKeys);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInternalSelectedKeys(selectedRowKeys);
  }, [selectedRowKeys]);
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
  const isSelected = (item: T) => {
    return item.id !== undefined && internalSelectedKeys.includes(item.id);
  };
  const isAllSelected = () => {
    return (
      data.length > 0 &&
      data.every(
        (item) =>
          item.id !== undefined && internalSelectedKeys.includes(item.id),
      )
    );
  };
  const isIndeterminate = () => {
    const selectedCount = data.filter(
      (item) => item.id !== undefined && internalSelectedKeys.includes(item.id),
    ).length;
    return selectedCount > 0 && selectedCount < data.length;
  };
  const handleSelectAll = () => {
    if (isAllSelected()) {
      const newKeys = internalSelectedKeys.filter(
        (key) => !data.some((item) => item.id === key),
      );
      setInternalSelectedKeys(newKeys);
      if (onSelect) {
        onSelect(newKeys);
      }
    } else {
      const dataIds = data
        .map((item) => item.id)
        .filter((id): id is number | string => id !== undefined);
      const newKeys = [
        ...internalSelectedKeys.filter(
          (key) => !data.some((item) => item.id === key),
        ),
        ...dataIds,
      ];
      setInternalSelectedKeys(newKeys);
      if (onSelect) {
        onSelect(newKeys);
      }
    }
  };
  const handleSelectRow = (item: T) => {
    if (item.id === undefined) return;
    const newKeys = isSelected(item)
      ? internalSelectedKeys.filter((key) => key !== item.id)
      : [...internalSelectedKeys, item.id];
    setInternalSelectedKeys(newKeys);
    if (onSelect) {
      onSelect(newKeys);
    }
  };
  const handleSort = (column: Column<T>) => {
    if (!column.sortable) return;
    let direction: SortDirection = "asc";
    if (sortConfig.key === column.key && sortConfig.direction === "asc") {
      direction = "desc";
    } else if (
      sortConfig.key === column.key &&
      sortConfig.direction === "desc"
    ) {
      direction = null;
    }
    const newConfig: SortConfig = { key: column.key as string, direction };
    setSortConfig(newConfig);
    if (onSort) {
      onSort(newConfig);
    }
  };
  const getSortIcon = (column: Column<T>) => {
    if (!column.sortable) return null;
    if (sortConfig.key !== column.key || !sortConfig.direction) {
      return (
        <ArrowUpDown className="w-3 h-3 ml-1 text-muted-foreground/50 inline" />
      );
    }
    return sortConfig.direction === "asc" ? (
      <ChevronUp className="w-3 h-3 ml-1 text-foreground inline" />
    ) : (
      <ChevronDown className="w-3 h-3 ml-1 text-foreground inline" />
    );
  };
  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
      </div>
    );
  }
  const hasExpandable = expandable && renderExpanded;
  const colSpan =
    columns.length + (hasExpandable ? 1 : 0) + (selectable ? 1 : 0);
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto border border-border rounded-lg table-scrollbar">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/50 border-b border-border">
              {selectable && (
                <th className="w-10 px-2 py-3">
                  <CustomCheckbox
                    checked={isAllSelected()}
                    indeterminate={isIndeterminate()}
                    onChange={handleSelectAll}
                  />
                </th>
              )}
              {hasExpandable && <th className="w-10 px-2 py-3" />}
              {columns.map((col, index) => (
                <th
                  key={index}
                  className={`px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider whitespace-nowrap ${
                    col.sortable
                      ? "cursor-pointer select-none hover:text-foreground"
                      : ""
                  }`}
                  onClick={() => handleSort(col)}
                >
                  <span className="inline-flex items-center">
                    {col.title}
                    {getSortIcon(col)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {data.length === 0 ? (
              <tr>
                <td
                  colSpan={colSpan}
                  className="px-4 py-12 text-center text-muted-foreground"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((item, index) => (
                <>
                  <tr
                    key={item.id || index}
                    className={`hover:bg-muted/30 ${
                      isSelected(item) ? "bg-muted/50" : ""
                    }`}
                  >
                    {selectable && (
                      <td className="w-10 px-2 py-3">
                        <CustomCheckbox
                          checked={isSelected(item)}
                          onChange={() => handleSelectRow(item)}
                        />
                      </td>
                    )}
                    {hasExpandable && (
                      <td className="w-10 px-2 py-3">
                        <button
                          onClick={() => handleExpand(item)}
                          className="p-1 rounded hover:bg-muted transition-colors"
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
                      <td
                        key={colIndex}
                        className="px-4 py-3 text-foreground cell-content"
                      >
                        {col.render
                          ? col.render(item, index)
                          : String(item[col.key as keyof T] ?? "-")}
                      </td>
                    ))}
                  </tr>
                  {hasExpandable && isExpanded(item) && (
                    <tr key={`${item.id || index}-expanded`}>
                      <td colSpan={colSpan} className="px-4 py-3 bg-muted/20">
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
            className="p-1.5 rounded-md border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronsLeft className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onPageChange?.(page - 1)}
            disabled={page <= 1}
            className="p-1.5 rounded-md border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          {renderPageNumbers().map((p, index) =>
            p === "..." ? (
              <span key={index} className="px-2 text-muted-foreground">
                ...
              </span>
            ) : (
              <button
                key={index}
                onClick={() => onPageChange?.(p as number)}
                className={`px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors ${
                  page === p
                    ? "bg-foreground text-background"
                    : "border border-border hover:bg-muted"
                }`}
              >
                {p}
              </button>
            ),
          )}
          <button
            onClick={() => onPageChange?.(page + 1)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-md border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => onPageChange?.(totalPages)}
            disabled={page >= totalPages}
            className="p-1.5 rounded-md border border-border hover:bg-muted disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <ChevronsRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="text-xs text-muted-foreground">Total: {total}</div>
      </div>
      <style jsx>{`
        .table-scrollbar::-webkit-scrollbar {
          height: 5px;
        }
        .table-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .table-scrollbar::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 5px;
        }
        .table-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--muted-foreground);
        }
        .cell-content {
          max-width: 200px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .cell-content:hover {
          white-space: normal;
          word-wrap: break-word;
          overflow: visible;
        }
      `}</style>
    </div>
  );
}
interface CustomCheckboxProps {
  checked: boolean;
  indeterminate?: boolean;
  onChange: () => void;
}
function CustomCheckbox({
  checked,
  indeterminate = false,
  onChange,
}: CustomCheckboxProps) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`w-4 h-4 rounded border flex items-center justify-center transition-colors ${
        checked || indeterminate
          ? "bg-foreground border-foreground"
          : "bg-background border-border hover:border-muted-foreground"
      }`}
    >
      {checked && !indeterminate && (
        <svg
          className="w-3 h-3 text-background"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M5 13l4 4L19 7"
          />
        </svg>
      )}
      {indeterminate && (
        <svg
          className="w-3 h-3 text-background"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={3}
            d="M5 12h14"
          />
        </svg>
      )}
    </button>
  );
}
