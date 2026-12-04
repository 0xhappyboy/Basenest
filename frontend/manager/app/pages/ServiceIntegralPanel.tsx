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
interface ServiceUser {
  id: number;
  username: string;
  nickname?: string;
  email?: string;
  phone?: string;
  status: number;
  lastLoginTime?: string;
  createTime: string;
}
interface TenantInfo {
  id: number;
  name: string;
  nameEn?: string;
  code: string;
  contact?: string;
  phone?: string;
  status: number;
  expireTime?: string;
  createTime: string;
}
const EXPANDED_STORAGE_KEY = "integral_panel_expanded_rows";
// Read expanded state from localStorage synchronously during initial state
function readExpandedState(): (number | string)[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(EXPANDED_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }
  return [];
}
export default function ServiceIntegralPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [integrals, setIntegrals] = useState<IntegralRecord[]>([]);
  const [filteredIntegrals, setFilteredIntegrals] = useState<IntegralRecord[]>(
    [],
  );
  const [usersMap, setUsersMap] = useState<Map<number, ServiceUser>>(new Map());
  const [tenantsMap, setTenantsMap] = useState<Map<number, TenantInfo>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [expandedRowKeys, setExpandedRowKeys] =
    useState<(number | string)[]>(readExpandedState);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  // Search values
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    status: "",
  });
  // Persist expanded state to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(
        EXPANDED_STORAGE_KEY,
        JSON.stringify(expandedRowKeys),
      );
    } catch {
      // Ignore storage errors
    }
  }, [expandedRowKeys]);
  const loadData = async () => {
    try {
      setLoading(true);
      const usersData = await get<ServiceUser[]>(API_PATHS.userInfo.list);
      if (usersData) {
        const uMap = new Map<number, ServiceUser>();
        usersData.forEach((u) => uMap.set(u.id, u));
        setUsersMap(uMap);
      }
      const tenantsData = await get<TenantInfo[]>(API_PATHS.tenantInfo.list);
      if (tenantsData) {
        const tMap = new Map<number, TenantInfo>();
        tenantsData.forEach((t) => tMap.set(t.id, t));
        setTenantsMap(tMap);
      }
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
  const loadUserPermissions = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      const verifyResult = await get<{ code: number; userId?: number }>(
        API_PATHS.auth.verify,
      );
      if (!verifyResult || verifyResult.code !== 200 || !verifyResult.userId) {
        return;
      }
      const userId = verifyResult.userId;
      const userResult = await get<{ isSuper?: number }>(
        API_PATHS.systemUser.byId(userId),
      );
      if (!userResult) return;
      const isSuper = userResult.isSuper === 1;
      if (isSuper) {
        setUserPermissions(new Set(["*"]));
        return;
      }
      const rolesResult = await get<{ id: number }[]>(
        API_PATHS.systemUser.roleDetails(userId),
      );
      if (!rolesResult) return;
      const allPerms = new Set<string>();
      for (const role of rolesResult) {
        const rolePerms = await get<string[]>(
          API_PATHS.systemRole.permissions(role.id),
        );
        if (rolePerms) {
          rolePerms.forEach((p) => allPerms.add(p));
        }
      }
      setUserPermissions(allPerms);
    } catch (err) {
      console.error("Failed to load user permissions:", err);
    }
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
    loadUserPermissions();
  }, [page, pageSize]);
  // Filter integrals based on search criteria
  useEffect(() => {
    let filtered = [...integrals];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter((i) => {
        const user = usersMap.get(i.userId);
        const tenant = tenantsMap.get(i.tenantId);
        return (
          i.userId.toString().includes(keyword) ||
          i.tenantId.toString().includes(keyword) ||
          user?.username.toLowerCase().includes(keyword) ||
          user?.nickname?.toLowerCase().includes(keyword) ||
          tenant?.name.toLowerCase().includes(keyword) ||
          tenant?.nameEn?.toLowerCase().includes(keyword)
        );
      });
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (i) => i.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredIntegrals(filtered);
    setTotal(filtered.length);
  }, [integrals, searchValues, usersMap, tenantsMap]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "business:integral";
    return userPermissions.has(`${basePerm}:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => {
    setPage(1);
  };
  const handleReset = () => {
    setSearchValues({
      keyword: "",
      status: "",
    });
    setPage(1);
  };
  const handleExpand = (item: IntegralRecord, expanded: boolean) => {
    if (expanded) {
      setExpandedRowKeys((prev) => [...prev, item.id]);
    } else {
      setExpandedRowKeys((prev) => prev.filter((key) => key !== item.id));
    }
  };
  const getUserNickname = (userId: number) => {
    const user = usersMap.get(userId);
    return user?.nickname || "-";
  };
  const getTenantName = (tenantId: number) => {
    const tenant = tenantsMap.get(tenantId);
    if (!tenant) return "-";
    return isCn ? tenant.name : tenant.nameEn || tenant.name;
  };
  const renderExpandedContent = (item: IntegralRecord) => {
    const user = usersMap.get(item.userId);
    const tenant = tenantsMap.get(item.tenantId);
    return (
      <div className="flex gap-4 p-2">
        {/* User info - left side */}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "用户信息" : "User Info"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "用户名" : "Username"}
              </span>
              <span className="font-medium truncate ml-2">
                {user?.username || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "昵称" : "Nickname"}
              </span>
              <span className="font-medium truncate ml-2">
                {user?.nickname || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "邮箱" : "Email"}
              </span>
              <span className="font-medium truncate ml-2">
                {user?.email || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "手机号" : "Phone"}
              </span>
              <span className="font-medium truncate ml-2">
                {user?.phone || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "状态" : "Status"}
              </span>
              <span className="font-medium ml-2">
                {user ? (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      user.status === 1
                        ? "bg-green-500/10 text-green-500"
                        : "bg-red-500/10 text-red-500"
                    }`}
                  >
                    {user.status === 1
                      ? isCn
                        ? "启用"
                        : "Active"
                      : isCn
                        ? "禁用"
                        : "Disabled"}
                  </span>
                ) : (
                  "-"
                )}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "最后登录" : "Last Login"}
              </span>
              <span className="font-medium ml-2">
                {user?.lastLoginTime
                  ? new Date(user.lastLoginTime).toLocaleString()
                  : "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">
                {isCn ? "注册时间" : "Created"}
              </span>
              <span className="font-medium ml-2">
                {user?.createTime
                  ? new Date(user.createTime).toLocaleString()
                  : "-"}
              </span>
            </div>
          </div>
        </div>
        {/* Tenant info - right side */}
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "租户信息" : "Tenant Info"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "租户名称" : "Tenant Name"}
              </span>
              <span className="font-medium truncate ml-2">
                {tenant
                  ? isCn
                    ? tenant.name
                    : tenant.nameEn || tenant.name
                  : "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "编码" : "Code"}
              </span>
              <span className="font-medium truncate ml-2">
                {tenant?.code || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "联系人" : "Contact"}
              </span>
              <span className="font-medium truncate ml-2">
                {tenant?.contact || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "电话" : "Phone"}
              </span>
              <span className="font-medium truncate ml-2">
                {tenant?.phone || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "状态" : "Status"}
              </span>
              <span className="font-medium ml-2">
                {tenant ? (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${
                      tenant.status === 1
                        ? "bg-green-500/10 text-green-500"
                        : "bg-red-500/10 text-red-500"
                    }`}
                  >
                    {tenant.status === 1
                      ? isCn
                        ? "启用"
                        : "Active"
                      : isCn
                        ? "禁用"
                        : "Disabled"}
                  </span>
                ) : (
                  "-"
                )}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "到期时间" : "Expire Time"}
              </span>
              <span className="font-medium ml-2">
                {tenant?.expireTime
                  ? new Date(tenant.expireTime).toLocaleString()
                  : isCn
                    ? "长期有效"
                    : "Permanent"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">
                {isCn ? "创建时间" : "Created"}
              </span>
              <span className="font-medium ml-2">
                {tenant?.createTime
                  ? new Date(tenant.createTime).toLocaleString()
                  : "-"}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };
  const columns = [
    { key: "id", title: "ID" },
    { key: "userId", title: isCn ? "用户ID" : "User ID" },
    {
      key: "nickname",
      title: isCn ? "用户昵称" : "Nickname",
      render: (item: IntegralRecord) => getUserNickname(item.userId),
    },
    { key: "tenantId", title: isCn ? "租户ID" : "Tenant ID" },
    {
      key: "tenantName",
      title: isCn ? "租户名称" : "Tenant Name",
      render: (item: IntegralRecord) => getTenantName(item.tenantId),
    },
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
          {hasPermission("update") && (
            <button
              className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
              title={isCn ? "调整积分" : "Adjust Integral"}
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn
        ? "搜索用户名、昵称、租户、用户ID"
        : "Search username, nickname, tenant, user ID",
      placeholderEn: "Search username, nickname, tenant, user ID",
      type: "text" as const,
      width: "w-64",
    },
    {
      key: "status",
      placeholder: isCn ? "状态" : "Status",
      placeholderEn: "Status",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "正常" : "Normal", labelEn: "Normal" },
        { value: "0", label: isCn ? "禁用" : "Disabled", labelEn: "Disabled" },
      ],
      width: "w-24",
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "积分管理" : "Integral Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredIntegrals}
        loading={loading}
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        emptyText={isCn ? "暂无数据" : "No data"}
        emptyTextEn="No data"
        searchFields={searchFields}
        searchValues={searchValues}
        onSearchChange={handleSearchChange}
        onSearch={handleSearch}
        onReset={handleReset}
        hasPermission={hasPermission}
        expandable
        expandedRowKeys={expandedRowKeys}
        onExpand={handleExpand}
        renderExpanded={renderExpandedContent}
      />
    </div>
  );
}
