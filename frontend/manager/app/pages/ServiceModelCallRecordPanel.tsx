"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { Trash2 } from "lucide-react";
interface ModelCallRecord {
  id: number;
  userId: number;
  tenantId: number;
  applicationId: number;
  vendorId: number;
  modelId: number;
  modality: string;
  billingUnit: string;
  usageValue: number;
  unitPriceUsd: string;
  totalCostUsd: string;
  creditCost: number;
  success: number;
  requestId?: string;
  callTime: string;
  status: number;
  createTime: string;
}
interface AiModel {
  id: number;
  modelName: string;
  modelNameEn?: string;
  modelCode: string;
}
interface AiVendor {
  id: number;
  nameCn: string;
  nameEn: string;
}
interface AppInfo {
  id: number;
  appKey: string;
  code: string;
  name: string;
  nameEn?: string;
  platform: string;
  appType: string;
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
interface ModelType {
  id: number;
  code: string;
  name: string;
  nameEn: string;
  sortOrder: number;
  status: number;
}
const EXPANDED_STORAGE_KEY = "model_call_panel_expanded_rows";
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
export default function ServiceModelCallRecordPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [records, setRecords] = useState<ModelCallRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<ModelCallRecord[]>([]);
  const [models, setModels] = useState<Map<number, AiModel>>(new Map());
  const [vendors, setVendors] = useState<Map<number, AiVendor>>(new Map());
  const [appsMap, setAppsMap] = useState<Map<number, AppInfo>>(new Map());
  const [usersMap, setUsersMap] = useState<Map<number, ServiceUser>>(new Map());
  const [tenantsMap, setTenantsMap] = useState<Map<number, TenantInfo>>(new Map());
  const [modelTypes, setModelTypes] = useState<ModelType[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [expandedRowKeys, setExpandedRowKeys] = useState<(number | string)[]>(readExpandedState);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(new Set());
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    vendor: "",
    modality: "",
    billingUnit: "",
    success: "",
  });
  useEffect(() => {
    try {
      localStorage.setItem(EXPANDED_STORAGE_KEY, JSON.stringify(expandedRowKeys));
    } catch {
      // Ignore storage errors
    }
  }, [expandedRowKeys]);
  const loadData = async () => {
    try {
      setLoading(true);
      // Load model types
      const modelTypesData = await get<ModelType[]>(API_PATHS.systemDictModelType.list);
      if (modelTypesData) {
        setModelTypes(modelTypesData);
      }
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
      const appsData = await get<AppInfo[]>(API_PATHS.appInfo.list);
      if (appsData) {
        const aMap = new Map<number, AppInfo>();
        appsData.forEach((a) => aMap.set(a.id, a));
        setAppsMap(aMap);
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
      const recordsData = await get<ModelCallRecord[]>(API_PATHS.userModelCallRecord.list);
      if (recordsData) {
        setRecords(recordsData);
        setTotal(recordsData.length);
      }
    } catch (err) {
      console.error("Failed to load model call records:", err);
    } finally {
      setLoading(false);
    }
  };
  const loadUserPermissions = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      const verifyResult = await get<{ code: number; userId?: number }>(API_PATHS.auth.verify);
      if (!verifyResult || verifyResult.code !== 200 || !verifyResult.userId) return;
      const userId = verifyResult.userId;
      const userResult = await get<{ isSuper?: number }>(API_PATHS.systemUser.byId(userId));
      if (!userResult) return;
      if (userResult.isSuper === 1) {
        setUserPermissions(new Set(["*"]));
        return;
      }
      const rolesResult = await get<{ id: number }[]>(API_PATHS.systemUser.roleDetails(userId));
      if (!rolesResult) return;
      const allPerms = new Set<string>();
      for (const role of rolesResult) {
        const rolePerms = await get<string[]>(API_PATHS.systemRole.permissions(role.id));
        if (rolePerms) rolePerms.forEach((p) => allPerms.add(p));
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
  useEffect(() => {
    let filtered = [...records];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter((r) => {
        const user = usersMap.get(r.userId);
        const tenant = tenantsMap.get(r.tenantId);
        const app = appsMap.get(r.applicationId);
        const model = models.get(r.modelId);
        return (
          user?.username.toLowerCase().includes(keyword) ||
          user?.nickname?.toLowerCase().includes(keyword) ||
          tenant?.name.toLowerCase().includes(keyword) ||
          tenant?.nameEn?.toLowerCase().includes(keyword) ||
          app?.name.toLowerCase().includes(keyword) ||
          app?.nameEn?.toLowerCase().includes(keyword) ||
          model?.modelName.toLowerCase().includes(keyword) ||
          model?.modelCode.toLowerCase().includes(keyword) ||
          r.requestId?.toLowerCase().includes(keyword)
        );
      });
    }
    if (searchValues.vendor) {
      filtered = filtered.filter((r) => r.vendorId === Number(searchValues.vendor));
    }
    if (searchValues.modality) {
      filtered = filtered.filter((r) => r.modality === searchValues.modality);
    }
    if (searchValues.billingUnit) {
      filtered = filtered.filter((r) => r.billingUnit === searchValues.billingUnit);
    }
    if (searchValues.success) {
      filtered = filtered.filter((r) => r.success === Number(searchValues.success));
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredRecords(filtered);
    setTotal(filtered.length);
  }, [records, searchValues, usersMap, tenantsMap, appsMap, models]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    return userPermissions.has(`business:call-record:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => setPage(1);
  const handleReset = () => {
    setSearchValues({ keyword: "", vendor: "", modality: "", billingUnit: "", success: "" });
    setPage(1);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除记录" : "Delete Record",
      titleEn: "Delete Record",
      message: isCn ? "确定要删除该调用记录吗？" : "Are you sure you want to delete this call record?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.userModelCallRecord.delete(id));
      success(isCn ? "删除成功" : "Deleted", isCn ? "记录已删除" : "Record has been deleted");
      loadData();
    } catch (err) {
      console.error("Failed to delete record:", err);
      error(isCn ? "删除失败" : "Delete Failed", isCn ? "无法删除记录" : "Failed to delete record");
    }
  };
  const handleExpand = (item: ModelCallRecord, expanded: boolean) => {
    if (expanded) {
      setExpandedRowKeys((prev) => [...prev, item.id]);
    } else {
      setExpandedRowKeys((prev) => prev.filter((key) => key !== item.id));
    }
  };
  const getUserNickname = (userId: number) => usersMap.get(userId)?.nickname || "-";
  const getTenantName = (tenantId: number) => {
    const tenant = tenantsMap.get(tenantId);
    if (!tenant) return "-";
    return isCn ? tenant.name : tenant.nameEn || tenant.name;
  };
  const getAppName = (appId: number) => {
    const app = appsMap.get(appId);
    if (!app) return "-";
    return isCn ? app.name : app.nameEn || app.name;
  };
  const getModelName = (modelId: number) => {
    const model = models.get(modelId);
    return model ? (isCn ? model.modelName : model.modelNameEn || model.modelName) : "-";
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
  const getModalityName = (code: string) => {
    const type = modelTypes.find((t) => t.code === code);
    return type ? (isCn ? type.name : type.nameEn) : code;
  };
  const getUnitBadge = (unit: string) => {
    const colors: Record<string, string> = {
      k_token: "bg-blue-500/10 text-blue-500",
      token: "bg-blue-500/10 text-blue-500",
      second: "bg-green-500/10 text-green-500",
      image: "bg-purple-500/10 text-purple-500",
    };
    return colors[unit] || "bg-gray-500/10 text-gray-500";
  };
  const getUnitLabel = (unit: string) => {
    const labels: Record<string, { cn: string; en: string }> = {
      k_token: { cn: "千token", en: "K Tokens" },
      token: { cn: "token", en: "Tokens" },
      second: { cn: "秒", en: "Seconds" },
      image: { cn: "张", en: "Images" },
    };
    return isCn ? labels[unit]?.cn || unit : labels[unit]?.en || unit;
  };
  const renderExpandedContent = (item: ModelCallRecord) => {
    const user = usersMap.get(item.userId);
    const tenant = tenantsMap.get(item.tenantId);
    const app = appsMap.get(item.applicationId);
    return (
      <div className="flex gap-4 p-2">
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "用户信息" : "User Info"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "用户名" : "Username"}</span>
              <span className="font-medium truncate ml-2">{user?.username || "-"}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "昵称" : "Nickname"}</span>
              <span className="font-medium truncate ml-2">{user?.nickname || "-"}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "邮箱" : "Email"}</span>
              <span className="font-medium truncate ml-2">{user?.email || "-"}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">{isCn ? "状态" : "Status"}</span>
              <span className="font-medium ml-2">
                {user ? (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${user.status === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
                    {user.status === 1 ? (isCn ? "启用" : "Active") : (isCn ? "禁用" : "Disabled")}
                  </span>
                ) : "-"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "应用信息" : "App Info"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "应用名称" : "App Name"}</span>
              <span className="font-medium truncate ml-2">{app ? (isCn ? app.name : app.nameEn || app.name) : "-"}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">App Key</span>
              <span className="font-medium truncate ml-2">{app?.appKey || "-"}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "编码" : "Code"}</span>
              <span className="font-medium truncate ml-2">{app?.code || "-"}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">{isCn ? "平台" : "Platform"}</span>
              <span className="font-medium ml-2">{app?.platform || "-"}</span>
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "租户信息" : "Tenant Info"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "租户名称" : "Tenant Name"}</span>
              <span className="font-medium truncate ml-2">{tenant ? (isCn ? tenant.name : tenant.nameEn || tenant.name) : "-"}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "编码" : "Code"}</span>
              <span className="font-medium truncate ml-2">{tenant?.code || "-"}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">{isCn ? "状态" : "Status"}</span>
              <span className="font-medium ml-2">
                {tenant ? (
                  <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${tenant.status === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
                    {tenant.status === 1 ? (isCn ? "启用" : "Active") : (isCn ? "禁用" : "Disabled")}
                  </span>
                ) : "-"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "调用详情" : "Call Details"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "请求ID" : "Request ID"}</span>
              <span className="font-medium truncate ml-2">{item.requestId || "-"}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "单价" : "Unit Price"}</span>
              <span className="font-medium ml-2">${parseFloat(item.unitPriceUsd).toFixed(6)}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">{isCn ? "总费用" : "Total Cost"}</span>
              <span className="font-medium ml-2">${parseFloat(item.totalCostUsd).toFixed(6)}</span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">{isCn ? "消耗积分" : "Credit Cost"}</span>
              <span className="font-medium ml-2">{item.creditCost.toLocaleString()}</span>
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
      render: (item: ModelCallRecord) => getUserNickname(item.userId),
    },
    {
      key: "appName",
      title: isCn ? "应用" : "App",
      render: (item: ModelCallRecord) => getAppName(item.applicationId),
    },
    {
      key: "vendor",
      title: isCn ? "供应商" : "Vendor",
      render: (item: ModelCallRecord) => getVendorName(item.vendorId),
    },
    {
      key: "model",
      title: isCn ? "模型" : "Model",
      render: (item: ModelCallRecord) => getModelName(item.modelId),
    },
    {
      key: "modality",
      title: isCn ? "类型" : "Modality",
      render: (item: ModelCallRecord) => (
        <span className={`px-2 py-1 rounded-full text-xs ${getModalityBadge(item.modality)}`}>
          {getModalityName(item.modality)}
        </span>
      ),
    },
    {
      key: "usage",
      title: isCn ? "用量" : "Usage",
      render: (item: ModelCallRecord) => (
        <div>
          <span className="font-medium">{item.usageValue.toLocaleString()}</span>
          <span className={`ml-1 px-1.5 py-0.5 rounded text-[10px] ${getUnitBadge(item.billingUnit)}`}>
            {getUnitLabel(item.billingUnit)}
          </span>
        </div>
      ),
    },
    {
      key: "totalCostUsd",
      title: isCn ? "费用 (USD)" : "Cost (USD)",
      render: (item: ModelCallRecord) => (
        <span className="font-medium">${parseFloat(item.totalCostUsd).toFixed(6)}</span>
      ),
    },
    {
      key: "success",
      title: isCn ? "结果" : "Result",
      render: (item: ModelCallRecord) => (
        <span className={`px-2 py-1 rounded-full text-xs ${item.success === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
          {item.success === 1 ? (isCn ? "成功" : "Success") : (isCn ? "失败" : "Failed")}
        </span>
      ),
    },
    {
      key: "callTime",
      title: isCn ? "调用时间" : "Call Time",
      render: (item: ModelCallRecord) => new Date(item.callTime).toLocaleString(),
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: ModelCallRecord) => (
        <div className="flex items-center gap-2">
          {hasPermission("delete") && (
            <button
              onClick={() => handleDelete(item.id)}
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
  const vendorOptions = Array.from(vendors.values()).map((v) => ({
    value: String(v.id),
    label: isCn ? v.nameCn : v.nameEn,
    labelEn: v.nameEn,
  }));
  // Use model types from dictionary
  const modalityOptions = modelTypes.map((t) => ({
    value: t.code,
    label: isCn ? t.name : t.nameEn,
    labelEn: t.nameEn,
  }));
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn ? "搜索用户、应用、模型、请求ID" : "Search user, app, model, request ID",
      placeholderEn: "Search user, app, model, request ID",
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
      options: modalityOptions,
      width: "w-24",
    },
    {
      key: "billingUnit",
      placeholder: isCn ? "单位" : "Unit",
      placeholderEn: "Unit",
      type: "select" as const,
      options: [
        { value: "k_token", label: "k_token", labelEn: "k_token" },
        { value: "token", label: "token", labelEn: "token" },
        { value: "second", label: "second", labelEn: "second" },
        { value: "image", label: "image", labelEn: "image" },
      ],
      width: "w-24",
    },
    {
      key: "success",
      placeholder: isCn ? "结果" : "Result",
      placeholderEn: "Result",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "成功" : "Success", labelEn: "Success" },
        { value: "0", label: isCn ? "失败" : "Failed", labelEn: "Failed" },
      ],
      width: "w-24",
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "调用记录" : "Model Call Records"}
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
      {confirmDialog}
      {toastContainer}
    </div>
  );
}