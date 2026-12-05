"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, withQuery } from "../api/client";
import { API_PATHS } from "../api/paths";
import EChart from "../components/EChart";
import { DateRangePicker } from "../components/FormComponents";
import { DollarSign, TrendingUp, CreditCard, RefreshCw } from "lucide-react";
interface RevenueData {
  totalRevenue: number;
  memberRevenue: number;
  integralRevenue: number;
  dailyRevenue: {
    date: string;
    memberAmount: number;
    integralAmount: number;
    totalAmount: number;
  }[];
  currencyDistribution: { currency: string; amount: number; count: number }[];
  memberTypeDistribution: {
    memberTypeId: number;
    memberTypeName: string;
    memberTypeNameEn: string;
    count: number;
    amount: number;
  }[];
  topPayingUsers: {
    userId: number;
    username: string;
    nickname: string;
    totalAmount: number;
  }[];
}
export default function SystemDashboardRevenuePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [data, setData] = useState<RevenueData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const load = async (showSpinner = false) => {
    if (showSpinner) setRefreshing(true);
    try {
      const url = withQuery(API_PATHS.systemDashboard.revenue, {
        startDate: startDate || undefined,
        endDate: endDate || undefined,
      });
      const result = await get<RevenueData>(url);
      if (result) setData(result);
    } catch (err) {
      console.error("Failed to load revenue data:", err);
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
  const revenueTrendOption = {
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
      data: data.dailyRevenue.map((d) => d.date),
      axisLabel: { fontSize: 10 },
    },
    yAxis: { type: "value", name: "USD", axisLabel: { fontSize: 10 } },
    series: [
      {
        name: isCn ? "会员充值" : "Member",
        type: "bar",
        stack: "total",
        data: data.dailyRevenue.map((d) => d.memberAmount),
        itemStyle: { color: "#a855f7" },
      },
      {
        name: isCn ? "积分充值" : "Integral",
        type: "bar",
        stack: "total",
        data: data.dailyRevenue.map((d) => d.integralAmount),
        itemStyle: { color: "#3b82f6" },
      },
    ],
  };
  const currencyOption = {
    tooltip: { trigger: "item", formatter: "{b}: ${c} ({d}%)" },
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
        data: data.currencyDistribution.map((d) => ({
          name: d.currency,
          value: d.amount,
        })),
      },
    ],
  };
  const memberTypeOption = {
    tooltip: { trigger: "item", formatter: "{b}: ${c} ({d}%)" },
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
        data: data.memberTypeDistribution.map((d) => ({
          name: isCn
            ? d.memberTypeName
            : d.memberTypeNameEn || d.memberTypeName,
          value: d.amount,
        })),
      },
    ],
  };
  const summaryCards = [
    {
      title: isCn ? "总收入" : "Total Revenue",
      value: `$${data.totalRevenue.toFixed(2)}`,
      icon: <DollarSign className="w-4 h-4" />,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      title: isCn ? "会员收入" : "Member Revenue",
      value: `$${data.memberRevenue.toFixed(2)}`,
      icon: <CreditCard className="w-4 h-4" />,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      title: isCn ? "积分收入" : "Integral Revenue",
      value: `$${data.integralRevenue.toFixed(2)}`,
      icon: <TrendingUp className="w-4 h-4" />,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
  ];
  return (
    <div className="p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <h1 className="text-base font-semibold text-foreground">
          {isCn ? "收入分析" : "Revenue Analysis"}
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
      <div className="grid grid-cols-3 gap-2">
        {summaryCards.map((card, i) => (
          <div key={i} className="p-3 rounded-lg bg-card border border-border">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] text-muted-foreground">
                  {card.title}
                </p>
                <p className="text-lg font-bold text-foreground mt-0.5">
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
      <div className="p-3 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-medium text-foreground mb-2">
          {isCn ? "收入趋势" : "Revenue Trend"}
        </h3>
        <EChart option={revenueTrendOption} height={240} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "法币分布" : "Currency Distribution"}
          </h3>
          <EChart option={currencyOption} height={220} />
        </div>
        <div className="p-3 rounded-lg bg-card border border-border">
          <h3 className="text-xs font-medium text-foreground mb-2">
            {isCn ? "会员类型收入" : "Member Type Revenue"}
          </h3>
          <EChart option={memberTypeOption} height={220} />
        </div>
      </div>
      <div className="p-3 rounded-lg bg-card border border-border">
        <h3 className="text-xs font-medium text-foreground mb-2">
          {isCn ? "付费用户排行" : "Top Paying Users"}
        </h3>
        <div className="space-y-1">
          {data.topPayingUsers.map((user, index) => (
            <div
              key={user.userId}
              className="flex items-center gap-2 py-1.5 border-b border-border/50 last:border-0"
            >
              <span
                className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${index < 3 ? "bg-yellow-500/20 text-yellow-500" : "bg-muted text-muted-foreground"}`}
              >
                {index + 1}
              </span>
              <div className="flex-1 min-w-0">
                <div className="text-xs font-medium text-foreground truncate">
                  {user.nickname || user.username || `ID:${user.userId}`}
                </div>
                <div className="text-[10px] text-muted-foreground">
                  {user.username}
                </div>
              </div>
              <span className="text-xs font-bold text-emerald-500">
                ${user.totalAmount.toFixed(2)}
              </span>
            </div>
          ))}
          {data.topPayingUsers.length === 0 && (
            <p className="text-xs text-muted-foreground text-center py-3">
              {isCn ? "暂无数据" : "No data"}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
