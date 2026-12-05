"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, withQuery } from "../api/client";
import { API_PATHS } from "../api/paths";
import EChart from "../components/EChart";
import { DateRangePicker } from "../components/FormComponents";
import { DollarSign, TrendingDown, BarChart3, RefreshCw } from "lucide-react";
interface CostData {
  totalCost: number;
  dailyCost: { date: string; costUsd: number; calls: number }[];
  vendorCost: {
    vendorId: number;
    vendorNameCn: string;
    vendorNameEn: string;
    calls: number;
    costUsd: number;
  }[];
  modalityCost: { modality: string; calls: number; costUsd: number }[];
  modelCost: {
    modelId: number;
    modelName: string;
    modelNameEn: string;
    modality: string;
    calls: number;
    costUsd: number;
  }[];
  costTrend: {
    date: string;
    vendorNameCn: string;
    vendorNameEn: string;
    costUsd: number;
  }[];
}
const MODALITY_COLORS: Record<string, string> = {
  chat: "#3b82f6",
  image: "#22c55e",
  video: "#a855f7",
  audio: "#f97316",
};
export default function SystemDashboardCostPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [data, setData] = useState<CostData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const load = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const url = withQuery(API_PATHS.systemDashboard.cost, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      const result = await get<CostData>(url);
      if (result) setData(result);
    } catch (err) {
      console.error("Failed to load cost data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
      </div>
    );
  }
  if (!data) return null;
  const dailyCostOption = {
    tooltip: { trigger: "axis" },
    grid: { left: 50, right: 20, top: 25, bottom: 25 },
    xAxis: {
      type: "category",
      data: data.dailyCost.map((d) => d.date),
      axisLabel: { fontSize: 10 },
    },
    yAxis: { type: "value", name: "USD", axisLabel: { fontSize: 10 } },
    series: [
      {
        name: isCn ? "成本" : "Cost",
        type: "line",
        smooth: true,
        areaStyle: {},
        data: data.dailyCost.map((d) => d.costUsd),
        itemStyle: { color: "#ef4444" },
      },
    ],
  };
  const vendorCostOption = {
    tooltip: { trigger: "item", formatter: "{b}: ${c} ({d}%)" },
    legend: {
      orient: "vertical",
      right: 0,
      top: "middle",
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { fontSize: 10 },
    },
    series: [
      {
        type: "pie",
        radius: ["35%", "65%"],
        center: ["35%", "50%"],
        label: { fontSize: 10 },
        data: data.vendorCost.map((v) => ({
          name: isCn ? v.vendorNameCn : v.vendorNameEn,
          value: v.costUsd,
        })),
      },
    ],
  };
  const modalityCostOption = {
    tooltip: { trigger: "item", formatter: "{b}: ${c} ({d}%)" },
    legend: {
      orient: "vertical",
      right: 0,
      top: "middle",
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { fontSize: 10 },
    },
    series: [
      {
        type: "pie",
        radius: ["35%", "65%"],
        center: ["35%", "50%"],
        label: { fontSize: 10 },
        data: data.modalityCost.map((m) => ({
          name: m.modality,
          value: m.costUsd,
          itemStyle: { color: MODALITY_COLORS[m.modality] || "#6b7280" },
        })),
      },
    ],
  };
  const vendorTrendMap = new Map<string, { date: string; costUsd: number }[]>();
  data.costTrend.forEach((d) => {
    const key = isCn ? d.vendorNameCn : d.vendorNameEn;
    if (!vendorTrendMap.has(key)) vendorTrendMap.set(key, []);
    vendorTrendMap.get(key)!.push({ date: d.date, costUsd: d.costUsd });
  });
  const dates = Array.from(new Set(data.costTrend.map((d) => d.date))).sort();
  const vendorTrendOption = {
    tooltip: { trigger: "axis" },
    legend: {
      bottom: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { fontSize: 10 },
    },
    grid: { left: 50, right: 20, top: 25, bottom: 60 },
    xAxis: { type: "category", data: dates, axisLabel: { fontSize: 10 } },
    yAxis: { type: "value", name: "USD", axisLabel: { fontSize: 10 } },
    series: Array.from(vendorTrendMap.entries()).map(([name, list]) => ({
      name,
      type: "line",
      stack: "total",
      smooth: true,
      areaStyle: {},
      data: dates.map((date) => {
        const found = list.find((l) => l.date === date);
        return found ? found.costUsd : 0;
      }),
    })),
  };
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold text-foreground">
            {isCn ? "成本监控" : "Cost Monitor"}
          </h1>
          <DateRangePicker
            startValue={startDate}
            endValue={endDate}
            onStartChange={setStartDate}
            onEndChange={setEndDate}
            width="w-56"
          />
        </div>
        <button
          onClick={() => load(true)}
          disabled={refreshing}
          className="flex items-center gap-1 px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md hover:bg-muted transition-colors disabled:opacity-50"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`}
          />
          {isCn ? "刷新" : "Refresh"}
        </button>
      </div>
      <div className="grid grid-cols-3 gap-2">
        <div className="p-3 rounded-lg bg-card border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground">
                {isCn ? "总成本" : "Total Cost"}
              </p>
              <p className="text-lg font-bold text-foreground mt-0.5">
                ${data.totalCost.toFixed(6)}
              </p>
            </div>
            <span className="p-1.5 rounded-lg bg-red-500/10 text-red-500">
              <DollarSign className="w-4 h-4" />
            </span>
          </div>
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground">
                {isCn ? "供应商数" : "Vendors"}
              </p>
              <p className="text-lg font-bold text-foreground mt-0.5">
                {data.vendorCost.length}
              </p>
            </div>
            <span className="p-1.5 rounded-lg bg-orange-500/10 text-orange-500">
              <BarChart3 className="w-4 h-4" />
            </span>
          </div>
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] text-muted-foreground">
                {isCn ? "模型数" : "Models"}
              </p>
              <p className="text-lg font-bold text-foreground mt-0.5">
                {data.modelCost.length}
              </p>
            </div>
            <span className="p-1.5 rounded-lg bg-yellow-500/10 text-yellow-500">
              <TrendingDown className="w-4 h-4" />
            </span>
          </div>
        </div>
      </div>
      <div className="p-3 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-medium text-foreground mb-2">
          {isCn ? "每日成本" : "Daily Cost"}
        </h3>
        <EChart option={dailyCostOption} height={220} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "供应商成本" : "Cost by Vendor"}
          </h3>
          <EChart option={vendorCostOption} height={220} />
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "模态成本" : "Cost by Modality"}
          </h3>
          <EChart option={modalityCostOption} height={220} />
        </div>
      </div>
      <div className="p-3 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-medium text-foreground mb-2">
          {isCn ? "供应商成本趋势" : "Vendor Cost Trend"}
        </h3>
        <EChart option={vendorTrendOption} height={240} />
      </div>
      <div className="p-3 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-medium text-foreground mb-2">
          {isCn ? "模型成本排行" : "Model Cost Ranking"}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-1.5 px-2 text-muted-foreground font-medium">
                  {isCn ? "模型" : "Model"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium">
                  {isCn ? "类型" : "Modality"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "调用" : "Calls"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "成本" : "Cost"}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.modelCost.map((m) => (
                <tr
                  key={m.modelId}
                  className="border-b border-border/50 last:border-0"
                >
                  <td className="py-1.5 px-2 text-foreground">
                    {isCn ? m.modelName : m.modelNameEn || m.modelName}
                  </td>
                  <td className="py-1.5 px-2">
                    <span
                      className="px-1.5 py-0.5 rounded text-[10px]"
                      style={{
                        backgroundColor: `${MODALITY_COLORS[m.modality] || "#6b7280"}20`,
                        color: MODALITY_COLORS[m.modality] || "#6b7280",
                      }}
                    >
                      {m.modality}
                    </span>
                  </td>
                  <td className="py-1.5 px-2 text-right text-foreground">
                    {m.calls.toLocaleString()}
                  </td>
                  <td className="py-1.5 px-2 text-right font-medium text-red-500">
                    ${m.costUsd.toFixed(6)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
