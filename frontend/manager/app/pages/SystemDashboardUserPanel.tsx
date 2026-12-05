"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, withQuery } from "../api/client";
import { API_PATHS } from "../api/paths";
import EChart from "../components/EChart";
import { DateRangePicker } from "../components/FormComponents";
import { Users, UserCheck, Crown, DollarSign, RefreshCw } from "lucide-react";
interface UserValueData {
  totalUsers: number;
  activeUsers: number;
  memberUsers: number;
  payingUsers: number;
  userValueDistribution: { rangeLabel: string; userCount: number }[];
  topUsers: {
    userId: number;
    username: string;
    nickname: string;
    totalAmount: number;
    rechargeCount: number;
    currentIntegral: number;
    totalConsume: number;
  }[];
  userActivity: { date: string; activeUsers: number; calls: number }[];
  retention: {
    totalUsers: number;
    d1: number;
    d7: number;
    d30: number;
    activeMembers: number;
    usersWithIntegral: number;
  };
}
export default function SystemDashboardUserPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [data, setData] = useState<UserValueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const load = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const url = withQuery(API_PATHS.systemDashboard.user, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      const result = await get<UserValueData>(url);
      if (result) setData(result);
    } catch (err) {
      console.error("Failed to load user value data:", err);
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
  const d1Rate =
    data.retention.totalUsers > 0
      ? ((data.retention.d1 / data.retention.totalUsers) * 100).toFixed(1)
      : "0";
  const d7Rate =
    data.retention.totalUsers > 0
      ? ((data.retention.d7 / data.retention.totalUsers) * 100).toFixed(1)
      : "0";
  const d30Rate =
    data.retention.totalUsers > 0
      ? ((data.retention.d30 / data.retention.totalUsers) * 100).toFixed(1)
      : "0";
  const summaryCards = [
    {
      title: isCn ? "总用户" : "Total Users",
      value: data.totalUsers.toLocaleString(),
      icon: <Users className="w-4 h-4" />,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: isCn ? "活跃用户" : "Active",
      value: data.activeUsers.toLocaleString(),
      icon: <UserCheck className="w-4 h-4" />,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: isCn ? "会员用户" : "Members",
      value: data.memberUsers.toLocaleString(),
      icon: <Crown className="w-4 h-4" />,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
    },
    {
      title: isCn ? "付费用户" : "Paying",
      value: data.payingUsers.toLocaleString(),
      icon: <DollarSign className="w-4 h-4" />,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
  ];
  const retentionCards = [
    {
      label: isCn ? "次日留存" : "D1",
      value: `${d1Rate}%`,
      count: data.retention.d1,
    },
    {
      label: isCn ? "7日留存" : "D7",
      value: `${d7Rate}%`,
      count: data.retention.d7,
    },
    {
      label: isCn ? "30日留存" : "D30",
      value: `${d30Rate}%`,
      count: data.retention.d30,
    },
    {
      label: isCn ? "持有积分" : "Integral",
      value: data.retention.usersWithIntegral.toLocaleString(),
      count: data.retention.usersWithIntegral,
    },
  ];
  const valueDistOption = {
    tooltip: { trigger: "axis" },
    grid: { left: 45, right: 20, top: 25, bottom: 25 },
    xAxis: {
      type: "category",
      data: data.userValueDistribution.map((d) => d.rangeLabel),
      axisLabel: { fontSize: 10 },
    },
    yAxis: {
      type: "value",
      name: isCn ? "用户" : "Users",
      axisLabel: { fontSize: 10 },
    },
    series: [
      {
        name: isCn ? "用户数" : "Users",
        type: "bar",
        data: data.userValueDistribution.map((d) => d.userCount),
        itemStyle: { color: "#8b5cf6" },
      },
    ],
  };
  const activityOption = {
    tooltip: { trigger: "axis" },
    legend: {
      top: 0,
      itemWidth: 12,
      itemHeight: 8,
      textStyle: { fontSize: 10 },
    },
    grid: { left: 45, right: 45, top: 30, bottom: 25 },
    xAxis: {
      type: "category",
      data: data.userActivity.map((d) => d.date),
      axisLabel: { fontSize: 10 },
    },
    yAxis: [
      {
        type: "value",
        name: isCn ? "活跃" : "Active",
        axisLabel: { fontSize: 10 },
      },
      {
        type: "value",
        name: isCn ? "调用" : "Calls",
        axisLabel: { fontSize: 10 },
      },
    ],
    series: [
      {
        name: isCn ? "活跃用户" : "Active Users",
        type: "bar",
        data: data.userActivity.map((d) => d.activeUsers),
        itemStyle: { color: "#3b82f6" },
      },
      {
        name: isCn ? "调用次数" : "Calls",
        type: "line",
        yAxisIndex: 1,
        smooth: true,
        data: data.userActivity.map((d) => d.calls),
        itemStyle: { color: "#f97316" },
      },
    ],
  };
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-base font-semibold text-foreground">
          {isCn ? "用户价值分析" : "User Value Analysis"}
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
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {retentionCards.map((card, i) => (
          <div
            key={i}
            className="p-2.5 rounded-lg bg-card border border-border text-center"
          >
            <p className="text-[10px] text-muted-foreground">{card.label}</p>
            <p className="text-base font-bold text-foreground mt-0.5">
              {card.value}
            </p>
            <p className="text-[10px] text-muted-foreground">
              {card.count.toLocaleString()} {isCn ? "人" : "users"}
            </p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "用户价值分布" : "Value Distribution"}
          </h3>
          <EChart option={valueDistOption} height={220} />
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "用户活跃趋势" : "Activity Trend"}
          </h3>
          <EChart option={activityOption} height={220} />
        </div>
      </div>
      <div className="p-3 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-medium text-foreground mb-2">
          {isCn ? "高价值用户排行" : "Top Users"}
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="py-1.5 px-2 text-muted-foreground font-medium w-8">
                  #
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium">
                  {isCn ? "用户" : "User"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "总消费" : "Spent"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "充值次数" : "Recharges"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "当前积分" : "Integral"}
                </th>
                <th className="py-1.5 px-2 text-muted-foreground font-medium text-right">
                  {isCn ? "累计消费" : "Consumed"}
                </th>
              </tr>
            </thead>
            <tbody>
              {data.topUsers.map((user, index) => (
                <tr
                  key={user.userId}
                  className="border-b border-border/50 last:border-0"
                >
                  <td className="py-1.5 px-2">
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${index < 3 ? "bg-yellow-500/20 text-yellow-500" : "bg-muted text-muted-foreground"}`}
                    >
                      {index + 1}
                    </span>
                  </td>
                  <td className="py-1.5 px-2">
                    <div className="text-foreground font-medium">
                      {user.nickname || user.username || `ID:${user.userId}`}
                    </div>
                    <div className="text-[10px] text-muted-foreground">
                      {user.username}
                    </div>
                  </td>
                  <td className="py-1.5 px-2 text-right font-medium text-emerald-500">
                    ${user.totalAmount.toFixed(2)}
                  </td>
                  <td className="py-1.5 px-2 text-right text-foreground">
                    {user.rechargeCount}
                  </td>
                  <td className="py-1.5 px-2 text-right text-foreground">
                    {user.currentIntegral.toLocaleString()}
                  </td>
                  <td className="py-1.5 px-2 text-right text-muted-foreground">
                    {user.totalConsume.toLocaleString()}
                  </td>
                </tr>
              ))}
              {data.topUsers.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="py-6 text-center text-muted-foreground"
                  >
                    {isCn ? "暂无数据" : "No data"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
