"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
interface UsageRecord {
  id: number;
  userId: number;
  tenantId: number;
  kind: string;
  providerCode: string;
  modelId: string;
  tokens: number;
  usageType?: string;
  durationMs: number;
  success: number;
  createdAt: string;
}
export default function ServiceUsagePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [usages, setUsages] = useState<UsageRecord[]>([]);
  const [filteredUsages, setFilteredUsages] = useState<UsageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  // Search values
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    kind: "",
    success: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<UsageRecord[]>(API_PATHS.userLlmUsage.list);
      if (result) {
        setUsages(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load usages:", error);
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
    loadUserPermissions();
  }, [page, pageSize]);
  // Filter usages based on search criteria
  useEffect(() => {
    let filtered = [...usages];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.providerCode.toLowerCase().includes(keyword) ||
          u.modelId.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.kind) {
      filtered = filtered.filter((u) => u.kind === searchValues.kind);
    }
    if (searchValues.success) {
      filtered = filtered.filter(
        (u) => u.success === Number(searchValues.success),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredUsages(filtered);
    setTotal(filtered.length);
  }, [usages, searchValues]);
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
  };
  const handleReset = () => {
    setSearchValues({
      keyword: "",
      kind: "",
      success: "",
    });
    setPage(1);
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
  const columns = [
    { key: "id", title: "ID" },
    { key: "userId", title: isCn ? "用户ID" : "User ID" },
    { key: "tenantId", title: isCn ? "租户ID" : "Tenant ID" },
    {
      key: "kind",
      title: isCn ? "类型" : "Kind",
      render: (item: UsageRecord) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getKindBadge(item.kind)}`}
        >
          {item.kind}
        </span>
      ),
    },
    { key: "providerCode", title: isCn ? "提供商" : "Provider" },
    { key: "modelId", title: isCn ? "模型" : "Model" },
    {
      key: "tokens",
      title: isCn ? "Token数" : "Tokens",
      render: (item: UsageRecord) => item.tokens.toLocaleString(),
    },
    {
      key: "usageType",
      title: isCn ? "用途" : "Usage Type",
      render: (item: UsageRecord) => item.usageType || "-",
    },
    {
      key: "durationMs",
      title: isCn ? "耗时" : "Duration",
      render: (item: UsageRecord) => `${item.durationMs}ms`,
    },
    {
      key: "success",
      title: isCn ? "状态" : "Status",
      render: (item: UsageRecord) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            item.success === 1
              ? "bg-green-500/10 text-green-500"
              : "bg-red-500/10 text-red-500"
          }`}
        >
          {item.success === 1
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
      key: "createdAt",
      title: isCn ? "时间" : "Time",
      render: (item: UsageRecord) => new Date(item.createdAt).toLocaleString(),
    },
  ];
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn ? "搜索提供商、模型" : "Search provider, model",
      placeholderEn: "Search provider, model",
      type: "text" as const,
      width: "w-40",
    },
    {
      key: "kind",
      placeholder: isCn ? "类型" : "Kind",
      placeholderEn: "Kind",
      type: "select" as const,
      options: [
        { value: "chat", label: isCn ? "对话" : "Chat", labelEn: "Chat" },
        { value: "image", label: isCn ? "图片" : "Image", labelEn: "Image" },
        { value: "video", label: isCn ? "视频" : "Video", labelEn: "Video" },
        { value: "audio", label: isCn ? "音频" : "Audio", labelEn: "Audio" },
      ],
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
        data={filteredUsages}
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
      />
    </div>
  );
}
