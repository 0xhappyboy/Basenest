"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Edit, Trash2 } from "lucide-react";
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
export default function ServiceTenantPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [tenants, setTenants] = useState<TenantInfo[]>([]);
  const [filteredTenants, setFilteredTenants] = useState<TenantInfo[]>([]);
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
      const result = await get<TenantInfo[]>(API_PATHS.tenantInfo.list);
      if (result) {
        setTenants(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load tenants:", error);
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
  // Filter tenants based on search criteria
  useEffect(() => {
    let filtered = [...tenants];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.code.toLowerCase().includes(keyword) ||
          t.name.toLowerCase().includes(keyword) ||
          t.nameEn?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (t) => t.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredTenants(filtered);
    setTotal(filtered.length);
  }, [tenants, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "business:tenant";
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
    {
      key: "name",
      title: isCn ? "租户名称" : "Tenant Name",
      render: (item: TenantInfo) => (
        <div className="font-medium">
          {isCn ? item.name : item.nameEn || item.name}
        </div>
      ),
    },
    { key: "code", title: isCn ? "编码" : "Code" },
    {
      key: "contact",
      title: isCn ? "联系人" : "Contact",
      render: (item: TenantInfo) => item.contact || "-",
    },
    {
      key: "phone",
      title: isCn ? "电话" : "Phone",
      render: (item: TenantInfo) => item.phone || "-",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: TenantInfo) => (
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
    {
      key: "expireTime",
      title: isCn ? "到期时间" : "Expire Time",
      render: (item: TenantInfo) =>
        item.expireTime
          ? new Date(item.expireTime).toLocaleString()
          : isCn
            ? "长期有效"
            : "Permanent",
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: TenantInfo) => (
        <div className="flex items-center gap-2">
          {hasPermission("update") && (
            <button
              className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
              title={isCn ? "编辑" : "Edit"}
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
          )}
          {hasPermission("delete") && (
            <button
              className="p-1.5 rounded-md border border-border hover:bg-muted hover:text-red-500 transition-colors"
              title={isCn ? "删除" : "Delete"}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn ? "搜索编码、名称" : "Search code, name",
      placeholderEn: "Search code, name",
      type: "text" as const,
      width: "w-40",
    },
    {
      key: "status",
      placeholder: isCn ? "状态" : "Status",
      placeholderEn: "Status",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "启用" : "Active", labelEn: "Active" },
        { value: "0", label: isCn ? "禁用" : "Disabled", labelEn: "Disabled" },
      ],
      width: "w-24",
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "租户管理" : "Tenant Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredTenants}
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
        showCreate
        hasPermission={hasPermission}
        createLabel={isCn ? "新增租户" : "Add Tenant"}
        createLabelEn="Add Tenant"
      />
    </div>
  );
}
