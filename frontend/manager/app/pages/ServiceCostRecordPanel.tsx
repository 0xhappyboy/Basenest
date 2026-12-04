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
export default function ServiceCostRecordPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [records, setRecords] = useState<CostRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<CostRecord[]>([]);
  const [models, setModels] = useState<Map<number, AiModel>>(new Map());
  const [vendors, setVendors] = useState<Map<number, AiVendor>>(new Map());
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
    vendor: "",
    modality: "",
    status: "",
  });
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
      filtered = filtered.filter(
        (r) =>
          r.recordNo.toLowerCase().includes(keyword) ||
          r.userId.toString().includes(keyword) ||
          r.tenantId.toString().includes(keyword),
      );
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
  }, [records, searchValues]);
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
    { key: "tenantId", title: isCn ? "租户ID" : "Tenant ID" },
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
      placeholder: isCn ? "搜索记录编号、用户ID" : "Search record no, user ID",
      placeholderEn: "Search record no, user ID",
      type: "text" as const,
      width: "w-40",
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
      />
    </div>
  );
}
