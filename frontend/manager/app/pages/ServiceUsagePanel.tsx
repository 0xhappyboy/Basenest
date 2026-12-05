// ServiceUsagePanel.tsx - Updated to use model type dictionary
"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
interface UsageDetail {
  userId: number;
  username: string;
  nickname?: string;
  email?: string;
  phone?: string;
  userStatus: number;
  userCreateTime?: string;
  lastLoginTime?: string;
  tenantId: number;
  tenantName?: string;
  tenantNameEn?: string;
  tenantCode?: string;
  tenantStatus?: number;
  applicationId: number;
  appName?: string;
  appNameEn?: string;
  appKey?: string;
  appCode?: string;
  platform?: string;
  appType?: string;
  appStatus?: number;
  totalCalls: number;
  totalTokens: number;
  chatCalls: number;
  chatTokens: number;
  imageCalls: number;
  imageTokens: number;
  audioCalls: number;
  audioTokens: number;
  videoCalls: number;
  videoTokens: number;
  successCalls: number;
  failCalls: number;
  totalDurationMs: number;
  avgDurationMs?: number;
}
interface UsageDetailResponse {
  list: UsageDetail[];
  total: number;
  page: number;
  pageSize: number;
}
interface ModelType {
  id: number;
  code: string;
  name: string;
  nameEn: string;
  sortOrder: number;
  status: number;
}
const EXPANDED_STORAGE_KEY = "usage_panel_expanded_rows";
// Read expanded state from localStorage synchronously during initial state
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
// Generate unique row key from userId and applicationId
function getRowKey(item: UsageDetail): string {
  return `${item.userId}-${item.applicationId}`;
}
export default function ServiceUsagePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [usages, setUsages] = useState<UsageDetail[]>([]);
  const [modelTypes, setModelTypes] = useState<ModelType[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [expandedRowKeys, setExpandedRowKeys] =
    useState<(number | string)[]>(readExpandedState);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  // Search values
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    kind: "",
    success: "",
  });
  // Persist expanded state to localStorage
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
      const params = new URLSearchParams();
      if (searchValues.keyword) params.append("keyword", searchValues.keyword);
      if (searchValues.kind) params.append("kind", searchValues.kind);
      if (searchValues.success) params.append("success", searchValues.success);
      params.append("page", String(page));
      params.append("pageSize", String(pageSize));
      const url = `${API_PATHS.userLlmUsage.detail}?${params.toString()}`;
      const result = await get<UsageDetailResponse>(url);
      if (result) {
        setUsages(result.list);
        setTotal(result.total);
      }
    } catch (error) {
      console.error("Failed to load usages:", error);
    } finally {
      setLoading(false);
    }
  };
  const loadModelTypes = async () => {
    try {
      const result = await get<ModelType[]>(API_PATHS.systemDictModelType.list);
      if (result) {
        setModelTypes(result);
      }
    } catch (error) {
      console.error("Failed to load model types:", error);
    }
  };
  const loadUserPermissions = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      const verifyResult = await get<{ code: number; userId?: number }>(
        API_PATHS.auth.verify,
      );
      if (!verifyResult || verifyResult.code !== 200 || !verifyResult.userId) {
        return;
      }
      const userId = verifyResult.userId;
      const userResult = await get<{ isSuper?: number }>(
        API_PATHS.systemUser.byId(userId),
      );
      if (!userResult) return;
      const isSuper = userResult.isSuper === 1;
      if (isSuper) {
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
        if (rolePerms) {
          rolePerms.forEach((p) => allPerms.add(p));
        }
      }
      setUserPermissions(allPerms);
    } catch (err) {
      console.error("Failed to load user permissions:", err);
    }
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
    loadModelTypes();
    loadUserPermissions();
  }, [page, pageSize]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "business:usage";
    return userPermissions.has(`${basePerm}:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => {
    setPage(1);
    loadData();
  };
  const handleReset = () => {
    setSearchValues({
      keyword: "",
      kind: "",
      success: "",
    });
    setPage(1);
    loadData();
  };
  const handleExpand = (item: UsageDetail, expanded: boolean) => {
    const rowKey = getRowKey(item);
    if (expanded) {
      setExpandedRowKeys((prev) => [...prev, rowKey]);
    } else {
      setExpandedRowKeys((prev) => prev.filter((key) => key !== rowKey));
    }
  };
  const getKindBadge = (kind: string) => {
    const colors: Record<string, string> = {
      chat: "bg-blue-500/10 text-blue-500",
      image: "bg-green-500/10 text-green-500",
      video: "bg-purple-500/10 text-purple-500",
      audio: "bg-orange-500/10 text-orange-500",
    };
    return colors[kind] || "bg-gray-500/10 text-gray-500";
  };
  const getKindName = (code: string) => {
    const type = modelTypes.find((t) => t.code === code);
    return type ? (isCn ? type.name : type.nameEn) : code;
  };
  const renderExpandedContent = (item: UsageDetail) => {
    return (
      <div className="space-y-4 p-2">
        {/* Top row: User info, App info, Tenant info */}
        <div className="flex gap-4">
          {/* User info */}
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
              {isCn ? "用户信息" : "User Info"}
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "用户名" : "Username"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.username || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "昵称" : "Nickname"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.nickname || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "邮箱" : "Email"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.email || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "手机号" : "Phone"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.phone || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "状态" : "Status"}
                </span>
                <span className="font-medium ml-2">
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      item.userStatus === 1
                        ? "bg-green-500/10 text-green-500"
                        : "bg-red-500/10 text-red-500"
                    }`}
                  >
                    {item.userStatus === 1
                      ? isCn
                        ? "启用"
                        : "Active"
                      : isCn
                        ? "禁用"
                        : "Disabled"}
                  </span>
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "最后登录" : "Last Login"}
                </span>
                <span className="font-medium ml-2">
                  {item.lastLoginTime
                    ? new Date(item.lastLoginTime).toLocaleString()
                    : "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1">
                <span className="text-muted-foreground">
                  {isCn ? "注册时间" : "Created"}
                </span>
                <span className="font-medium ml-2">
                  {item.userCreateTime
                    ? new Date(item.userCreateTime).toLocaleString()
                    : "-"}
                </span>
              </div>
            </div>
          </div>
          {/* App info */}
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
              {isCn ? "应用信息" : "App Info"}
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "应用名称" : "App Name"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.appName
                    ? isCn
                      ? item.appName
                      : item.appNameEn || item.appName
                    : "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">App Key</span>
                <span className="font-medium truncate ml-2">
                  {item.appKey || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "编码" : "Code"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.appCode || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "平台" : "Platform"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.platform || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "类型" : "Type"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.appType || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "状态" : "Status"}
                </span>
                <span className="font-medium ml-2">
                  {item.appStatus !== undefined ? (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                        item.appStatus === 1
                          ? "bg-green-500/10 text-green-500"
                          : "bg-red-500/10 text-red-500"
                      }`}
                    >
                      {item.appStatus === 1
                        ? isCn
                          ? "启用"
                          : "Active"
                        : isCn
                          ? "禁用"
                          : "Disabled"}
                    </span>
                  ) : (
                    "-"
                  )}
                </span>
              </div>
            </div>
          </div>
          {/* Tenant info */}
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
              {isCn ? "租户信息" : "Tenant Info"}
            </div>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "租户名称" : "Tenant Name"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.tenantName
                    ? isCn
                      ? item.tenantName
                      : item.tenantNameEn || item.tenantName
                    : "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "编码" : "Code"}
                </span>
                <span className="font-medium truncate ml-2">
                  {item.tenantCode || "-"}
                </span>
              </div>
              <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
                <span className="text-muted-foreground">
                  {isCn ? "状态" : "Status"}
                </span>
                <span className="font-medium ml-2">
                  {item.tenantStatus !== undefined ? (
                    <span
                      className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                        item.tenantStatus === 1
                          ? "bg-green-500/10 text-green-500"
                          : "bg-red-500/10 text-red-500"
                      }`}
                    >
                      {item.tenantStatus === 1
                        ? isCn
                          ? "启用"
                          : "Active"
                        : isCn
                          ? "禁用"
                          : "Disabled"}
                    </span>
                  ) : (
                    "-"
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
        {/* Bottom row: Usage stats by kind */}
        <div>
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "用量统计" : "Usage Stats"}
          </div>
          <div className="grid grid-cols-4 gap-3">
            {/* Chat stats */}
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${getKindBadge("chat")}`}
                >
                  {getKindName("chat")}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {isCn ? "调用次数" : "Calls"}
                  </span>
                  <span className="font-medium">
                    {item.chatCalls.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Tokens</span>
                  <span className="font-medium">
                    {item.chatTokens.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            {/* Image stats */}
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${getKindBadge("image")}`}
                >
                  {getKindName("image")}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {isCn ? "调用次数" : "Calls"}
                  </span>
                  <span className="font-medium">
                    {item.imageCalls.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Tokens</span>
                  <span className="font-medium">
                    {item.imageTokens.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            {/* Audio stats */}
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${getKindBadge("audio")}`}
                >
                  {getKindName("audio")}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {isCn ? "调用次数" : "Calls"}
                  </span>
                  <span className="font-medium">
                    {item.audioCalls.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Tokens</span>
                  <span className="font-medium">
                    {item.audioTokens.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
            {/* Video stats */}
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] ${getKindBadge("video")}`}
                >
                  {getKindName("video")}
                </span>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {isCn ? "调用次数" : "Calls"}
                  </span>
                  <span className="font-medium">
                    {item.videoCalls.toLocaleString()}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Tokens</span>
                  <span className="font-medium">
                    {item.videoTokens.toLocaleString()}
                  </span>
                </div>
              </div>
            </div>
          </div>
          {/* Summary stats */}
          <div className="grid grid-cols-4 gap-3 mt-3">
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="text-[10px] text-muted-foreground mb-1">
                {isCn ? "总调用次数" : "Total Calls"}
              </div>
              <div className="text-sm font-bold">
                {item.totalCalls.toLocaleString()}
              </div>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="text-[10px] text-muted-foreground mb-1">
                {isCn ? "总Tokens" : "Total Tokens"}
              </div>
              <div className="text-sm font-bold">
                {item.totalTokens.toLocaleString()}
              </div>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="text-[10px] text-muted-foreground mb-1">
                {isCn ? "成功/失败" : "Success/Fail"}
              </div>
              <div className="text-sm font-bold">
                <span className="text-green-500">
                  {item.successCalls.toLocaleString()}
                </span>
                <span className="text-muted-foreground mx-1">/</span>
                <span className="text-red-500">
                  {item.failCalls.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="bg-muted/30 rounded-lg p-3">
              <div className="text-[10px] text-muted-foreground mb-1">
                {isCn ? "平均耗时" : "Avg Duration"}
              </div>
              <div className="text-sm font-bold">
                {item.avgDurationMs
                  ? `${Math.round(item.avgDurationMs)}ms`
                  : "-"}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };
  const columns = [
    {
      key: "userId",
      title: isCn ? "用户ID" : "User ID",
      render: (item: UsageDetail) => (
        <span className="font-medium">{item.userId}</span>
      ),
    },
    {
      key: "username",
      title: isCn ? "用户名" : "Username",
      render: (item: UsageDetail) => (
        <span className="font-medium">{item.username || "-"}</span>
      ),
    },
    {
      key: "nickname",
      title: isCn ? "用户昵称" : "Nickname",
      render: (item: UsageDetail) => item.nickname || "-",
    },
    {
      key: "applicationId",
      title: isCn ? "应用ID" : "App ID",
      render: (item: UsageDetail) => (
        <span className="font-medium">{item.applicationId}</span>
      ),
    },
    {
      key: "appName",
      title: isCn ? "应用名称" : "App Name",
      render: (item: UsageDetail) =>
        item.appName ? (
          <div>
            <div className="font-medium">
              {isCn ? item.appName : item.appNameEn || item.appName}
            </div>
            <div className="text-xs text-muted-foreground">{item.appKey}</div>
          </div>
        ) : (
          "-"
        ),
    },
    {
      key: "tenantName",
      title: isCn ? "租户名称" : "Tenant Name",
      render: (item: UsageDetail) =>
        item.tenantName
          ? isCn
            ? item.tenantName
            : item.tenantNameEn || item.tenantName
          : "-",
    },
    {
      key: "totalCalls",
      title: isCn ? "总调用" : "Total Calls",
      render: (item: UsageDetail) => (
        <span className="font-medium">{item.totalCalls.toLocaleString()}</span>
      ),
    },
    {
      key: "totalTokens",
      title: isCn ? "总Tokens" : "Total Tokens",
      render: (item: UsageDetail) => item.totalTokens.toLocaleString(),
    },
    {
      key: "successRate",
      title: isCn ? "成功率" : "Success Rate",
      render: (item: UsageDetail) => {
        const rate =
          item.totalCalls > 0
            ? ((item.successCalls / item.totalCalls) * 100).toFixed(1)
            : "0.0";
        return (
          <span
            className={`px-2 py-1 rounded-full text-xs ${
              Number(rate) >= 80
                ? "bg-green-500/10 text-green-500"
                : Number(rate) >= 50
                  ? "bg-yellow-500/10 text-yellow-500"
                  : "bg-red-500/10 text-red-500"
            }`}
          >
            {rate}%
          </span>
        );
      },
    },
    {
      key: "totalDurationMs",
      title: isCn ? "总耗时" : "Duration",
      render: (item: UsageDetail) => `${item.totalDurationMs.toLocaleString()}ms`,
    },
  ];
  // Use model types from dictionary
  const kindOptions = modelTypes.map((t) => ({
    value: t.code,
    label: isCn ? t.name : t.nameEn,
    labelEn: t.nameEn,
  }));
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn
        ? "搜索用户名、昵称、租户、应用"
        : "Search username, nickname, tenant, app",
      placeholderEn: "Search username, nickname, tenant, app",
      type: "text" as const,
      width: "w-64",
    },
    {
      key: "kind",
      placeholder: isCn ? "类型" : "Kind",
      placeholderEn: "Kind",
      type: "select" as const,
      options: kindOptions,
      width: "w-24",
    },
    {
      key: "success",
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
        {isCn ? "用量统计" : "Usage Statistics"}
      </h1>
      <DataTable
        columns={columns}
        data={usages}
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
        rowKey={getRowKey}
      />
    </div>
  );
}