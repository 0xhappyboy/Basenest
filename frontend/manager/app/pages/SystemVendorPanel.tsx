"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Edit, Trash2 } from "lucide-react";
interface AiVendor {
  id: number;
  vendorCode: string;
  nameCn: string;
  nameEn: string;
  description?: string;
  descriptionEn?: string;
  website?: string;
  sortOrder: number;
  status: number;
}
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
interface ModelType {
  id: number;
  code: string;
  name: string;
  nameEn: string;
  sortOrder: number;
  status: number;
}
type ModalityFilter = "all" | string;
export default function SystemVendorPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [vendors, setVendors] = useState<AiVendor[]>([]);
  const [filteredVendors, setFilteredVendors] = useState<AiVendor[]>([]);
  const [models, setModels] = useState<Map<number, AiModel[]>>(new Map());
  const [modelTypes, setModelTypes] = useState<ModelType[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [expandedRowKeys, setExpandedRowKeys] = useState<(number | string)[]>(
    [],
  );
  const [vendorFilters, setVendorFilters] = useState<
    Map<number, ModalityFilter>
  >(new Map());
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
      // Load model types
      const modelTypesData = await get<ModelType[]>(API_PATHS.systemDictModelType.list);
      if (modelTypesData) {
        setModelTypes(modelTypesData);
      }
      const result = await get<AiVendor[]>(API_PATHS.aiVendor.list);
      if (result) {
        setVendors(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load vendors:", error);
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
  // Filter vendors based on search criteria
  useEffect(() => {
    let filtered = [...vendors];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (v) =>
          v.vendorCode.toLowerCase().includes(keyword) ||
          v.nameCn.toLowerCase().includes(keyword) ||
          v.nameEn.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (v) => v.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredVendors(filtered);
    setTotal(filtered.length);
  }, [vendors, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:vendor";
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
  const fetchModelsByVendor = async (vendorId: number) => {
    try {
      const result = await get<AiModel[]>(
        API_PATHS.aiModel.byVendorId(vendorId),
      );
      if (result) {
        setModels((prev) => new Map(prev).set(vendorId, result));
      }
    } catch (error) {
      console.error("Failed to load models:", error);
    }
  };
  const handleExpand = (item: AiVendor, expanded: boolean) => {
    if (expanded) {
      setExpandedRowKeys((prev) => [...prev, item.id]);
      if (!vendorFilters.has(item.id)) {
        setVendorFilters((prev) => new Map(prev).set(item.id, "all"));
      }
      if (!models.has(item.id)) {
        fetchModelsByVendor(item.id);
      }
    } else {
      setExpandedRowKeys((prev) => prev.filter((key) => key !== item.id));
    }
  };
  const getVendorFilter = (vendorId: number): ModalityFilter => {
    return vendorFilters.get(vendorId) || "all";
  };
  const setVendorFilter = (vendorId: number, filter: ModalityFilter) => {
    setVendorFilters((prev) => new Map(prev).set(vendorId, filter));
  };
  const getFilteredModels = (vendorId: number) => {
    const vendorModels = models.get(vendorId) || [];
    const filter = getVendorFilter(vendorId);
    if (filter === "all") return vendorModels;
    return vendorModels.filter((m) => m.modality === filter);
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
  const modelColumns = [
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
        <span className="font-medium">
          {isCn ? item.modelName : item.modelNameEn || item.modelName}
        </span>
      ),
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
  const columns = [
    { key: "id", title: "ID" },
    { key: "vendorCode", title: isCn ? "供应商编码" : "Vendor Code" },
    {
      key: "name",
      title: isCn ? "供应商名称" : "Vendor Name",
      render: (item: AiVendor) => (
        <div>
          <div className="font-medium">{isCn ? item.nameCn : item.nameEn}</div>
          {item.description && (
            <div className="text-xs text-muted-foreground mt-1">
              {isCn ? item.description : item.descriptionEn || item.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "website",
      title: isCn ? "官网" : "Website",
      render: (item: AiVendor) =>
        item.website ? (
          <a
            href={item.website}
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-500 hover:underline text-xs"
          >
            {item.website}
          </a>
        ) : (
          "-"
        ),
    },
    {
      key: "sortOrder",
      title: isCn ? "排序" : "Sort Order",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: AiVendor) => (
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
      render: (item: AiVendor) => (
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
  // Build filter tabs from model types dictionary
  const filterTabs: { key: ModalityFilter; label: string }[] = [
    { key: "all", label: isCn ? "全部" : "All" },
    ...modelTypes.map((t) => ({
      key: t.code,
      label: isCn ? t.name : t.nameEn,
    })),
  ];
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "供应商管理" : "Vendor Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredVendors}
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
        createLabel={isCn ? "新增供应商" : "Add Vendor"}
        createLabelEn="Add Vendor"
        expandable
        expandedRowKeys={expandedRowKeys}
        onExpand={handleExpand}
        renderExpanded={(vendor: AiVendor) => {
          const currentFilter = getVendorFilter(vendor.id);
          return (
            <div className="space-y-3">
              <div className="flex items-center gap-2 border-b border-border pb-2">
                {filterTabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setVendorFilter(vendor.id, tab.key)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                      currentFilter === tab.key
                        ? "bg-foreground text-background"
                        : "bg-muted text-muted-foreground hover:bg-muted/80"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <DataTable
                columns={modelColumns}
                data={getFilteredModels(vendor.id)}
                loading={false}
                total={getFilteredModels(vendor.id).length}
                page={1}
                pageSize={50}
                emptyText={isCn ? "暂无模型" : "No models"}
                emptyTextEn="No models"
              />
            </div>
          );
        }}
      />
    </div>
  );
}