"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Edit, Trash2 } from "lucide-react";
interface AppInfo {
  id: number;
  appKey: string;
  code: string;
  name: string;
  nameEn?: string;
  platform: string;
  appType: string;
  status: number;
  createTime: string;
}
export default function ServiceAppPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [apps, setApps] = useState<AppInfo[]>([]);
  const [filteredApps, setFilteredApps] = useState<AppInfo[]>([]);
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
    platform: "",
    appType: "",
    status: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<AppInfo[]>(API_PATHS.appInfo.list);
      if (result) {
        setApps(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load apps:", error);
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
  // Filter apps based on search criteria
  useEffect(() => {
    let filtered = [...apps];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (a) =>
          a.appKey.toLowerCase().includes(keyword) ||
          a.code.toLowerCase().includes(keyword) ||
          a.name.toLowerCase().includes(keyword) ||
          a.nameEn?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.platform) {
      filtered = filtered.filter((a) => a.platform === searchValues.platform);
    }
    if (searchValues.appType) {
      filtered = filtered.filter((a) => a.appType === searchValues.appType);
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (a) => a.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredApps(filtered);
    setTotal(filtered.length);
  }, [apps, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "business:app";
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
      platform: "",
      appType: "",
      status: "",
    });
    setPage(1);
  };
  const columns = [
    { key: "id", title: "ID" },
    { key: "appKey", title: "App Key" },
    { key: "code", title: isCn ? "编码" : "Code" },
    {
      key: "name",
      title: isCn ? "名称" : "Name",
      render: (item: AppInfo) => (
        <div>
          <div className="font-medium">
            {isCn ? item.name : item.nameEn || item.name}
          </div>
        </div>
      ),
    },
    {
      key: "platform",
      title: isCn ? "平台" : "Platform",
      render: (item: AppInfo) => (
        <span className="px-2 py-1 bg-muted rounded text-xs">
          {item.platform}
        </span>
      ),
    },
    {
      key: "appType",
      title: isCn ? "类型" : "Type",
      render: (item: AppInfo) => (
        <span className="px-2 py-1 bg-muted rounded text-xs">
          {item.appType}
        </span>
      ),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: AppInfo) => (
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
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: AppInfo) => (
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
  const platformOptions = Array.from(new Set(apps.map((a) => a.platform))).map(
    (p) => ({ value: p, label: p, labelEn: p }),
  );
  const appTypeOptions = Array.from(new Set(apps.map((a) => a.appType))).map(
    (t) => ({ value: t, label: t, labelEn: t }),
  );
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn
        ? "搜索App Key、编码、名称"
        : "Search app key, code, name",
      placeholderEn: "Search app key, code, name",
      type: "text" as const,
      width: "w-40",
    },
    {
      key: "platform",
      placeholder: isCn ? "平台" : "Platform",
      placeholderEn: "Platform",
      type: "select" as const,
      options: platformOptions,
      width: "w-28",
    },
    {
      key: "appType",
      placeholder: isCn ? "类型" : "Type",
      placeholderEn: "Type",
      type: "select" as const,
      options: appTypeOptions,
      width: "w-28",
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
        {isCn ? "应用管理" : "App Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredApps}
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
        createLabel={isCn ? "新增应用" : "Add App"}
        createLabelEn="Add App"
      />
    </div>
  );
}
