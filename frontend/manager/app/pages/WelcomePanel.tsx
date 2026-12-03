"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import {
  Users,
  UserCheck,
  Shield,
  Key,
  Menu as MenuIcon,
  Cpu,
  DollarSign,
  TrendingUp,
  Activity,
  Clock,
  Globe,
  Database,
  Server,
  Zap,
  Award,
  BarChart3,
  PieChart,
  Layers,
} from "lucide-react";
interface StatsCard {
  title: string;
  titleEn: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
  bgColor: string;
  trend?: number;
}
interface SystemStats {
  totalUsers: number;
  activeUsers: number;
  totalRoles: number;
  totalPermissions: number;
  totalMenus: number;
  totalModels: number;
  totalVendors: number;
  totalCurrencies: number;
}
interface SystemUser {
  id: number;
  status: number;
}
interface SystemRole {
  id: number;
}
interface SystemPermission {
  id: number;
}
interface SystemMenu {
  id: number;
}
interface AiModel {
  id: number;
}
interface AiVendor {
  id: number;
}
interface CurrencyExchangeRate {
  id: number;
}
export default function WelcomePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [stats, setStats] = useState<SystemStats>({
    totalUsers: 0,
    activeUsers: 0,
    totalRoles: 0,
    totalPermissions: 0,
    totalMenus: 0,
    totalModels: 0,
    totalVendors: 0,
    totalCurrencies: 0,
  });
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        // Fetch users
        const users = await get<SystemUser[]>(API_PATHS.systemUser.list);
        const activeUsers = users?.filter((u) => u.status === 1).length || 0;
        // Fetch roles
        const roles = await get<SystemRole[]>(API_PATHS.systemRole.list);
        // Fetch permissions
        const permissions = await get<SystemPermission[]>(
          API_PATHS.systemPermissionCode.list,
        );
        // Fetch menus
        const menus = await get<SystemMenu[]>(API_PATHS.systemMenu.list);
        // Fetch models
        const models = await get<AiModel[]>(
          `${API_PATHS.systemMenu.list.replace("/menu", "/ai/model")}`,
        );
        // Fetch vendors
        const vendors = await get<AiVendor[]>(
          `${API_PATHS.systemMenu.list.replace("/menu", "/ai/vendor")}`,
        );
        // Fetch currencies
        const currencies = await get<CurrencyExchangeRate[]>(
          `${API_PATHS.systemMenu.list.replace("/menu", "/currency-exchange-rate")}`,
        );
        setStats({
          totalUsers: users?.length || 0,
          activeUsers: activeUsers,
          totalRoles: roles?.length || 0,
          totalPermissions: permissions?.length || 0,
          totalMenus: menus?.length || 0,
          totalModels: models?.length || 0,
          totalVendors: vendors?.length || 0,
          totalCurrencies: currencies?.length || 0,
        });
      } catch (error) {
        console.error("Failed to load stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);
  const statsCards: StatsCard[] = [
    {
      title: isCn ? "系统用户" : "System Users",
      titleEn: "Total system users",
      value: stats.totalUsers,
      icon: <Users className="w-6 h-6" />,
      color: "text-blue-500",
      bgColor: "bg-blue-500/10",
      trend: 12,
    },
    {
      title: isCn ? "活跃用户" : "Active Users",
      titleEn: "Currently active users",
      value: stats.activeUsers,
      icon: <UserCheck className="w-6 h-6" />,
      color: "text-green-500",
      bgColor: "bg-green-500/10",
      trend: 8,
    },
    {
      title: isCn ? "角色数量" : "Roles",
      titleEn: "System roles",
      value: stats.totalRoles,
      icon: <Shield className="w-6 h-6" />,
      color: "text-purple-500",
      bgColor: "bg-purple-500/10",
      trend: 0,
    },
    {
      title: isCn ? "权限数量" : "Permissions",
      titleEn: "Permission codes",
      value: stats.totalPermissions,
      icon: <Key className="w-6 h-6" />,
      color: "text-orange-500",
      bgColor: "bg-orange-500/10",
      trend: 5,
    },
    {
      title: isCn ? "菜单数量" : "Menus",
      titleEn: "System menus",
      value: stats.totalMenus,
      icon: <MenuIcon className="w-6 h-6" />,
      color: "text-cyan-500",
      bgColor: "bg-cyan-500/10",
      trend: 0,
    },
    {
      title: isCn ? "AI 模型" : "AI Models",
      titleEn: "Available models",
      value: stats.totalModels,
      icon: <Cpu className="w-6 h-6" />,
      color: "text-pink-500",
      bgColor: "bg-pink-500/10",
      trend: 15,
    },
    {
      title: isCn ? "供应商" : "Vendors",
      titleEn: "AI vendors",
      value: stats.totalVendors,
      icon: <Database className="w-6 h-6" />,
      color: "text-indigo-500",
      bgColor: "bg-indigo-500/10",
      trend: 3,
    },
    {
      title: isCn ? "货币种类" : "Currencies",
      titleEn: "Supported currencies",
      value: stats.totalCurrencies,
      icon: <DollarSign className="w-6 h-6" />,
      color: "text-emerald-500",
      bgColor: "bg-emerald-500/10",
      trend: 0,
    },
  ];
  const quickStats = [
    {
      label: isCn ? "系统运行时间" : "Uptime",
      value: "99.9%",
      icon: <Activity className="w-4 h-4" />,
      color: "text-green-500",
    },
    {
      label: isCn ? "响应时间" : "Response Time",
      value: "45ms",
      icon: <Zap className="w-4 h-4" />,
      color: "text-yellow-500",
    },
    {
      label: isCn ? "在线用户" : "Online Users",
      value: stats.activeUsers.toString(),
      icon: <Globe className="w-4 h-4" />,
      color: "text-blue-500",
    },
    {
      label: isCn ? "今日请求" : "Today Requests",
      value: "12,847",
      icon: <BarChart3 className="w-4 h-4" />,
      color: "text-purple-500",
    },
  ];
  const getGreeting = () => {
    const hour = currentTime.getHours();
    if (hour < 6) return isCn ? "夜深了" : "Good Night";
    if (hour < 12) return isCn ? "早上好" : "Good Morning";
    if (hour < 14) return isCn ? "中午好" : "Good Afternoon";
    if (hour < 18) return isCn ? "下午好" : "Good Afternoon";
    return isCn ? "晚上好" : "Good Evening";
  };
  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
      </div>
    );
  }
  return (
    <div className="p-6 space-y-6 overflow-y-auto h-full bg-gradient-to-br from-background via-background to-muted/20">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            {getGreeting()}！
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isCn
              ? "欢迎使用 Basenest SaaS 管理系统"
              : "Welcome to Basenest SaaS Management System"}
          </p>
        </div>
        <div className="text-right">
          <div className="text-2xl font-mono text-foreground">
            {currentTime.toLocaleTimeString()}
          </div>
          <div className="text-xs text-muted-foreground">
            {currentTime.toLocaleDateString()}
          </div>
        </div>
      </div>
      {/* Quick Stats Bar */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {quickStats.map((stat, index) => (
          <div
            key={index}
            className="flex items-center gap-3 p-4 rounded-xl bg-card border border-border shadow-sm"
          >
            <div className={`p-2 rounded-lg bg-muted/50 ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <div className="text-lg font-bold text-foreground">
                {stat.value}
              </div>
              <div className="text-xs text-muted-foreground">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>
      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((card, index) => (
          <div
            key={index}
            className="group relative overflow-hidden p-6 rounded-xl bg-card border border-border shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">{card.title}</p>
                <p className="text-xs text-muted-foreground/70 mt-0.5">
                  {card.titleEn}
                </p>
                <p className="text-3xl font-bold text-foreground mt-2">
                  {card.value}
                </p>
                {card.trend !== undefined && card.trend !== 0 && (
                  <div className="flex items-center gap-1 mt-2">
                    <TrendingUp
                      className={`w-3 h-3 ${
                        card.trend > 0 ? "text-green-500" : "text-red-500"
                      }`}
                    />
                    <span
                      className={`text-xs ${
                        card.trend > 0 ? "text-green-500" : "text-red-500"
                      }`}
                    >
                      {card.trend > 0 ? "+" : ""}
                      {card.trend}%
                    </span>
                  </div>
                )}
              </div>
              <div
                className={`p-3 rounded-xl ${card.bgColor} ${card.color} group-hover:scale-110 transition-transform`}
              >
                {card.icon}
              </div>
            </div>
            {/* Decorative gradient */}
            <div className="absolute -bottom-4 -right-4 w-24 h-24 rounded-full bg-gradient-to-br from-transparent to-muted/30 opacity-50" />
          </div>
        ))}
      </div>
      {/* System Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* System Health */}
        <div className="p-6 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">
              {isCn ? "系统状态" : "System Health"}
            </h3>
            <Server className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="space-y-4">
            {[
              {
                label: isCn ? "API 服务" : "API Server",
                status: "healthy",
                value: 98,
              },
              {
                label: isCn ? "数据库" : "Database",
                status: "healthy",
                value: 99,
              },
              {
                label: isCn ? "缓存服务" : "Cache",
                status: "healthy",
                value: 97,
              },
              {
                label: isCn ? "消息队列" : "Message Queue",
                status: "warning",
                value: 85,
              },
            ].map((item, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-foreground">{item.label}</span>
                  <span
                    className={`${
                      item.status === "healthy"
                        ? "text-green-500"
                        : "text-yellow-500"
                    }`}
                  >
                    {item.status === "healthy"
                      ? isCn
                        ? "正常"
                        : "Healthy"
                      : isCn
                        ? "警告"
                        : "Warning"}
                  </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      item.status === "healthy"
                        ? "bg-green-500"
                        : "bg-yellow-500"
                    }`}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
        {/* Recent Activity */}
        <div className="p-6 rounded-xl bg-card border border-border shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-foreground">
              {isCn ? "最近活动" : "Recent Activity"}
            </h3>
            <Clock className="w-5 h-5 text-muted-foreground" />
          </div>
          <div className="space-y-3">
            {[
              {
                icon: <UserCheck className="w-4 h-4 text-green-500" />,
                text: isCn ? "新用户注册" : "New user registered",
                time: "2 " + (isCn ? "分钟前" : "min ago"),
              },
              {
                icon: <Shield className="w-4 h-4 text-blue-500" />,
                text: isCn ? "角色权限更新" : "Role permissions updated",
                time: "15 " + (isCn ? "分钟前" : "min ago"),
              },
              {
                icon: <Cpu className="w-4 h-4 text-purple-500" />,
                text: isCn ? "新模型接入" : "New model integrated",
                time: "1 " + (isCn ? "小时前" : "hour ago"),
              },
              {
                icon: <DollarSign className="w-4 h-4 text-emerald-500" />,
                text: isCn ? "汇率更新" : "Exchange rates updated",
                time: "3 " + (isCn ? "小时前" : "hours ago"),
              },
              {
                icon: <Award className="w-4 h-4 text-orange-500" />,
                text: isCn ? "系统升级完成" : "System upgrade completed",
                time: "1 " + (isCn ? "天前" : "day ago"),
              },
            ].map((activity, index) => (
              <div
                key={index}
                className="flex items-center gap-3 p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <div className="p-2 rounded-lg bg-background">
                  {activity.icon}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-foreground">{activity.text}</p>
                  <p className="text-xs text-muted-foreground">
                    {activity.time}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      {/* Feature Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[
          {
            icon: <Layers className="w-8 h-8 text-blue-500" />,
            title: isCn ? "模块化设计" : "Modular Design",
            desc: isCn
              ? "灵活的系统架构，支持快速扩展"
              : "Flexible architecture for rapid scaling",
          },
          {
            icon: <PieChart className="w-8 h-8 text-green-500" />,
            title: isCn ? "数据可视化" : "Data Visualization",
            desc: isCn
              ? "直观的数据展示，助力决策分析"
              : "Intuitive data display for better decisions",
          },
          {
            icon: <Zap className="w-8 h-8 text-yellow-500" />,
            title: isCn ? "高性能" : "High Performance",
            desc: isCn
              ? "优化的系统性能，快速响应"
              : "Optimized performance with fast response",
          },
        ].map((feature, index) => (
          <div
            key={index}
            className="p-6 rounded-xl bg-gradient-to-br from-card to-muted/30 border border-border text-center hover:shadow-md transition-shadow"
          >
            <div className="flex justify-center mb-4">{feature.icon}</div>
            <h4 className="font-semibold text-foreground mb-2">
              {feature.title}
            </h4>
            <p className="text-sm text-muted-foreground">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
