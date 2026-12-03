"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { API_BASE_URL } from "../api/paths";
import DataTable from "../components/DataTable";
interface CurrencyExchangeRate {
  id: number;
  currencyCode: string;
  currencyName: string;
  currencyNameEn?: string;
  symbol?: string;
  creditPerUnit: string;
  effectiveFrom: string;
  effectiveTo?: string;
  status: number;
}
export default function SystemBillingPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [rates, setRates] = useState<CurrencyExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const fetchRates = async () => {
      try {
        setLoading(true);
        const result = await fetch(
          `${API_BASE_URL}/system/currency-exchange-rate`,
        );
        if (result.ok) {
          const data = await result.json();
          setRates(data);
          setTotal(data.length);
        }
      } catch (error) {
        console.error("Failed to load rates:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRates();
  }, [page, pageSize]);
  const columns = [
    {
      key: "id",
      title: "ID",
    },
    {
      key: "currencyCode",
      title: isCn ? "货币代码" : "Currency Code",
      render: (item: CurrencyExchangeRate) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {item.currencyCode}
        </code>
      ),
    },
    {
      key: "currencyName",
      title: isCn ? "货币名称" : "Currency Name",
      render: (item: CurrencyExchangeRate) => (
        <div className="flex items-center gap-2">
          <span className="text-lg">{item.symbol}</span>
          <span>
            {isCn
              ? item.currencyName
              : item.currencyNameEn || item.currencyName}
          </span>
        </div>
      ),
    },
    {
      key: "creditPerUnit",
      title: isCn ? "积分汇率" : "Credit Rate",
      render: (item: CurrencyExchangeRate) => (
        <span className="font-medium">
          {parseFloat(item.creditPerUnit).toFixed(2)}
        </span>
      ),
    },
    {
      key: "effectiveFrom",
      title: isCn ? "生效时间" : "Effective From",
      render: (item: CurrencyExchangeRate) =>
        new Date(item.effectiveFrom).toLocaleString(),
    },
    {
      key: "effectiveTo",
      title: isCn ? "失效时间" : "Effective To",
      render: (item: CurrencyExchangeRate) =>
        item.effectiveTo
          ? new Date(item.effectiveTo).toLocaleString()
          : isCn
            ? "长期有效"
            : "Active",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: CurrencyExchangeRate) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            item.status === 1
              ? "bg-green-500/10 text-green-500"
              : "bg-red-500/10 text-red-500"
          }`}
        >
          {item.status === 1
            ? isCn
              ? "启用"
              : "Active"
            : isCn
              ? "禁用"
              : "Disabled"}
        </span>
      ),
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">
          {isCn ? "计费管理" : "Billing Management"}
        </h1>
      </div>
      <DataTable
        columns={columns}
        data={rates}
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
