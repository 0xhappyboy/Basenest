"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, post, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import PupopModalWindow from "../components/PupopModalWindow";
import { SelectDropdown } from "../components/FormComponents";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { toast } from "../components/Toast";
import { Trash2 } from "lucide-react";
interface WorkingModel {
  id: number;
  vendorId: number;
  modelId: number;
  apiKey: string;
  sortOrder: number;
  status: number;
  createTime?: string;
  updateTime?: string;
}
interface Vendor {
  id: number;
  vendorCode: string;
  nameCn: string;
  nameEn: string;
}
interface Model {
  id: number;
  vendorId: number;
  modelCode: string;
  modelName: string;
  modelNameEn?: string;
  modality: string;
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
export default function SystemWorkingModelPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const [workingModels, setWorkingModels] = useState<WorkingModel[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [modelTypes, setModelTypes] = useState<ModelType[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<(number | string)[]>(
    [],
  );
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    status: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<WorkingModel[]>(
        API_PATHS.systemWorkingModel.list,
      );
      if (result) {
        setWorkingModels(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load working models:", error);
    } finally {
      setLoading(false);
    }
  };
  const loadVendors = async () => {
    try {
      const result = await get<Vendor[]>(API_PATHS.aiVendor.list);
      if (result) {
        setVendors(result);
      }
    } catch (error) {
      console.error("Failed to load vendors:", error);
    }
  };
  const loadModels = async () => {
    try {
      const result = await get<Model[]>(API_PATHS.aiModel.list);
      if (result) {
        setModels(result);
      }
    } catch (error) {
      console.error("Failed to load models:", error);
    }
  };
  const loadModelTypes = async () => {
    try {
      const result = await get<ModelType[]>(API_PATHS.systemDictModelType.list);
      if (result) {
        setModelTypes(result);
      }
    } catch (error) {
      console.error("Failed to load model types:", error);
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
    loadVendors();
    loadModels();
    loadModelTypes();
    loadUserPermissions();
  }, [page, pageSize]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:economy:working-model";
    return userPermissions.has(`${basePerm}:${operation}`);
  };
  const getVendorName = (vendorId: number) => {
    const vendor = vendors.find((v) => v.id === vendorId);
    return vendor ? (isCn ? vendor.nameCn : vendor.nameEn) : vendorId;
  };
  const getModel = (modelId: number) => {
    return models.find((m) => m.id === modelId);
  };
  const getModelName = (modelId: number) => {
    const model = getModel(modelId);
    return model
      ? isCn
        ? model.modelName
        : model.modelNameEn || model.modelName
      : modelId;
  };
  const getModelCode = (modelId: number) => {
    const model = getModel(modelId);
    return model ? model.modelCode : "-";
  };
  const getModalityBadge = (modelId: number) => {
    const model = getModel(modelId);
    if (!model) return "-";
    const colors: Record<string, string> = {
      chat: "bg-blue-500/10 text-blue-500",
      image: "bg-green-500/10 text-green-500",
      video: "bg-purple-500/10 text-purple-500",
      audio: "bg-orange-500/10 text-orange-500",
    };
    const type = modelTypes.find((t) => t.code === model.modality);
    const label = type ? (isCn ? type.name : type.nameEn) : model.modality;
    return (
      <span
        className={`px-2 py-1 rounded-full text-xs ${colors[model.modality] || "bg-gray-500/10 text-gray-500"}`}
      >
        {label}
      </span>
    );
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
  const handleCreate = () => {
    setModalOpen(true);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除工作模型" : "Delete Working Model",
      titleEn: "Delete Working Model",
      message: isCn
        ? "确定要删除该工作模型吗？此操作将永久删除数据。"
        : "Are you sure you want to permanently delete this working model?",
      messageEn: isCn
        ? "此操作不可恢复，将物理删除数据"
        : "This action cannot be undone, data will be permanently removed",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemWorkingModel.delete(id));
      toast.success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? "工作模型已永久删除"
          : "Working model has been permanently deleted",
      );
      loadData();
    } catch (error) {
      console.error("Failed to delete working model:", error);
      toast.error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除工作模型" : "Failed to delete working model",
      );
    }
  };
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    const confirmed = await confirm({
      title: isCn ? "批量删除" : "Batch Delete",
      titleEn: "Batch Delete",
      message: isCn
        ? `确定要删除选中的 ${selectedRowKeys.length} 个工作模型吗？`
        : `Are you sure you want to delete ${selectedRowKeys.length} selected working models?`,
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      for (const id of selectedRowKeys) {
        await del(API_PATHS.systemWorkingModel.delete(Number(id)));
      }
      toast.success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? `已删除 ${selectedRowKeys.length} 个工作模型`
          : `Deleted ${selectedRowKeys.length} working models`,
      );
      setSelectedRowKeys([]);
      loadData();
    } catch (error) {
      console.error("Failed to batch delete working models:", error);
      toast.error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除工作模型" : "Failed to delete working models",
      );
    }
  };
  const handleExport = (
    selectedOnly: boolean,
    selectedKeys: (number | string)[],
  ) => {
    const header =
      "id,vendorId,vendorName,modelId,modelCode,modelName,modality,apiKey,sortOrder,status,createTime";
    let dataToExport: WorkingModel[] = workingModels;
    if (selectedOnly && selectedKeys.length > 0) {
      dataToExport = workingModels.filter((w) => selectedKeys.includes(w.id));
    }
    const rows = dataToExport.map((w) => {
      const model = getModel(w.modelId);
      return [
        w.id,
        w.vendorId,
        getVendorName(w.vendorId),
        w.modelId,
        model?.modelCode || "",
        getModelName(w.modelId),
        model?.modality || "",
        w.apiKey,
        w.sortOrder,
        w.status,
        w.createTime || "",
      ].join(",");
    });
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "working_models.csv";
    a.click();
    URL.revokeObjectURL(url);
    const exportMessage =
      selectedOnly && selectedKeys.length > 0
        ? isCn
          ? `已导出选中的 ${dataToExport.length} 条数据`
          : `Exported ${dataToExport.length} selected records`
        : isCn
          ? `已导出 ${dataToExport.length} 条数据`
          : `Exported ${dataToExport.length} records`;
    toast.success(isCn ? "导出成功" : "Exported", exportMessage);
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      const vendorId = Number(values.vendorId);
      const modelId = Number(values.modelId);
      const apiKey = String(values.apiKey || "").trim();
      const sortOrder = Number(values.sortOrder) || 0;
      const status = Number(values.status);
      if (!vendorId || !modelId || !apiKey) {
        toast.error(
          isCn ? "验证失败" : "Validation Failed",
          isCn ? "请填写所有必填字段" : "Please fill in all required fields",
        );
        return false;
      }
      const existingModel = workingModels.find(
        (w) => w.vendorId === vendorId && w.modelId === modelId,
      );
      if (existingModel) {
        toast.warning(
          isCn ? "配置已存在" : "Config Already Exists",
          isCn
            ? "该供应商下已存在此模型配置，请先删除旧配置"
            : "This vendor-model pair already exists, please delete the old config first",
        );
        return false;
      }
      await post(API_PATHS.systemWorkingModel.add, {
        vendorId,
        modelId,
        apiKey,
        sortOrder,
        status,
        isDeleted: 0,
      });
      toast.success(
        isCn ? "创建成功" : "Created",
        isCn ? "工作模型已创建" : "Working model has been created",
      );
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save working model:", err);
      const errorMsg = err instanceof Error ? err.message : String(err);
      if (
        errorMsg.includes("Duplicate") ||
        errorMsg.includes("already exists") ||
        errorMsg.includes("uk_vendor_model")
      ) {
        toast.warning(
          isCn ? "配置已存在" : "Config Already Exists",
          isCn
            ? "该供应商和模型的组合已存在，请直接编辑或删除后重新添加"
            : "This vendor-model combination already exists, please edit or delete first",
        );
      } else {
        toast.error(
          isCn ? "保存失败" : "Save Failed",
          isCn ? "无法保存工作模型" : "Failed to save working model",
        );
      }
      return false;
    }
  };
  const filteredData = workingModels.filter((w) => {
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      const vendorName = getVendorName(w.vendorId).toString().toLowerCase();
      const modelName = getModelName(w.modelId).toString().toLowerCase();
      const modelCode = getModelCode(w.modelId).toString().toLowerCase();
      if (
        !vendorName.includes(keyword) &&
        !modelName.includes(keyword) &&
        !modelCode.includes(keyword)
      ) {
        return false;
      }
    }
    if (searchValues.status) {
      if (w.status !== Number(searchValues.status)) {
        return false;
      }
    }
    return true;
  });
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "vendorId",
      title: isCn ? "供应商" : "Vendor",
      render: (item: WorkingModel) => (
        <span className="font-medium">{getVendorName(item.vendorId)}</span>
      ),
    },
    {
      key: "modelId",
      title: isCn ? "模型" : "Model",
      render: (item: WorkingModel) => (
        <div>
          <div className="font-medium">{getModelName(item.modelId)}</div>
        </div>
      ),
    },
    {
      key: "modelCode",
      title: isCn ? "模型编码" : "Model Code",
      render: (item: WorkingModel) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {getModelCode(item.modelId)}
        </code>
      ),
    },
    {
      key: "modality",
      title: isCn ? "模型类型" : "Modality",
      render: (item: WorkingModel) => getModalityBadge(item.modelId),
    },
    {
      key: "apiKey",
      title: isCn ? "API Key" : "API Key",
      render: (item: WorkingModel) => (
        <span className="font-mono text-xs truncate max-w-[200px] block">
          {item.apiKey}
        </span>
      ),
    },
    {
      key: "sortOrder",
      title: isCn ? "排序" : "Sort",
      render: (item: WorkingModel) => item.sortOrder,
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: WorkingModel) => (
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
      key: "createTime",
      title: isCn ? "创建时间" : "Create Time",
      render: (item: WorkingModel) =>
        item.createTime ? new Date(item.createTime).toLocaleString() : "-",
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: WorkingModel) => (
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
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn
        ? "搜索供应商、模型、编码"
        : "Search vendor, model, code",
      placeholderEn: "Search vendor, model, code",
      type: "text" as const,
      width: "w-48",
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
  const vendorOptions = vendors.map((v) => ({
    value: v.id,
    label: isCn ? v.nameCn : v.nameEn,
    labelEn: v.nameEn,
  }));
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "工作模型管理" : "Working Model Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredData}
        loading={loading}
        total={filteredData.length}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        emptyText={isCn ? "暂无数据" : "No data"}
        emptyTextEn="No data"
        selectable
        selectedRowKeys={selectedRowKeys}
        onSelect={setSelectedRowKeys}
        searchFields={searchFields}
        searchValues={searchValues}
        onSearchChange={handleSearchChange}
        onSearch={handleSearch}
        onReset={handleReset}
        showCreate={hasPermission("create")}
        showDelete={hasPermission("delete")}
        showExport
        onCreate={handleCreate}
        onDelete={handleBatchDelete}
        onExport={handleExport}
        hasPermission={hasPermission}
        createLabel={isCn ? "新增工作模型" : "Add Working Model"}
        createLabelEn="Add Working Model"
      />
      <WorkingModelCreateModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        isCn={isCn}
        vendorOptions={vendorOptions}
        modelTypes={modelTypes}
        workingModels={workingModels}
        onSubmit={handleSubmit}
      />
      {confirmDialog}
    </div>
  );
}
interface WorkingModelCreateModalProps {
  open: boolean;
  onClose: () => void;
  isCn: boolean;
  vendorOptions: { value: number; label: string; labelEn: string }[];
  modelTypes: ModelType[];
  workingModels: WorkingModel[];
  onSubmit: (values: Record<string, unknown>) => Promise<boolean>;
}
function WorkingModelCreateModal({
  open,
  onClose,
  isCn,
  vendorOptions,
  modelTypes,
  workingModels,
  onSubmit,
}: WorkingModelCreateModalProps) {
  const [vendorId, setVendorId] = useState<number>(0);
  const [modalityFilter, setModalityFilter] = useState<ModalityFilter>("all");
  const [vendorModels, setVendorModels] = useState<Model[]>([]);
  const [loadingModels, setLoadingModels] = useState(false);
  const [modelId, setModelId] = useState<number>(0);
  const [apiKey, setApiKey] = useState("");
  const [sortOrder, setSortOrder] = useState("0");
  const [status, setStatus] = useState(1);
  const [errorMessage, setErrorMessage] = useState("");
  useEffect(() => {
    if (!vendorId) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setVendorModels([]);
      return;
    }
    const fetchModels = async () => {
      setLoadingModels(true);
      try {
        const result = await get<Model[]>(
          API_PATHS.aiModel.byVendorId(vendorId),
        );
        if (result) {
          setVendorModels(result);
        } else {
          setVendorModels([]);
        }
      } catch (error) {
        console.error("Failed to load models:", error);
        setVendorModels([]);
      } finally {
        setLoadingModels(false);
      }
    };
    fetchModels();
  }, [vendorId]);
  const filteredModels = vendorModels.filter((m) => {
    if (modalityFilter === "all") return true;
    return m.modality === modalityFilter;
  });
  const modelOptions = filteredModels.map((m) => ({
    value: m.id,
    label: `${isCn ? m.modelName : m.modelNameEn || m.modelName} (${m.modality})`,
    labelEn: `${m.modelNameEn || m.modelName} (${m.modality})`,
  }));
  const modalityOptions = [
    {
      value: "all",
      label: isCn ? "全部" : "All",
      labelEn: "All",
    },
    ...modelTypes.map((t) => ({
      value: t.code,
      label: isCn ? t.name : t.nameEn,
      labelEn: t.nameEn,
    })),
  ];
  const handleSubmit = async () => {
    setErrorMessage("");
    const existingModel = workingModels.find(
      (w) => w.vendorId === vendorId && w.modelId === modelId,
    );
    if (existingModel) {
      setErrorMessage(
        isCn
          ? "该供应商下已存在此模型配置，请先删除旧配置"
          : "This vendor-model pair already exists, please delete the old config first",
      );
      return false;
    }
    const ok = await onSubmit({
      vendorId,
      modelId,
      apiKey,
      sortOrder: Number(sortOrder) || 0,
      status,
    });
    if (ok) {
      setVendorId(0);
      setModalityFilter("all");
      setModelId(0);
      setApiKey("");
      setSortOrder("0");
      setStatus(1);
      setErrorMessage("");
    }
    return ok;
  };
  return (
    <PupopModalWindow
      open={open}
      onClose={onClose}
      title={isCn ? "新增工作模型" : "Add Working Model"}
      titleEn="Add Working Model"
      fields={[]}
      onSubmit={handleSubmit}
      submitText={isCn ? "保存" : "Save"}
      submitTextEn="Save"
    >
      <div className="grid grid-cols-3 gap-3">
        {errorMessage && (
          <div className="col-span-3 p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 text-xs">
            {errorMessage}
          </div>
        )}
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">
            {isCn ? "供应商" : "Vendor"}
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <SelectDropdown
            value={vendorId}
            onChange={(v) => {
              setVendorId(Number(v));
              setModelId(0);
            }}
            options={vendorOptions}
            placeholder={isCn ? "请选择供应商" : "Select Vendor"}
            placeholderEn="Select Vendor"
            width="w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">
            {isCn ? "模型类型" : "Modality"}
          </label>
          <SelectDropdown
            value={modalityFilter}
            onChange={(v) => setModalityFilter(v)}
            options={modalityOptions}
            placeholder={isCn ? "全部" : "All"}
            placeholderEn="All"
            disabled={!vendorId || loadingModels}
            width="w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">
            {isCn ? "模型" : "Model"}
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <SelectDropdown
            value={modelId}
            onChange={(v) => setModelId(Number(v))}
            options={modelOptions}
            placeholder={
              loadingModels
                ? isCn
                  ? "加载中..."
                  : "Loading..."
                : isCn
                  ? "请选择模型"
                  : "Select Model"
            }
            placeholderEn={loadingModels ? "Loading..." : "Select Model"}
            disabled={!vendorId || loadingModels}
            width="w-full"
          />
        </div>
        <div className="col-span-3">
          <label className="block text-xs font-medium text-muted-foreground mb-1">
            API Key
            <span className="text-red-500 ml-0.5">*</span>
          </label>
          <input
            type="text"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={
              isCn ? "请输入系统所有者的 API Key" : "Enter system owner API key"
            }
            className="w-full px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">
            {isCn ? "排序" : "Sort Order"}
          </label>
          <input
            type="number"
            value={sortOrder}
            onChange={(e) => setSortOrder(e.target.value)}
            className="w-full px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-muted-foreground mb-1">
            {isCn ? "状态" : "Status"}
          </label>
          <SelectDropdown
            value={status}
            onChange={(v) => setStatus(Number(v))}
            options={[
              {
                value: 1,
                label: isCn ? "启用" : "Active",
                labelEn: "Active",
              },
              {
                value: 0,
                label: isCn ? "禁用" : "Disabled",
                labelEn: "Disabled",
              },
            ]}
            placeholder={isCn ? "启用" : "Active"}
            placeholderEn="Active"
            width="w-full"
          />
        </div>
      </div>
    </PupopModalWindow>
  );
}
