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
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchUsages = async () => {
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
    fetchUsages();
  }, [page, pageSize]);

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
        <span className={`px-2 py-1 rounded-full text-xs ${getKindBadge(item.kind)}`}>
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
          {item.success === 1 ? (isCn ? "成功" : "Success") : (isCn ? "失败" : "Failed")}
        </span>
      ),
    },
    {
      key: "createdAt",
      title: isCn ? "时间" : "Time",
      render: (item: UsageRecord) => new Date(item.createdAt).toLocaleString(),
    },
  ];

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">
          {isCn ? "用量统计" : "Usage Statistics"}
        </h1>
      </div>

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
      />
    </div>
  );
}