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
  const [filteredIntegrals, setFilteredIntegrals] = useState<IntegralRecord[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  // Search values
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    status: "",
  });
  const loadData = async () => {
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
      filtered = filtered.filter(
        (i) =>
          i.userId.toString().includes(keyword) ||
          i.tenantId.toString().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (i) => i.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredIntegrals(filtered);
    setTotal(filtered.length);
  }, [integrals, searchValues]);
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
      placeholder: isCn ? "搜索用户ID、租户ID" : "Search user ID, tenant ID",
      placeholderEn: "Search user ID, tenant ID",
      type: "text" as const,
      width: "w-40",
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
      />
    </div>
  );
}
