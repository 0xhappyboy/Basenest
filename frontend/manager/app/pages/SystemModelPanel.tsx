"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
interface AiModel {
  id: number;
  vendorId: number;
  modelCode: string;
  modelName: string;
  modelNameEn?: string;
  modality: string;
  providerCode?: string;
  description?: string;
  descriptionEn?: string;
  sortOrder: number;
  status: number;
}
interface AiVendor {
  id: number;
  vendorCode: string;
  nameCn: string;
  nameEn: string;
}
interface ModelType {
  id: number;
  code: string;
  name: string;
  nameEn: string;
  sortOrder: number;
  status: number;
}
export default function SystemModelPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [models, setModels] = useState<AiModel[]>([]);
  const [filteredModels, setFilteredModels] = useState<AiModel[]>([]);
  const [vendors, setVendors] = useState<Map<number, AiVendor>>(new Map());
  const [modelTypes, setModelTypes] = useState<ModelType[]>([]);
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
  useEffect(() => {
    const fetchVendors = async () => {
      try {
        const result = await get<AiVendor[]>(API_PATHS.aiVendor.list);
        if (result) {
          const vendorMap = new Map<number, AiVendor>();
          result.forEach((vendor) => {
            vendorMap.set(vendor.id, vendor);
          });
          setVendors(vendorMap);
        }
      } catch (error) {
        console.error("Failed to load vendors:", error);
      }
    };
    const fetchModelTypes = async () => {
      try {
        const result = await get<ModelType[]>(
          API_PATHS.systemDictModelType.list,
        );
        if (result) {
          setModelTypes(result);
        }
      } catch (error) {
        console.error("Failed to load model types:", error);
      }
    };
    fetchVendors();
    fetchModelTypes();
    // eslint-disable-next-line react-hooks/immutability
    loadUserPermissions();
  }, []);
  useEffect(() => {
    const fetchModels = async () => {
      try {
        setLoading(true);
        const result = await get<AiModel[]>(API_PATHS.aiModel.list);
        if (result) {
          setModels(result);
          setTotal(result.length);
        }
      } catch (error) {
        console.error("Failed to load models:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, [page, pageSize]);
  // Filter models based on search criteria
  useEffect(() => {
    let filtered = [...models];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.modelCode.toLowerCase().includes(keyword) ||
          m.modelName.toLowerCase().includes(keyword) ||
          m.modelNameEn?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.vendor) {
      filtered = filtered.filter(
        (m) => m.vendorId === Number(searchValues.vendor),
      );
    }
    if (searchValues.modality) {
      filtered = filtered.filter((m) => m.modality === searchValues.modality);
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (m) => m.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredModels(filtered);
    setTotal(filtered.length);
  }, [models, searchValues]);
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
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:vendor:model";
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
  const getVendorName = (vendorId: number) => {
    const vendor = vendors.get(vendorId);
    if (!vendor) return "-";
    return isCn ? vendor.nameCn : vendor.nameEn;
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
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "modelCode",
      title: isCn ? "模型编码" : "Model Code",
      render: (item: AiModel) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {item.modelCode}
        </code>
      ),
    },
    {
      key: "modelName",
      title: isCn ? "模型名称" : "Model Name",
      render: (item: AiModel) => (
        <div>
          <div className="font-medium">
            {isCn ? item.modelName : item.modelNameEn || item.modelName}
          </div>
          {item.description && (
            <div className="text-xs text-muted-foreground mt-1">
              {isCn ? item.description : item.descriptionEn || item.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "vendorId",
      title: isCn ? "供应商" : "Vendor",
      render: (item: AiModel) => getVendorName(item.vendorId),
    },
    {
      key: "modality",
      title: isCn ? "类型" : "Modality",
      render: (item: AiModel) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getModalityBadge(item.modality)}`}
        >
          {getModalityName(item.modality)}
        </span>
      ),
    },
    {
      key: "providerCode",
      title: isCn ? "提供商" : "Provider",
      render: (item: AiModel) => item.providerCode || "-",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: AiModel) => (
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
      placeholder: isCn ? "搜索编码、名称" : "Search code, name",
      placeholderEn: "Search code, name",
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
      options: modalityOptions,
      width: "w-24",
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
        {isCn ? "模型管理" : "Model Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredModels}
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
