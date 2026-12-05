"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { Trash2 } from "lucide-react";
interface OperationLog {
  id: number;
  userId: number;
  username?: string;
  module: string;
  operation: string;
  method?: string;
  params?: string;
  result?: string;
  ipAddress?: string;
  userAgent?: string;
  status: number;
  errorMsg?: string;
  durationMs: number;
  createTime: string;
}
const EXPANDED_STORAGE_KEY = "operation_log_panel_expanded_rows";
function readExpandedState(): (number | string)[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(EXPANDED_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }
  return [];
}
export default function SystemOperationLogPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [logs, setLogs] = useState<OperationLog[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<OperationLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [expandedRowKeys, setExpandedRowKeys] =
    useState<(number | string)[]>(readExpandedState);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    module: "",
    status: "",
  });
  useEffect(() => {
    try {
      localStorage.setItem(
        EXPANDED_STORAGE_KEY,
        JSON.stringify(expandedRowKeys),
      );
    } catch {
      // Ignore storage errors
    }
  }, [expandedRowKeys]);
  const loadData = async () => {
    try {
      setLoading(true);
      const logsData = await get<OperationLog[]>(
        API_PATHS.systemOperationLog.list,
      );
      if (logsData) {
        setLogs(logsData);
        setTotal(logsData.length);
      }
    } catch (err) {
      console.error("Failed to load operation logs:", err);
    } finally {
      setLoading(false);
    }
  };
  const loadUserPermissions = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      const verifyResult = await get<{ code: number; userId?: number }>(
        API_PATHS.auth.verify,
      );
      if (!verifyResult || verifyResult.code !== 200 || !verifyResult.userId)
        return;
      const userId = verifyResult.userId;
      const userResult = await get<{ isSuper?: number }>(
        API_PATHS.systemUser.byId(userId),
      );
      if (!userResult) return;
      if (userResult.isSuper === 1) {
        setUserPermissions(new Set(["*"]));
        return;
      }
      const rolesResult = await get<{ id: number }[]>(
        API_PATHS.systemUser.roleDetails(userId),
      );
      if (!rolesResult) return;
      const allPerms = new Set<string>();
      for (const role of rolesResult) {
        const rolePerms = await get<string[]>(
          API_PATHS.systemRole.permissions(role.id),
        );
        if (rolePerms) rolePerms.forEach((p) => allPerms.add(p));
      }
      setUserPermissions(allPerms);
    } catch (err) {
      console.error("Failed to load user permissions:", err);
    }
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
    loadUserPermissions();
  }, [page, pageSize]);
  useEffect(() => {
    let filtered = [...logs];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (l) =>
          l.username?.toLowerCase().includes(keyword) ||
          l.operation.toLowerCase().includes(keyword) ||
          l.method?.toLowerCase().includes(keyword) ||
          l.ipAddress?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.module) {
      filtered = filtered.filter((l) => l.module === searchValues.module);
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (l) => l.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredLogs(filtered);
    setTotal(filtered.length);
  }, [logs, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    return userPermissions.has(`system:operation-log:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => setPage(1);
  const handleReset = () => {
    setSearchValues({ keyword: "", module: "", status: "" });
    setPage(1);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除日志" : "Delete Log",
      titleEn: "Delete Log",
      message: isCn
        ? "确定要删除该操作日志吗？"
        : "Are you sure you want to delete this operation log?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemOperationLog.delete(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "日志已删除" : "Log has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete log:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除日志" : "Failed to delete log",
      );
    }
  };
  const handleExpand = (item: OperationLog, expanded: boolean) => {
    if (expanded) {
      setExpandedRowKeys((prev) => [...prev, item.id]);
    } else {
      setExpandedRowKeys((prev) => prev.filter((key) => key !== item.id));
    }
  };
  const getModuleBadge = (module: string) => {
    const colors: Record<string, string> = {
      system: "bg-blue-500/10 text-blue-500",
      user: "bg-green-500/10 text-green-500",
      role: "bg-purple-500/10 text-purple-500",
      menu: "bg-cyan-500/10 text-cyan-500",
      permission: "bg-orange-500/10 text-orange-500",
      dept: "bg-pink-500/10 text-pink-500",
      job: "bg-yellow-500/10 text-yellow-500",
      vendor: "bg-indigo-500/10 text-indigo-500",
      economy: "bg-emerald-500/10 text-emerald-500",
      business: "bg-red-500/10 text-red-500",
    };
    return colors[module] || "bg-gray-500/10 text-gray-500";
  };
  const renderExpandedContent = (item: OperationLog) => {
    return (
      <div className="flex gap-4 p-2">
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "请求详情" : "Request Details"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "方法" : "Method"}
              </span>
              <span className="font-medium truncate ml-2">
                {item.method || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "IP地址" : "IP Address"}
              </span>
              <span className="font-medium truncate ml-2">
                {item.ipAddress || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "耗时" : "Duration"}
              </span>
              <span className="font-medium ml-2">{item.durationMs}ms</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">
                {isCn ? "用户代理" : "User Agent"}
              </span>
              <span
                className="font-medium truncate ml-2 max-w-[200px]"
                title={item.userAgent}
              >
                {item.userAgent || "-"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "参数" : "Parameters"}
          </div>
          <div className="bg-muted/30 rounded p-2 text-xs font-mono max-h-32 overflow-y-auto">
            {item.params ? (
              <pre className="whitespace-pre-wrap break-all">{item.params}</pre>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "结果" : "Result"}
          </div>
          <div className="bg-muted/30 rounded p-2 text-xs font-mono max-h-32 overflow-y-auto">
            {item.errorMsg ? (
              <pre className="whitespace-pre-wrap break-all text-red-500">
                {item.errorMsg}
              </pre>
            ) : item.result ? (
              <pre className="whitespace-pre-wrap break-all">{item.result}</pre>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </div>
        </div>
      </div>
    );
  };
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "username",
      title: isCn ? "操作人" : "Operator",
      render: (item: OperationLog) => (
        <span className="font-medium">
          {item.username || `ID:${item.userId}`}
        </span>
      ),
    },
    {
      key: "module",
      title: isCn ? "模块" : "Module",
      render: (item: OperationLog) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getModuleBadge(item.module)}`}
        >
          {item.module}
        </span>
      ),
    },
    {
      key: "operation",
      title: isCn ? "操作" : "Operation",
      render: (item: OperationLog) => (
        <span className="font-medium">{item.operation}</span>
      ),
    },
    {
      key: "method",
      title: isCn ? "方法" : "Method",
      render: (item: OperationLog) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {item.method || "-"}
        </code>
      ),
    },
    {
      key: "ipAddress",
      title: "IP",
      render: (item: OperationLog) => item.ipAddress || "-",
    },
    {
      key: "durationMs",
      title: isCn ? "耗时" : "Duration",
      render: (item: OperationLog) => (
        <span className={item.durationMs > 1000 ? "text-yellow-500" : ""}>
          {item.durationMs}ms
        </span>
      ),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: OperationLog) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${item.status === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}
        >
          {item.status === 1
            ? isCn
              ? "成功"
              : "Success"
            : isCn
              ? "失败"
              : "Failed"}
        </span>
      ),
    },
    {
      key: "createTime",
      title: isCn ? "时间" : "Time",
      render: (item: OperationLog) =>
        new Date(item.createTime).toLocaleString(),
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: OperationLog) => (
        <div className="flex items-center gap-2">
          {hasPermission("delete") && (
            <button
              onClick={() => handleDelete(item.id)}
              className="p-1.5 rounded-md border border-border hover:bg-muted hover:text-red-500 transition-colors"
              title={isCn ? "删除" : "Delete"}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];
  const moduleOptions = Array.from(new Set(logs.map((l) => l.module))).map(
    (m) => ({
      value: m,
      label: m,
      labelEn: m,
    }),
  );
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn
        ? "搜索操作人、操作、方法、IP"
        : "Search operator, operation, method, IP",
      placeholderEn: "Search operator, operation, method, IP",
      type: "text" as const,
      width: "w-64",
    },
    {
      key: "module",
      placeholder: isCn ? "模块" : "Module",
      placeholderEn: "Module",
      type: "select" as const,
      options: moduleOptions,
      width: "w-32",
    },
    {
      key: "status",
      placeholder: isCn ? "状态" : "Status",
      placeholderEn: "Status",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "成功" : "Success", labelEn: "Success" },
        { value: "0", label: isCn ? "失败" : "Failed", labelEn: "Failed" },
      ],
      width: "w-24",
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "操作日志" : "Operation Logs"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredLogs}
        loading={loading}
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        emptyText={isCn ? "暂无数据" : "No data"}
        emptyTextEn="No data"
        searchFields={searchFields}
        searchValues={searchValues}
        onSearchChange={handleSearchChange}
        onSearch={handleSearch}
        onReset={handleReset}
        hasPermission={hasPermission}
        expandable
        expandedRowKeys={expandedRowKeys}
        onExpand={handleExpand}
        renderExpanded={renderExpandedContent}
      />
      {confirmDialog}
      {toastContainer}
    </div>
  );
}
