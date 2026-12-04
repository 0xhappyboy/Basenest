"use client";
import { useState, useEffect, useRef, Fragment } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  ChevronDown,
  ChevronUp,
  ChevronRight as ChevronRightIcon,
  ArrowUpDown,
  Search,
  Plus,
  Trash2,
  Edit,
  Download,
  Upload,
  X,
} from "lucide-react";
import { useI18n } from "../providers/I18nProvider";
type SortDirection = "asc" | "desc" | null;
interface SortConfig {
  key: string;
  direction: SortDirection;
}
interface SearchField {
  key: string;
  placeholder: string;
  placeholderEn?: string;
  type?: "text" | "select";
  options?: { value: string; label: string; labelEn?: string }[];
  width?: string;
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
  emptyTextEn?: string;
  expandable?: boolean;
  renderExpanded?: (item: T) => React.ReactNode;
  expandedRowKeys?: (number | string)[];
  onExpand?: (item: T, expanded: boolean) => void;
  selectable?: boolean;
  selectedRowKeys?: (number | string)[];
  onSelect?: (selectedKeys: (number | string)[]) => void;
  onSort?: (config: SortConfig) => void;
  searchFields?: SearchField[];
  searchValues?: Record<string, string>;
  onSearchChange?: (key: string, value: string) => void;
  onSearch?: () => void;
  onReset?: () => void;
  showCreate?: boolean;
  showDelete?: boolean;
  showExport?: boolean;
  showImport?: boolean;
  onCreate?: () => void;
  onDelete?: () => void;
  onExport?: (selectedOnly: boolean, selectedKeys: (number | string)[]) => void;
  onImport?: () => void;
  hasPermission?: (operation: string) => boolean;
  createLabel?: string;
  createLabelEn?: string;
  rowKey?: (item: T) => number | string;
}
// Custom Dropdown Component
interface CustomDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: { value: string; label: string; labelEn?: string }[];
  placeholder: string;
  placeholderEn?: string;
  width?: string;
}
function CustomDropdown({
  value,
  onChange,
  options,
  placeholder,
  placeholderEn,
  width = "w-32",
}: CustomDropdownProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsVisible(true);
    } else {
      const timer = setTimeout(() => setIsVisible(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);
  const selectedOption = options.find((o) => o.value === value);
  const displayPlaceholder = isCn ? placeholder : placeholderEn || placeholder;
  return (
    <div className={`relative ${width}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md hover:bg-muted transition-colors focus:outline-none focus:ring-1 focus:ring-foreground/20"
      >
        <span
          className={`truncate ${selectedOption ? "text-foreground" : "text-muted-foreground"}`}
        >
          {selectedOption
            ? isCn
              ? selectedOption.label
              : selectedOption.labelEn || selectedOption.label
            : displayPlaceholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-muted-foreground transition-transform flex-shrink-0 ml-1 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {isOpen && (
        <div
          className={`absolute z-50 mt-1 w-full bg-background border border-border rounded-md shadow-lg overflow-hidden transition-all duration-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"}`}
        >
          <div className="max-h-40 overflow-y-auto custom-scrollbar">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className={`w-full px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted ${!value ? "bg-muted text-foreground" : "text-muted-foreground"}`}
            >
              {displayPlaceholder}
            </button>
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted ${value === option.value ? "bg-muted text-foreground" : "text-muted-foreground"}`}
              >
                {isCn ? option.label : option.labelEn || option.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
export default function DataTable<T>({
  columns,
  data,
  loading = false,
  total = 0,
  page = 1,
  pageSize = 50,
  onPageChange,
  onPageSizeChange,
  emptyText = "No data",
  emptyTextEn,
  expandable = false,
  renderExpanded,
  expandedRowKeys = [],
  onExpand,
  selectable = false,
  selectedRowKeys = [],
  onSelect,
  onSort,
  searchFields = [],
  searchValues = {},
  onSearchChange,
  onSearch,
  onReset,
  showCreate = false,
  showDelete = false,
  showExport = false,
  showImport = false,
  onCreate,
  onDelete,
  onExport,
  onImport,
  hasPermission,
  createLabel,
  createLabelEn,
  rowKey,
}: DataTableProps<T>) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [internalPageSize, setInternalPageSize] = useState(pageSize);
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: "",
    direction: null,
  });
  const [internalSelectedKeys, setInternalSelectedKeys] =
    useState<(number | string)[]>(selectedRowKeys);
  // Use ref to track previous selectedRowKeys to avoid infinite loop
  const prevSelectedKeysRef = useRef<string>("");
  // Sync selectedRowKeys only when content actually changes
  useEffect(() => {
    const currentKeysStr = JSON.stringify(selectedRowKeys);
    if (prevSelectedKeysRef.current !== currentKeysStr) {
      prevSelectedKeysRef.current = currentKeysStr;
      setInternalSelectedKeys(selectedRowKeys);
    }
  }, [selectedRowKeys]);
  const totalPages = Math.ceil(total / internalPageSize);
  const hasSelectedItems = internalSelectedKeys.length > 0;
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
  // Get row key from item using rowKey function or fallback to id
  const getRowKey = (item: T, index: number): number | string => {
    if (rowKey) {
      return rowKey(item);
    }
    const itemWithId = item as { id?: number | string };
    return itemWithId.id !== undefined ? itemWithId.id : `row-${index}`;
  };
  const isExpanded = (item: T, index: number) => {
    const key = getRowKey(item, index);
    return expandedRowKeys.includes(key);
  };
  const handleExpand = (item: T, index: number) => {
    if (onExpand) {
      onExpand(item, !isExpanded(item, index));
    }
  };
  const isSelected = (item: T, index: number) => {
    const key = getRowKey(item, index);
    return internalSelectedKeys.includes(key);
  };
  const isAllSelected = () => {
    return (
      data.length > 0 &&
      data.every((item, index) =>
        internalSelectedKeys.includes(getRowKey(item, index)),
      )
    );
  };
  const isIndeterminate = () => {
    const selectedCount = data.filter((item, index) =>
      internalSelectedKeys.includes(getRowKey(item, index)),
    ).length;
    return selectedCount > 0 && selectedCount < data.length;
  };
  const handleSelectAll = () => {
    if (isAllSelected()) {
      const dataKeys = data.map((item, index) => getRowKey(item, index));
      const newKeys = internalSelectedKeys.filter(
        (key) => !dataKeys.includes(key),
      );
      setInternalSelectedKeys(newKeys);
      if (onSelect) {
        onSelect(newKeys);
      }
    } else {
      const dataKeys = data.map((item, index) => getRowKey(item, index));
      const newKeys = [
        ...internalSelectedKeys.filter((key) => !dataKeys.includes(key)),
        ...dataKeys,
      ];
      setInternalSelectedKeys(newKeys);
      if (onSelect) {
        onSelect(newKeys);
      }
    }
  };
  const handleSelectRow = (item: T, index: number) => {
    const key = getRowKey(item, index);
    const newKeys = isSelected(item, index)
      ? internalSelectedKeys.filter((k) => k !== key)
      : [...internalSelectedKeys, key];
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
  const checkPermission = (operation: string): boolean => {
    if (!hasPermission) return true;
    return hasPermission(operation);
  };
  const handleExportClick = () => {
    if (onExport) {
      onExport(hasSelectedItems, internalSelectedKeys);
    }
  };
  const hasSearchArea = searchFields.length > 0;
  const hasActionArea = showCreate || showDelete || showExport || showImport;
  const labels = {
    search: isCn ? "搜索" : "Search",
    reset: isCn ? "重置" : "Reset",
    export: isCn ? "导出" : "Export",
    exportSelected: isCn ? "导出选中" : "Export Selected",
    import: isCn ? "导入" : "Import",
    delete: isCn ? "删除" : "Delete",
    add: isCn ? "新增" : "Add",
    rowsPerPage: isCn ? "每页行数" : "Rows per page",
    total: isCn ? "总计" : "Total",
    noData: isCn
      ? emptyTextEn
        ? emptyText
        : emptyText
      : emptyTextEn || emptyText,
  };
  const displayCreateLabel = createLabel
    ? isCn
      ? createLabel
      : createLabelEn || createLabel
    : labels.add;
  const exportLabel = hasSelectedItems ? labels.exportSelected : labels.export;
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
    <div className="space-y-3">
      {(hasSearchArea || hasActionArea) && (
        <div className="flex items-center justify-between gap-3 flex-wrap">
          {hasSearchArea && (
            <div className="flex items-center gap-2 flex-wrap">
              {searchFields.map((field) => (
                <div key={field.key}>
                  {field.type === "select" ? (
                    <CustomDropdown
                      value={searchValues[field.key] || ""}
                      onChange={(value) => onSearchChange?.(field.key, value)}
                      options={field.options || []}
                      placeholder={field.placeholder}
                      placeholderEn={field.placeholderEn}
                      width={field.width || "w-32"}
                    />
                  ) : (
                    <input
                      type="text"
                      value={searchValues[field.key] || ""}
                      onChange={(e) =>
                        onSearchChange?.(field.key, e.target.value)
                      }
                      onKeyDown={(e) => e.key === "Enter" && onSearch?.()}
                      placeholder={
                        isCn
                          ? field.placeholder
                          : field.placeholderEn || field.placeholder
                      }
                      className={`px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20 ${field.width || "w-40"}`}
                    />
                  )}
                </div>
              ))}
              <button
                onClick={onSearch}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-foreground text-background rounded-md text-xs font-medium hover:bg-foreground/90 transition-colors"
              >
                <Search className="w-3.5 h-3.5" />
                {labels.search}
              </button>
              {onReset && (
                <button
                  onClick={onReset}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-border rounded-md text-xs font-medium hover:bg-muted transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  {labels.reset}
                </button>
              )}
            </div>
          )}
          {hasActionArea && (
            <div className="flex items-center gap-2">
              {showExport && checkPermission("list") && onExport && (
                <button
                  onClick={handleExportClick}
                  className={`flex items-center gap-1.5 px-3 py-1.5 border rounded-md text-xs font-medium transition-colors ${
                    hasSelectedItems
                      ? "border-blue-500 text-blue-500 hover:bg-blue-500/10"
                      : "border-border hover:bg-muted"
                  }`}
                >
                  <Download className="w-3.5 h-3.5" />
                  {exportLabel}
                  {hasSelectedItems && ` (${internalSelectedKeys.length})`}
                </button>
              )}
              {showImport && checkPermission("update") && onImport && (
                <button
                  onClick={onImport}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-border rounded-md text-xs font-medium hover:bg-muted transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {labels.import}
                </button>
              )}
              {showDelete &&
                checkPermission("delete") &&
                hasSelectedItems &&
                onDelete && (
                  <button
                    onClick={onDelete}
                    className="flex items-center gap-1.5 px-3 py-1.5 border border-red-500 text-red-500 rounded-md text-xs font-medium hover:bg-red-500/10 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    {labels.delete} ({internalSelectedKeys.length})
                  </button>
                )}
              {showCreate && checkPermission("create") && onCreate && (
                <button
                  onClick={onCreate}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-foreground text-background rounded-md text-xs font-medium hover:bg-foreground/90 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {displayCreateLabel}
                </button>
              )}
            </div>
          )}
        </div>
      )}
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
                  key={`header-${index}`}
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
                  {labels.noData}
                </td>
              </tr>
            ) : (
              data.map((item, index) => {
                const rowKey = getRowKey(item, index);
                const isRowExpanded = isExpanded(item, index);
                return (
                  <Fragment key={rowKey}>
                    <tr
                      className={`hover:bg-muted/30 ${
                        isSelected(item, index) ? "bg-muted/50" : ""
                      }`}
                    >
                      {selectable && (
                        <td className="w-10 px-2 py-3">
                          <CustomCheckbox
                            checked={isSelected(item, index)}
                            onChange={() => handleSelectRow(item, index)}
                          />
                        </td>
                      )}
                      {hasExpandable && (
                        <td className="w-10 px-2 py-3">
                          <button
                            onClick={() => handleExpand(item, index)}
                            className="p-1 rounded hover:bg-muted transition-colors"
                          >
                            {isRowExpanded ? (
                              <ChevronDown className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <ChevronRightIcon className="w-4 h-4 text-muted-foreground" />
                            )}
                          </button>
                        </td>
                      )}
                      {columns.map((col, colIndex) => (
                        <td
                          key={`cell-${rowKey}-${colIndex}`}
                          className="px-4 py-3 text-foreground cell-content"
                        >
                          {col.render
                            ? col.render(item, index)
                            : String(
                                (item as Record<string, unknown>)[
                                  col.key as string
                                ] ?? "-",
                              )}
                        </td>
                      ))}
                    </tr>
                    {hasExpandable && isRowExpanded && (
                      <tr key={`expanded-${rowKey}`}>
                        <td colSpan={colSpan} className="px-4 py-3 bg-muted/20">
                          {renderExpanded(item)}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">
            {labels.rowsPerPage}:
          </span>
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
              <span
                key={`ellipsis-${index}`}
                className="px-2 text-muted-foreground"
              >
                ...
              </span>
            ) : (
              <button
                key={`page-${p}`}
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
        <div className="text-xs text-muted-foreground">
          {labels.total}: {total}
        </div>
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
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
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
