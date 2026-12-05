"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, withQuery } from "../api/client";
import { API_PATHS } from "../api/paths";
import EChart from "../components/EChart";
import { DateRangePicker } from "../components/FormComponents";
import { RefreshCw } from "lucide-react";
interface ReportData {
  dailyTrend: {
    date: string;
    calls: number;
    tokens: number;
    costUsd: number;
    successCalls: number;
    failCalls: number;
  }[];
  modalityTrend: {
    date: string;
    modality: string;
    calls: number;
    tokens: number;
  }[];
  userGrowth: { date: string; newUsers: number }[];
  rechargeTrend: {
    date: string;
    memberAmount: number;
    integralAmount: number;
    totalAmount: number;
  }[];
  summary: {
    totalUsers: number;
    periodUsers: number;
    totalCalls: number;
    totalTokens: number;
    memberRevenue: number;
    integralRevenue: number;
  };
}
const MODALITY_COLORS: Record<string, string> = {
  chat: "#3b82f6",
  image: "#22c55e",
  video: "#a855f7",
  audio: "#f97316",
};
export default function SystemDashboardReportPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const load = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const url = withQuery(API_PATHS.systemDashboard.report, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      const result = await get<ReportData>(url);
      if (result) setData(result);
    } catch (err) {
      console.error("Failed to load report data:", err);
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
  const callTrendOption = {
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
      data: data.dailyTrend.map((d) => d.date),
      axisLabel: { fontSize: 10 },
    },
    yAxis: [
      {
        type: "value",
        name: isCn ? "调用" : "Calls",
        axisLabel: { fontSize: 10 },
      },
      { type: "value", name: "Tokens", axisLabel: { fontSize: 10 } },
    ],
    series: [
      {
        name: isCn ? "调用" : "Calls",
        type: "bar",
        data: data.dailyTrend.map((d) => d.calls),
        itemStyle: { color: "#3b82f6" },
      },
      {
        name: "Tokens",
        type: "line",
        yAxisIndex: 1,
        smooth: true,
        data: data.dailyTrend.map((d) => d.tokens),
        itemStyle: { color: "#a855f7" },
      },
    ],
  };
  const modalityMap = new Map<string, { date: string; calls: number }[]>();
  data.modalityTrend.forEach((d) => {
    if (!modalityMap.has(d.modality)) modalityMap.set(d.modality, []);
    modalityMap.get(d.modality)!.push({ date: d.date, calls: d.calls });
  });
  const modalityOption = {
    tooltip: { trigger: "axis" },
    legend: {
      top: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { fontSize: 10 },
    },
    grid: { left: 45, right: 20, top: 30, bottom: 25 },
    xAxis: {
      type: "category",
      data: data.dailyTrend.map((d) => d.date),
      axisLabel: { fontSize: 10 },
    },
    yAxis: { type: "value", axisLabel: { fontSize: 10 } },
    series: Array.from(modalityMap.entries()).map(([modality, list]) => ({
      name: modality,
      type: "line",
      stack: "total",
      smooth: true,
      areaStyle: {},
      itemStyle: { color: MODALITY_COLORS[modality] || "#6b7280" },
      data: data.dailyTrend.map((d) => {
        const found = list.find((l) => l.date === d.date);
        return found ? found.calls : 0;
      }),
    })),
  };
  const userGrowthOption = {
    tooltip: { trigger: "axis" },
    grid: { left: 45, right: 20, top: 25, bottom: 25 },
    xAxis: {
      type: "category",
      data: data.userGrowth.map((d) => d.date),
      axisLabel: { fontSize: 10 },
    },
    yAxis: { type: "value", axisLabel: { fontSize: 10 } },
    series: [
      {
        name: isCn ? "新增用户" : "New Users",
        type: "bar",
        data: data.userGrowth.map((d) => d.newUsers),
        itemStyle: { color: "#22c55e" },
      },
    ],
  };
  const rechargeOption = {
    tooltip: { trigger: "axis" },
    legend: {
      top: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { fontSize: 10 },
    },
    grid: { left: 50, right: 20, top: 30, bottom: 25 },
    xAxis: {
      type: "category",
      data: data.rechargeTrend.map((d) => d.date),
      axisLabel: { fontSize: 10 },
    },
    yAxis: { type: "value", name: "USD", axisLabel: { fontSize: 10 } },
    series: [
      {
        name: isCn ? "会员充值" : "Member",
        type: "bar",
        stack: "total",
        data: data.rechargeTrend.map((d) => d.memberAmount),
        itemStyle: { color: "#a855f7" },
      },
      {
        name: isCn ? "积分充值" : "Integral",
        type: "bar",
        stack: "total",
        data: data.rechargeTrend.map((d) => d.integralAmount),
        itemStyle: { color: "#3b82f6" },
      },
    ],
  };
  const summaryCards = [
    {
      label: isCn ? "总用户" : "Total Users",
      value: data.summary.totalUsers.toLocaleString(),
    },
    {
      label: isCn ? "周期新增" : "Period New",
      value: data.summary.periodUsers.toLocaleString(),
    },
    {
      label: isCn ? "总调用" : "Total Calls",
      value: data.summary.totalCalls.toLocaleString(),
    },
    {
      label: isCn ? "总用量" : "Total Tokens",
      value: data.summary.totalTokens.toLocaleString(),
    },
    {
      label: isCn ? "会员收入" : "Member Rev",
      value: `$${data.summary.memberRevenue.toFixed(2)}`,
    },
    {
      label: isCn ? "积分收入" : "Integral Rev",
      value: `$${data.summary.integralRevenue.toFixed(2)}`,
    },
  ];
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-base font-semibold text-foreground">
          {isCn ? "经营报表" : "Business Report"}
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
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {summaryCards.map((card, i) => (
          <div
            key={i}
            className="p-2.5 rounded-lg bg-card border border-border text-center"
          >
            <p className="text-[10px] text-muted-foreground">{card.label}</p>
            <p className="text-sm font-bold text-foreground mt-0.5">
              {card.value}
            </p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "调用趋势" : "Call Trend"}
          </h3>
          <EChart option={callTrendOption} height={220} />
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "模态趋势" : "Modality Trend"}
          </h3>
          <EChart option={modalityOption} height={220} />
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "用户增长" : "User Growth"}
          </h3>
          <EChart option={userGrowthOption} height={220} />
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "充值趋势" : "Recharge Trend"}
          </h3>
          <EChart option={rechargeOption} height={220} />
        </div>
      </div>
    </div>
  );
}
