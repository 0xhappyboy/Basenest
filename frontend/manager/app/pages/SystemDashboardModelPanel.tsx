"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, withQuery } from "../api/client";
import { API_PATHS } from "../api/paths";
import EChart from "../components/EChart";
import { DateRangePicker } from "../components/FormComponents";
import { Cpu, Zap, CheckCircle, RefreshCw } from "lucide-react";
interface ModelEfficiencyData {
  modelStats: {
    modelId: number;
    modelName: string;
    modelNameEn: string;
    modality: string;
    vendorNameCn: string;
    vendorNameEn: string;
    calls: number;
    usageValue: number;
    costUsd: number;
    creditCost: number;
    successRate: number;
  }[];
  modalityStats: {
    modality: string;
    calls: number;
    usageValue: number;
    costUsd: number;
    successRate: number;
  }[];
  vendorStats: {
    vendorId: number;
    vendorNameCn: string;
    vendorNameEn: string;
    calls: number;
    usageValue: number;
    costUsd: number;
    successRate: number;
  }[];
  successRateTrend: { date: string; successRate: number; calls: number }[];
  topModels: {
    modelId: number;
    modelName: string;
    modelNameEn: string;
    modality: string;
    calls: number;
    usageValue: number;
    costUsd: number;
  }[];
}
const MODALITY_COLORS: Record<string, string> = {
  chat: "#3b82f6",
  image: "#22c55e",
  video: "#a855f7",
  audio: "#f97316",
};
export default function SystemDashboardModelPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [data, setData] = useState<ModelEfficiencyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const load = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const url = withQuery(API_PATHS.systemDashboard.model, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      const result = await get<ModelEfficiencyData>(url);
      if (result) setData(result);
    } catch (err) {
      console.error("Failed to load model efficiency data:", err);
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
  const totalCalls = data.modelStats.reduce((s, m) => s + m.calls, 0);
  const totalCost = data.modelStats.reduce((s, m) => s + m.costUsd, 0);
  const avgSuccessRate =
    data.modelStats.length > 0
      ? data.modelStats.reduce((s, m) => s + m.successRate, 0) /
        data.modelStats.length
      : 0;
  const summaryCards = [
    {
      title: isCn ? "总调用" : "Total Calls",
      value: totalCalls.toLocaleString(),
      icon: <Zap className="w-4 h-4" />,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
    },
    {
      title: isCn ? "总成本" : "Total Cost",
      value: `$${totalCost.toFixed(4)}`,
      icon: <Cpu className="w-4 h-4" />,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: isCn ? "平均成功率" : "Avg Success",
      value: `${avgSuccessRate.toFixed(1)}%`,
      icon: <CheckCircle className="w-4 h-4" />,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: isCn ? "模型数" : "Models",
      value: String(data.modelStats.length),
      icon: <Cpu className="w-4 h-4" />,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
  ];
  const modalityOption = {
    tooltip: { trigger: "axis" },
    legend: {
      top: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { fontSize: 10 },
    },
    grid: { left: 50, right: 50, top: 30, bottom: 25 },
    xAxis: {
      type: "category",
      data: data.modalityStats.map((m) => m.modality),
      axisLabel: { fontSize: 10 },
    },
    yAxis: [
      {
        type: "value",
        name: isCn ? "调用" : "Calls",
        axisLabel: { fontSize: 10 },
      },
      { type: "value", name: "%", axisLabel: { fontSize: 10 } },
    ],
    series: [
      {
        name: isCn ? "调用" : "Calls",
        type: "bar",
        data: data.modalityStats.map((m) => m.calls),
        itemStyle: {
          color: (params: { name: string }) =>
            MODALITY_COLORS[params.name] || "#6b7280",
        },
      },
      {
        name: isCn ? "成功率" : "Success",
        type: "line",
        yAxisIndex: 1,
        data: data.modalityStats.map((m) => m.successRate),
        itemStyle: { color: "#22c55e" },
      },
    ],
  };
  const successRateOption = {
    tooltip: { trigger: "axis" },
    grid: { left: 45, right: 20, top: 25, bottom: 25 },
    xAxis: {
      type: "category",
      data: data.successRateTrend.map((d) => d.date),
      axisLabel: { fontSize: 10 },
    },
    yAxis: {
      type: "value",
      name: "%",
      min: 0,
      max: 100,
      axisLabel: { fontSize: 10 },
    },
    series: [
      {
        name: isCn ? "成功率" : "Success Rate",
        type: "line",
        smooth: true,
        areaStyle: {},
        data: data.successRateTrend.map((d) => d.successRate),
        itemStyle: { color: "#22c55e" },
      },
    ],
  };
  const vendorOption = {
    tooltip: { trigger: "axis" },
    grid: { left: 50, right: 20, top: 25, bottom: 50 },
    xAxis: {
      type: "category",
      data: data.vendorStats.map((v) =>
        isCn ? v.vendorNameCn : v.vendorNameEn,
      ),
      axisLabel: { rotate: 30, fontSize: 10 },
    },
    yAxis: {
      type: "value",
      name: isCn ? "调用" : "Calls",
      axisLabel: { fontSize: 10 },
    },
    series: [
      {
        name: isCn ? "调用" : "Calls",
        type: "bar",
        data: data.vendorStats.map((v) => v.calls),
        itemStyle: { color: "#3b82f6" },
      },
    ],
  };
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-base font-semibold text-foreground">
          {isCn ? "模型效能分析" : "Model Efficiency"}
        </h1>
        <div className="flex items-center gap-2">
          <DateRangePicker
            startValue={startDate}
            endValue={endDate}
            onStartChange={setStartDate}
            onEndChange={setEndDate}
            width="w-56"
          />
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
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {summaryCards.map((card, i) => (
          <div
            key={i}
            className="p-2.5 rounded-lg bg-card border border-border"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] text-muted-foreground">
                  {card.title}
                </p>
                <p className="text-base font-bold text-foreground mt-0.5">
                  {card.value}
                </p>
              </div>
              <span className={`p-1.5 rounded-lg ${card.bg} ${card.color}`}>
                {card.icon}
              </span>
            </div>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "模态效能" : "Modality Efficiency"}
          </h3>
          <EChart option={modalityOption} height={220} />
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "成功率趋势" : "Success Rate Trend"}
          </h3>
          <EChart option={successRateOption} height={220} />
        </div>
      </div>
      <div className="p-3 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-medium text-foreground mb-2">
          {isCn ? "供应商调用" : "Vendor Calls"}
        </h3>
        <EChart option={vendorOption} height={240} />
      </div>
      <div className="p-3 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-medium text-foreground mb-2">
          {isCn ? "模型效能明细" : "Model Details"}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-1.5 px-2 text-muted-foreground font-medium">
                  {isCn ? "模型" : "Model"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium">
                  {isCn ? "供应商" : "Vendor"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "调用" : "Calls"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "用量" : "Usage"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "成本" : "Cost"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "成功率" : "Success"}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.modelStats.map((m) => (
                <tr
                  key={m.modelId}
                  className="border-b border-border/50 last:border-0"
                >
                  <td className="py-1.5 px-2">
                    <div className="text-foreground font-medium">
                      {isCn ? m.modelName : m.modelNameEn || m.modelName}
                    </div>
                    <span
                      className="px-1 py-0.5 rounded text-[9px]"
                      style={{
                        backgroundColor: `${MODALITY_COLORS[m.modality] || "#6b7280"}20`,
                        color: MODALITY_COLORS[m.modality] || "#6b7280",
                      }}
                    >
                      {m.modality}
                    </span>
                  </td>
                  <td className="py-1.5 px-2 text-muted-foreground">
                    {isCn ? m.vendorNameCn : m.vendorNameEn}
                  </td>
                  <td className="py-1.5 px-2 text-right text-foreground">
                    {m.calls.toLocaleString()}
                  </td>
                  <td className="py-1.5 px-2 text-right text-foreground">
                    {m.usageValue.toLocaleString()}
                  </td>
                  <td className="py-1.5 px-2 text-right text-foreground">
                    ${m.costUsd.toFixed(4)}
                  </td>
                  <td className="py-1.5 px-2 text-right">
                    <span
                      className={`font-medium ${m.successRate >= 90 ? "text-green-500" : m.successRate >= 70 ? "text-yellow-500" : "text-red-500"}`}
                    >
                      {m.successRate.toFixed(1)}%
                    </span>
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
