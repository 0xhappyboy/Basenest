"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
interface CostRecord {
  id: number;
  recordNo: string;
  userId: number;
  tenantId: number;
  vendorId: number;
  modelId: number;
  modality: string;
  status: number;
  createTime: string;
}
interface AiModel {
  id: number;
  modelName: string;
  modelNameEn?: string;
}
interface AiVendor {
  id: number;
  nameCn: string;
  nameEn: string;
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
const EXPANDED_STORAGE_KEY = "cost_record_panel_expanded_rows";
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
export default function ServiceCostRecordPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [records, setRecords] = useState<CostRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<CostRecord[]>([]);
  const [models, setModels] = useState<Map<number, AiModel>>(new Map());
  const [vendors, setVendors] = useState<Map<number, AiVendor>>(new Map());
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
    vendor: "",
    modality: "",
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
      const modelsData = await get<AiModel[]>(API_PATHS.aiModel.list);
      if (modelsData) {
        const modelMap = new Map<number, AiModel>();
        modelsData.forEach((m) => modelMap.set(m.id, m));
        setModels(modelMap);
      }
      const vendorsData = await get<AiVendor[]>(API_PATHS.aiVendor.list);
      if (vendorsData) {
        const vendorMap = new Map<number, AiVendor>();
        vendorsData.forEach((v) => vendorMap.set(v.id, v));
        setVendors(vendorMap);
      }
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
      const recordsData = await get<CostRecord[]>(
        API_PATHS.userCostRecord.list,
      );
      if (recordsData) {
        setRecords(recordsData);
        setTotal(recordsData.length);
      }
    } catch (error) {
      console.error("Failed to load data:", error);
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
  // Filter records based on search criteria
  useEffect(() => {
    let filtered = [...records];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter((r) => {
        const user = usersMap.get(r.userId);
        const tenant = tenantsMap.get(r.tenantId);
        return (
          r.recordNo.toLowerCase().includes(keyword) ||
          r.userId.toString().includes(keyword) ||
          r.tenantId.toString().includes(keyword) ||
          user?.username.toLowerCase().includes(keyword) ||
          user?.nickname?.toLowerCase().includes(keyword) ||
          tenant?.name.toLowerCase().includes(keyword) ||
          tenant?.nameEn?.toLowerCase().includes(keyword)
        );
      });
    }
    if (searchValues.vendor) {
      filtered = filtered.filter(
        (r) => r.vendorId === Number(searchValues.vendor),
      );
    }
    if (searchValues.modality) {
      filtered = filtered.filter((r) => r.modality === searchValues.modality);
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (r) => r.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredRecords(filtered);
    setTotal(filtered.length);
  }, [records, searchValues, usersMap, tenantsMap]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "business:cost-record";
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
      vendor: "",
      modality: "",
      status: "",
    });
    setPage(1);
  };
  const handleExpand = (item: CostRecord, expanded: boolean) => {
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
  const getModelName = (modelId: number) => {
    const model = models.get(modelId);
    return model
      ? isCn
        ? model.modelName
        : model.modelNameEn || model.modelName
      : "-";
  };
  const getVendorName = (vendorId: number) => {
    const vendor = vendors.get(vendorId);
    return vendor ? (isCn ? vendor.nameCn : vendor.nameEn) : "-";
  };
  const getModalityBadge = (modality: string) => {
    const colors: Record<string, string> = {
      chat: "bg-blue-500/10 text-blue-500",
      image: "bg-green-500/10 text-green-500",
      video: "bg-purple-500/10 text-purple-500",
      audio: "bg-orange-500/10 text-orange-500",
    };
    return colors[modality] || "bg-gray-500/10 text-gray-500";
  };
  const renderExpandedContent = (item: CostRecord) => {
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
    {
      key: "recordNo",
      title: isCn ? "记录编号" : "Record No",
      render: (item: CostRecord) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {item.recordNo}
        </code>
      ),
    },
    { key: "userId", title: isCn ? "用户ID" : "User ID" },
    {
      key: "nickname",
      title: isCn ? "用户昵称" : "Nickname",
      render: (item: CostRecord) => getUserNickname(item.userId),
    },
    { key: "tenantId", title: isCn ? "租户ID" : "Tenant ID" },
    {
      key: "tenantName",
      title: isCn ? "租户名称" : "Tenant Name",
      render: (item: CostRecord) => getTenantName(item.tenantId),
    },
    {
      key: "vendor",
      title: isCn ? "供应商" : "Vendor",
      render: (item: CostRecord) => getVendorName(item.vendorId),
    },
    {
      key: "model",
      title: isCn ? "模型" : "Model",
      render: (item: CostRecord) => getModelName(item.modelId),
    },
    {
      key: "modality",
      title: isCn ? "类型" : "Modality",
      render: (item: CostRecord) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getModalityBadge(item.modality)}`}
        >
          {item.modality}
        </span>
      ),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: CostRecord) => (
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
              ? "异常"
              : "Abnormal"}
        </span>
      ),
    },
    {
      key: "createTime",
      title: isCn ? "时间" : "Time",
      render: (item: CostRecord) => new Date(item.createTime).toLocaleString(),
    },
  ];
  const vendorOptions = Array.from(vendors.values()).map((v) => ({
    value: String(v.id),
    label: isCn ? v.nameCn : v.nameEn,
    labelEn: v.nameEn,
  }));
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn
        ? "搜索用户名、昵称、租户、记录编号"
        : "Search username, nickname, tenant, record no",
      placeholderEn: "Search username, nickname, tenant, record no",
      type: "text" as const,
      width: "w-64",
    },
    {
      key: "vendor",
      placeholder: isCn ? "供应商" : "Vendor",
      placeholderEn: "Vendor",
      type: "select" as const,
      options: vendorOptions,
      width: "w-32",
    },
    {
      key: "modality",
      placeholder: isCn ? "类型" : "Modality",
      placeholderEn: "Modality",
      type: "select" as const,
      options: [
        { value: "chat", label: isCn ? "对话" : "Chat", labelEn: "Chat" },
        { value: "image", label: isCn ? "图片" : "Image", labelEn: "Image" },
        { value: "video", label: isCn ? "视频" : "Video", labelEn: "Video" },
        { value: "audio", label: isCn ? "音频" : "Audio", labelEn: "Audio" },
      ],
      width: "w-24",
    },
    {
      key: "status",
      placeholder: isCn ? "状态" : "Status",
      placeholderEn: "Status",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "正常" : "Normal", labelEn: "Normal" },
        { value: "0", label: isCn ? "异常" : "Abnormal", labelEn: "Abnormal" },
      ],
      width: "w-24",
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "消费记录" : "Cost Records"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredRecords}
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
