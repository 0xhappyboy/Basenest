"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Edit } from "lucide-react";
interface IntegralRecord {
  id: number;
  userId: number;
  tenantId: number;
  integral: number;
  totalRecharge: number;
  totalConsume: number;
  firstRechargeTime?: string;
  lastRechargeTime?: string;
  status: number;
}
export default function ServiceIntegralPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [integrals, setIntegrals] = useState<IntegralRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const fetchIntegrals = async () => {
      try {
        setLoading(true);
        const result = await get<IntegralRecord[]>(
          API_PATHS.userLlmIntegral.list,
        );
        if (result) {
          setIntegrals(result);
          setTotal(result.length);
        }
      } catch (error) {
        console.error("Failed to load integrals:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchIntegrals();
  }, [page, pageSize]);
  const columns = [
    { key: "id", title: "ID" },
    { key: "userId", title: isCn ? "用户ID" : "User ID" },
    { key: "tenantId", title: isCn ? "租户ID" : "Tenant ID" },
    {
      key: "integral",
      title: isCn ? "当前积分" : "Current Integral",
      render: (item: IntegralRecord) => (
        <span className="font-medium text-foreground">
          {item.integral.toLocaleString()}
        </span>
      ),
    },
    {
      key: "totalRecharge",
      title: isCn ? "累计充值" : "Total Recharge",
      render: (item: IntegralRecord) => item.totalRecharge.toLocaleString(),
    },
    {
      key: "totalConsume",
      title: isCn ? "累计消费" : "Total Consume",
      render: (item: IntegralRecord) => item.totalConsume.toLocaleString(),
    },
    {
      key: "firstRechargeTime",
      title: isCn ? "首次充值" : "First Recharge",
      render: (item: IntegralRecord) =>
        item.firstRechargeTime
          ? new Date(item.firstRechargeTime).toLocaleString()
          : "-",
    },
    {
      key: "lastRechargeTime",
      title: isCn ? "最后充值" : "Last Recharge",
      render: (item: IntegralRecord) =>
        item.lastRechargeTime
          ? new Date(item.lastRechargeTime).toLocaleString()
          : "-",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: IntegralRecord) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            item.status === 1
              ? "bg-green-500/10 text-green-500"
              : "bg-red-500/10 text-red-500"
          }`}
        >
          {item.status === 1
            ? isCn
              ? "正常"
              : "Normal"
            : isCn
              ? "禁用"
              : "Disabled"}
        </span>
      ),
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: IntegralRecord) => (
        <div className="flex items-center gap-2">
          <button
            className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
            title={isCn ? "调整积分" : "Adjust Integral"}
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">
          {isCn ? "积分管理" : "Integral Management"}
        </h1>
      </div>
      <DataTable
        columns={columns}
        data={integrals}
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
