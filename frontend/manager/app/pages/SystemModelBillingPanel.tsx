"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Edit } from "lucide-react";
interface ModelBilling {
  id: number;
  vendorId: number;
  modelId: number;
  billingUnit: string;
  unitPriceUsd: string;
  currency: string;
  effectiveFrom: string;
  effectiveTo?: string;
  status: number;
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
export default function SystemModelBillingPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [billings, setBillings] = useState<ModelBilling[]>([]);
  const [filteredBillings, setFilteredBillings] = useState<ModelBilling[]>([]);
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
    billingUnit: "",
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
      const billingsData = await get<ModelBilling[]>(
        API_PATHS.aiModelBilling.list,
      );
      if (billingsData) {
        setBillings(billingsData);
        setTotal(billingsData.length);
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
  // Filter billings based on search criteria
  useEffect(() => {
    let filtered = [...billings];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter((b) => {
        const model = models.get(b.modelId);
        const vendor = vendors.get(b.vendorId);
        return (
          model?.modelCode.toLowerCase().includes(keyword) ||
          model?.modelName.toLowerCase().includes(keyword) ||
          vendor?.nameCn.toLowerCase().includes(keyword) ||
          vendor?.nameEn.toLowerCase().includes(keyword)
        );
      });
    }
    if (searchValues.vendor) {
      filtered = filtered.filter(
        (b) => b.vendorId === Number(searchValues.vendor),
      );
    }
    if (searchValues.billingUnit) {
      filtered = filtered.filter(
        (b) => b.billingUnit === searchValues.billingUnit,
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (b) => b.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredBillings(filtered);
    setTotal(filtered.length);
  }, [billings, searchValues, models, vendors]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:economy:model-billing";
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
      billingUnit: "",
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
  const getUnitBadge = (unit: string) => {
    const colors: Record<string, string> = {
      k_token: "bg-blue-500/10 text-blue-500",
      second: "bg-green-500/10 text-green-500",
      image: "bg-purple-500/10 text-purple-500",
    };
    return colors[unit] || "bg-gray-500/10 text-gray-500";
  };
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "model",
      title: isCn ? "模型" : "Model",
      render: (item: ModelBilling) => getModelName(item.modelId),
    },
    {
      key: "vendor",
      title: isCn ? "供应商" : "Vendor",
      render: (item: ModelBilling) => getVendorName(item.vendorId),
    },
    {
      key: "billingUnit",
      title: isCn ? "计费单位" : "Billing Unit",
      render: (item: ModelBilling) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getUnitBadge(item.billingUnit)}`}
        >
          {item.billingUnit}
        </span>
      ),
    },
    {
      key: "unitPriceUsd",
      title: isCn ? "单价 (USD)" : "Unit Price (USD)",
      render: (item: ModelBilling) => (
        <span className="font-medium">
          ${parseFloat(item.unitPriceUsd).toFixed(6)}
        </span>
      ),
    },
    {
      key: "effectiveFrom",
      title: isCn ? "生效时间" : "Effective From",
      render: (item: ModelBilling) =>
        new Date(item.effectiveFrom).toLocaleString(),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: ModelBilling) => (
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
      render: (item: ModelBilling) => (
        <div className="flex items-center gap-2">
          {hasPermission("update") && (
            <button
              className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
              title={isCn ? "编辑" : "Edit"}
            >
              <Edit className="w-3.5 h-3.5" />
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
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn ? "搜索模型、供应商" : "Search model, vendor",
      placeholderEn: "Search model, vendor",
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
      key: "billingUnit",
      placeholder: isCn ? "计费单位" : "Billing Unit",
      placeholderEn: "Billing Unit",
      type: "select" as const,
      options: [
        { value: "k_token", label: "k_token", labelEn: "k_token" },
        { value: "second", label: "second", labelEn: "second" },
        { value: "image", label: "image", labelEn: "image" },
      ],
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
        {isCn ? "模型计费" : "Model Billing"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredBillings}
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
        createLabel={isCn ? "新增计费" : "Add Billing"}
        createLabelEn="Add Billing"
      />
    </div>
  );
}
