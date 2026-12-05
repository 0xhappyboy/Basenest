"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, post, put, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import PupopModalWindow, { FieldDef } from "../components/PupopModalWindow";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { Edit, Trash2 } from "lucide-react";
interface ModelBilling {
  id: number;
  vendorId: number;
  modelId: number;
  currencyId: number;
  fiatPrice: string;
  status: number;
}
interface AiModel {
  id: number;
  vendorId: number;
  modelName: string;
  modelNameEn?: string;
  modelCode: string;
  modality: string;
}
interface AiVendor {
  id: number;
  nameCn: string;
  nameEn: string;
}
interface Currency {
  id: number;
  currencyCode: string;
  currencyName: string;
  currencyNameEn?: string;
  symbol?: string;
}
interface BillingUnit {
  id: number;
  modality: string;
  code: string;
  name: string;
  nameEn: string;
}
export default function SystemModelBillingPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [billings, setBillings] = useState<ModelBilling[]>([]);
  const [filteredBillings, setFilteredBillings] = useState<ModelBilling[]>([]);
  const [models, setModels] = useState<Map<number, AiModel>>(new Map());
  const [vendors, setVendors] = useState<Map<number, AiVendor>>(new Map());
  const [currencies, setCurrencies] = useState<Map<number, Currency>>(
    new Map(),
  );
  const [billingUnits, setBillingUnits] = useState<Map<number, BillingUnit>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<ModelBilling | null>(null);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    vendor: "",
    currency: "",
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
      const currenciesData = await get<Currency[]>(
        API_PATHS.systemCurrency.list,
      );
      if (currenciesData) {
        const currencyMap = new Map<number, Currency>();
        currenciesData.forEach((c) => currencyMap.set(c.id, c));
        setCurrencies(currencyMap);
      }
      const unitsData = await get<BillingUnit[]>(
        API_PATHS.systemDictModelBillingUnit.list,
      );
      if (unitsData) {
        const unitMap = new Map<number, BillingUnit>();
        unitsData.forEach((u) => unitMap.set(u.id, u));
        setBillingUnits(unitMap);
      }
      const billingsData = await get<ModelBilling[]>(
        API_PATHS.aiModelBilling.list,
      );
      if (billingsData) {
        setBillings(billingsData);
        setTotal(billingsData.length);
      }
    } catch (err) {
      console.error("Failed to load data:", err);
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
      if (!verifyResult || verifyResult.code !== 200 || !verifyResult.userId)
        return;
      const userId = verifyResult.userId;
      const userResult = await get<{ isSuper?: number }>(
        API_PATHS.systemUser.byId(userId),
      );
      if (!userResult) return;
      if (userResult.isSuper === 1) {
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
    if (searchValues.currency) {
      filtered = filtered.filter(
        (b) => b.currencyId === Number(searchValues.currency),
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
  }, [billings, searchValues, models, vendors, currencies]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    return userPermissions.has(`system:vendor:model:billing:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => setPage(1);
  const handleReset = () => {
    setSearchValues({ keyword: "", vendor: "", currency: "", status: "" });
    setPage(1);
  };
  const handleCreate = () => {
    setModalMode("create");
    setEditingItem(null);
    setModalOpen(true);
  };
  const handleEdit = (item: ModelBilling) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除计费" : "Delete Billing",
      titleEn: "Delete Billing",
      message: isCn
        ? "确定要删除该模型计费吗？"
        : "Are you sure you want to delete this model billing?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.aiModelBilling.delete(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "计费已删除" : "Billing has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete billing:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除计费" : "Failed to delete billing",
      );
    }
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        await post(API_PATHS.aiModelBilling.add, {
          vendorId: Number(values.vendorId),
          modelId: Number(values.modelId),
          currencyId: Number(values.currencyId),
          fiatPrice: values.fiatPrice,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "计费已创建" : "Billing has been created",
        );
      } else if (editingItem) {
        await put(API_PATHS.aiModelBilling.update(editingItem.id), {
          id: editingItem.id,
          vendorId: Number(values.vendorId),
          modelId: Number(values.modelId),
          currencyId: Number(values.currencyId),
          fiatPrice: values.fiatPrice,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "计费已更新" : "Billing has been updated",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save billing:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存计费" : "Failed to save billing",
      );
      return false;
    }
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
  const getCurrencyName = (currencyId: number) => {
    const currency = currencies.get(currencyId);
    if (!currency) return "-";
    return isCn
      ? currency.currencyName
      : currency.currencyNameEn || currency.currencyName;
  };
  const getCurrencySymbol = (currencyId: number) => {
    const currency = currencies.get(currencyId);
    return currency?.symbol || currency?.currencyCode || "-";
  };
  const getUnitName = (modelId: number) => {
    const model = models.get(modelId);
    if (!model) return "-";
    const unit = Array.from(billingUnits.values()).find(
      (u) => u.modality === model.modality,
    );
    return unit ? (isCn ? unit.name : unit.nameEn) : model.modality;
  };
  const vendorOptions = Array.from(vendors.values()).map((v) => ({
    value: v.id,
    label: isCn ? v.nameCn : v.nameEn,
    labelEn: v.nameEn,
  }));
  const modelOptions = Array.from(models.values()).map((m) => ({
    value: m.id,
    label: isCn ? m.modelName : m.modelNameEn || m.modelName,
    labelEn: m.modelNameEn || m.modelName,
  }));
  const currencyOptions = Array.from(currencies.values()).map((c) => ({
    value: c.id,
    label: `${c.currencyCode} (${isCn ? c.currencyName : c.currencyNameEn || c.currencyName})`,
    labelEn: `${c.currencyCode} (${c.currencyNameEn || c.currencyName})`,
  }));
  const formFields: FieldDef[] = [
    {
      key: "vendorId",
      label: isCn ? "供应商" : "Vendor",
      labelEn: "Vendor",
      type: "select",
      required: true,
      options: vendorOptions,
    },
    {
      key: "modelId",
      label: isCn ? "模型" : "Model",
      labelEn: "Model",
      type: "select",
      required: true,
      options: modelOptions,
    },
    {
      key: "currencyId",
      label: isCn ? "法币" : "Currency",
      labelEn: "Currency",
      type: "select",
      required: true,
      options: currencyOptions,
    },
    {
      key: "fiatPrice",
      label: isCn ? "法币价格" : "Fiat Price",
      labelEn: "Fiat Price",
      type: "number",
      required: true,
    },
    {
      key: "status",
      label: isCn ? "状态" : "Status",
      labelEn: "Status",
      type: "select",
      required: true,
      options: [
        { value: 1, label: isCn ? "启用" : "Active", labelEn: "Active" },
        { value: 0, label: isCn ? "禁用" : "Disabled", labelEn: "Disabled" },
      ],
    },
  ];
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "vendor",
      title: isCn ? "供应商" : "Vendor",
      render: (item: ModelBilling) => getVendorName(item.vendorId),
    },
    {
      key: "model",
      title: isCn ? "模型" : "Model",
      render: (item: ModelBilling) => getModelName(item.modelId),
    },
    {
      key: "billingUnit",
      title: isCn ? "计费单位" : "Billing Unit",
      render: (item: ModelBilling) => (
        <span className="px-2 py-1 bg-muted rounded text-xs">
          {getUnitName(item.modelId)}
        </span>
      ),
    },
    {
      key: "currency",
      title: isCn ? "法币名称" : "Currency",
      render: (item: ModelBilling) => getCurrencyName(item.currencyId),
    },
    {
      key: "fiatPrice",
      title: isCn ? "纯数值" : "Price",
      render: (item: ModelBilling) => (
        <span className="font-medium">
          {getCurrencySymbol(item.currencyId)}{" "}
          {parseFloat(item.fiatPrice).toFixed(6)}
        </span>
      ),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: ModelBilling) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${item.status === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}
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
              onClick={() => handleEdit(item)}
              className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
              title={isCn ? "编辑" : "Edit"}
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
          )}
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
      options: vendorOptions.map((v) => ({
        value: String(v.value),
        label: v.label,
        labelEn: v.labelEn,
      })),
      width: "w-32",
    },
    {
      key: "currency",
      placeholder: isCn ? "法币" : "Currency",
      placeholderEn: "Currency",
      type: "select" as const,
      options: currencyOptions.map((c) => ({
        value: String(c.value),
        label: c.label,
        labelEn: c.labelEn,
      })),
      width: "w-32",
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
        onCreate={handleCreate}
        hasPermission={hasPermission}
        createLabel={isCn ? "新增计费" : "Add Billing"}
        createLabelEn="Add Billing"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? isCn
              ? "新增计费"
              : "Add Billing"
            : isCn
              ? "编辑计费"
              : "Edit Billing"
        }
        titleEn={modalMode === "create" ? "Add Billing" : "Edit Billing"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      {confirmDialog}
      {toastContainer}
    </div>
  );
}
