"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import EChart from "../components/EChart";
import {
  Users,
  Activity,
  Cpu,
  Zap,
  Crown,
  DollarSign,
  Globe,
  UserPlus,
  RefreshCw,
} from "lucide-react";
interface MonitorData {
  totalUsers: number;
  activeUsers: number;
  todayNewUsers: number;
  totalApps: number;
  totalModels: number;
  totalVendors: number;
  todayCalls: number;
  todayTokens: number;
  onlineUsers: number;
  activeMembers: number;
  totalIntegral: number;
  realtimeCalls: { hour: string; calls: number; tokens: number }[];
  modalityDistribution: { modality: string; calls: number; tokens: number }[];
  topApps: {
    appId: number;
    appName: string;
    appNameEn: string;
    calls: number;
    tokens: number;
  }[];
  recentCalls: {
    id: number;
    userId: number;
    username: string;
    nickname: string;
    appName: string;
    appNameEn: string;
    modelName: string;
    modelNameEn: string;
    vendorNameCn: string;
    vendorNameEn: string;
    modality: string;
    usageValue: number;
    totalCostUsd: number;
    creditCost: number;
    success: number;
    callTime: string;
  }[];
}
const MODALITY_COLORS: Record<string, string> = {
  chat: "#3b82f6",
  image: "#22c55e",
  video: "#a855f7",
  audio: "#f97316",
};
export default function SystemDashboardMonitorPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [data, setData] = useState<MonitorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const load = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const result = await get<MonitorData>(API_PATHS.systemDashboard.monitor);
      if (result) setData(result);
    } catch (err) {
      console.error("Failed to load monitor data:", err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
    const timer = setInterval(() => load(), 30000);
    return () => clearInterval(timer);
  }, []);
  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
      </div>
    );
  }
  if (!data) return null;
  const statCards = [
    {
      title: isCn ? "总用户" : "Total Users",
      value: data.totalUsers,
      icon: <Users className="w-4 h-4" />,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: isCn ? "在线" : "Online",
      value: data.onlineUsers,
      icon: <Globe className="w-4 h-4" />,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: isCn ? "今日新增" : "New Today",
      value: data.todayNewUsers,
      icon: <UserPlus className="w-4 h-4" />,
      color: "text-cyan-500",
      bg: "bg-cyan-500/10",
    },
    {
      title: isCn ? "今日调用" : "Calls Today",
      value: data.todayCalls,
      icon: <Zap className="w-4 h-4" />,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
    },
    {
      title: isCn ? "今日用量" : "Tokens Today",
      value: data.todayTokens,
      icon: <Activity className="w-4 h-4" />,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      title: isCn ? "活跃会员" : "Members",
      value: data.activeMembers,
      icon: <Crown className="w-4 h-4" />,
      color: "text-orange-500",
      bg: "bg-orange-500/10",
    },
    {
      title: isCn ? "总积分" : "Integral",
      value: data.totalIntegral,
      icon: <DollarSign className="w-4 h-4" />,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      title: isCn ? "AI 模型" : "AI Models",
      value: data.totalModels,
      icon: <Cpu className="w-4 h-4" />,
      color: "text-pink-500",
      bg: "bg-pink-500/10",
    },
  ];
  const callTrendOption = {
    tooltip: { trigger: "axis" },
    grid: { left: 45, right: 45, top: 30, bottom: 25 },
    xAxis: {
      type: "category",
      data: data.realtimeCalls.map((d) => d.hour),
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
        data: data.realtimeCalls.map((d) => d.calls),
        itemStyle: { color: "#3b82f6" },
      },
      {
        name: "Tokens",
        type: "line",
        yAxisIndex: 1,
        smooth: true,
        data: data.realtimeCalls.map((d) => d.tokens),
        itemStyle: { color: "#a855f7" },
      },
    ],
  };
  const modalityOption = {
    tooltip: { trigger: "item" },
    legend: {
      bottom: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { fontSize: 10 },
    },
    series: [
      {
        type: "pie",
        radius: ["35%", "65%"],
        label: { fontSize: 10 },
        data: data.modalityDistribution.map((d) => ({
          name: d.modality,
          value: d.calls,
          itemStyle: { color: MODALITY_COLORS[d.modality] || "#6b7280" },
        })),
      },
    ],
  };
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-base font-semibold text-foreground">
          {isCn ? "实时监控大盘" : "Real-time Monitor"}
        </h1>
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 text-[10px] text-green-500">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            {isCn ? "实时" : "Live"}
          </span>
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
      <div className="grid grid-cols-4 md:grid-cols-8 gap-2">
        {statCards.map((card, i) => (
          <div
            key={i}
            className="p-2.5 rounded-lg bg-card border border-border"
          >
            <div className="flex items-center justify-between">
              <p className="text-[10px] text-muted-foreground truncate">
                {card.title}
              </p>
              <span className={`${card.color} ${card.bg} p-1 rounded`}>
                {card.icon}
              </span>
            </div>
            <p className="text-lg font-bold text-foreground mt-0.5">
              {card.value.toLocaleString()}
            </p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "24小时调用趋势" : "24h Call Trend"}
          </h3>
          <EChart option={callTrendOption} height={220} />
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "模态分布" : "Modality Distribution"}
          </h3>
          <EChart option={modalityOption} height={220} />
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "应用调用排行" : "Top Apps"}
          </h3>
          <div className="space-y-1">
            {data.topApps.map((app) => (
              <div
                key={app.appId}
                className="flex items-center justify-between py-1.5 border-b border-border/50 last:border-0"
              >
                <div className="min-w-0">
                  <div className="text-xs font-medium text-foreground truncate">
                    {isCn ? app.appName : app.appNameEn || app.appName}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {app.tokens.toLocaleString()} tokens
                  </div>
                </div>
                <span className="text-xs font-bold text-foreground">
                  {app.calls.toLocaleString()}
                </span>
              </div>
            ))}
            {data.topApps.length === 0 && (
              <p className="text-xs text-muted-foreground text-center py-3">
                {isCn ? "暂无数据" : "No data"}
              </p>
            )}
          </div>
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "最近调用" : "Recent Calls"}
          </h3>
          <div className="space-y-1 max-h-56 overflow-y-auto">
            {data.recentCalls.map((call) => (
              <div
                key={call.id}
                className="flex items-center gap-2 py-1.5 border-b border-border/50 last:border-0"
              >
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{
                    backgroundColor:
                      MODALITY_COLORS[call.modality] || "#6b7280",
                  }}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-foreground truncate">
                    {isCn ? call.modelName : call.modelNameEn || call.modelName}
                  </div>
                  <div className="text-[10px] text-muted-foreground truncate">
                    {call.username || "-"} ·{" "}
                    {isCn ? call.appName : call.appNameEn || call.appName}
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div
                    className={`text-[10px] font-medium ${call.success === 1 ? "text-green-500" : "text-red-500"}`}
                  >
                    {call.success === 1
                      ? isCn
                        ? "成功"
                        : "OK"
                      : isCn
                        ? "失败"
                        : "Fail"}
                  </div>
                  <div className="text-[10px] text-muted-foreground">
                    {new Date(call.callTime).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
