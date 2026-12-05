// SystemDictModelBillingUnitPanel.tsx - Updated to use model type dictionary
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
interface BillingUnit {
  id: number;
  modality: string;
  code: string;
  name: string;
  nameEn: string;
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
const IMPORT_COLUMNS = [
  { key: "modality", label: "modality", example: "chat" },
  { key: "code", label: "code", example: "k_token" },
  { key: "name", label: "name", example: "千token" },
  { key: "nameEn", label: "nameEn", example: "K Tokens" },
  { key: "sortOrder", label: "sortOrder", example: "1" },
  { key: "status", label: "status", example: "1" },
];
export default function SystemDictModelBillingUnitPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [units, setUnits] = useState<BillingUnit[]>([]);
  const [filteredUnits, setFilteredUnits] = useState<BillingUnit[]>([]);
  const [modelTypes, setModelTypes] = useState<ModelType[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<BillingUnit | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<(number | string)[]>([]);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(new Set());
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    modality: "",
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
      const result = await get<BillingUnit[]>(API_PATHS.systemDictModelBillingUnit.list);
      if (result) {
        setUnits(result);
        setTotal(result.length);
      }
    } catch (err) {
      console.error("Failed to load billing units:", err);
      error(isCn ? "加载失败" : "Load Failed", isCn ? "无法加载模型单位列表" : "Failed to load billing unit list");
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
    let filtered = [...units];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.code.toLowerCase().includes(keyword) ||
          u.name.toLowerCase().includes(keyword) ||
          u.nameEn.toLowerCase().includes(keyword)
      );
    }
    if (searchValues.modality) {
      filtered = filtered.filter((u) => u.modality === searchValues.modality);
    }
    if (searchValues.status) {
      filtered = filtered.filter((u) => u.status === Number(searchValues.status));
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredUnits(filtered);
    setTotal(filtered.length);
  }, [units, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    return userPermissions.has(`system:dict:model-billing-unit:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => setPage(1);
  const handleReset = () => {
    setSearchValues({ keyword: "", modality: "", status: "" });
    setPage(1);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除单位" : "Delete Unit",
      titleEn: "Delete Unit",
      message: isCn ? "确定要删除该模型单位吗？" : "Are you sure you want to delete this billing unit?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemDictModelBillingUnit.delete(id));
      success(isCn ? "删除成功" : "Deleted", isCn ? "单位已删除" : "Unit has been deleted");
      loadData();
    } catch (err) {
      console.error("Failed to delete unit:", err);
      error(isCn ? "删除失败" : "Delete Failed", isCn ? "无法删除单位" : "Failed to delete unit");
    }
  };
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    const confirmed = await confirm({
      title: isCn ? "批量删除" : "Batch Delete",
      titleEn: "Batch Delete",
      message: isCn ? `确定要删除选中的 ${selectedRowKeys.length} 个单位吗？` : `Are you sure you want to delete ${selectedRowKeys.length} selected units?`,
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      for (const id of selectedRowKeys) {
        await del(API_PATHS.systemDictModelBillingUnit.delete(Number(id)));
      }
      success(isCn ? "删除成功" : "Deleted", isCn ? `已删除 ${selectedRowKeys.length} 个单位` : `Deleted ${selectedRowKeys.length} units`);
      setSelectedRowKeys([]);
      loadData();
    } catch (err) {
      console.error("Failed to batch delete units:", err);
      error(isCn ? "删除失败" : "Delete Failed", isCn ? "无法删除单位" : "Failed to delete units");
    }
  };
  const handleExport = (selectedOnly: boolean, selectedKeys: (number | string)[]) => {
    const header = "id,modality,code,name,nameEn,sortOrder,status";
    let dataToExport: BillingUnit[];
    if (selectedOnly && selectedKeys.length > 0) {
      dataToExport = filteredUnits.filter((u) => selectedKeys.includes(u.id));
    } else {
      dataToExport = filteredUnits;
    }
    const rows = dataToExport.map((u) => [u.id, u.modality, u.code, u.name, u.nameEn, u.sortOrder, u.status].join(","));
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "model_billing_units.csv";
    a.click();
    URL.revokeObjectURL(url);
    const exportMessage = selectedOnly && selectedKeys.length > 0
      ? isCn ? `已导出选中的 ${dataToExport.length} 条数据` : `Exported ${dataToExport.length} selected units`
      : isCn ? `已导出 ${dataToExport.length} 条数据` : `Exported ${dataToExport.length} units`;
    success(isCn ? "导出成功" : "Exported", exportMessage);
  };
  const handleImport = async (rows: Record<string, string>[]): Promise<boolean> => {
    try {
      let imported = 0;
      for (const row of rows) {
        if (!row.modality || !row.code || !row.name || !row.nameEn) continue;
        await post(API_PATHS.systemDictModelBillingUnit.add, {
          modality: row.modality,
          code: row.code,
          name: row.name,
          nameEn: row.nameEn,
          sortOrder: row.sortOrder ? Number(row.sortOrder) : 0,
          status: row.status ? Number(row.status) : 1,
          isDeleted: 0,
        });
        imported++;
      }
      success(isCn ? "导入成功" : "Import Successful", isCn ? `已导入 ${imported} 条记录` : `Imported ${imported} records`);
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to import units:", err);
      error(isCn ? "导入失败" : "Import Failed", isCn ? "无法导入数据" : "Failed to import data");
      return false;
    }
  };
  // Use model types from dictionary
  const modalityOptions = modelTypes.map((t) => ({
    value: t.code,
    label: isCn ? t.name : t.nameEn,
    labelEn: t.nameEn,
  }));
  const formFields: FieldDef[] = [
    {
      key: "modality",
      label: isCn ? "模态" : "Modality",
      labelEn: "Modality",
      type: "select",
      required: true,
      options: modalityOptions,
    },
    {
      key: "code",
      label: isCn ? "编码" : "Code",
      labelEn: "Code",
      required: true,
      disabled: modalMode === "edit",
    },
    {
      key: "name",
      label: isCn ? "中文名称" : "Name (CN)",
      labelEn: "Name (CN)",
      required: true,
    },
    {
      key: "nameEn",
      label: isCn ? "英文名称" : "Name (EN)",
      labelEn: "Name (EN)",
      required: true,
    },
    {
      key: "sortOrder",
      label: isCn ? "排序" : "Sort Order",
      labelEn: "Sort Order",
      type: "number",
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
  const handleCreate = () => {
    setModalMode("create");
    setEditingItem(null);
    setModalOpen(true);
  };
  const handleEdit = (item: BillingUnit) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleSubmit = async (values: Record<string, unknown>): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        await post(API_PATHS.systemDictModelBillingUnit.add, {
          modality: values.modality,
          code: values.code,
          name: values.name,
          nameEn: values.nameEn,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(isCn ? "创建成功" : "Created", isCn ? "单位已创建" : "Unit has been created");
      } else if (editingItem) {
        await put(API_PATHS.systemDictModelBillingUnit.update(editingItem.id), {
          id: editingItem.id,
          modality: values.modality,
          code: editingItem.code,
          name: values.name,
          nameEn: values.nameEn,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(isCn ? "更新成功" : "Updated", isCn ? "单位已更新" : "Unit has been updated");
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save unit:", err);
      error(isCn ? "保存失败" : "Save Failed", isCn ? "无法保存单位" : "Failed to save unit");
      return false;
    }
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
    { key: "id", title: "ID", sortable: true },
    {
      key: "modality",
      title: isCn ? "模态" : "Modality",
      render: (item: BillingUnit) => (
        <span className={`px-2 py-1 rounded-full text-xs ${getModalityBadge(item.modality)}`}>
          {getModalityName(item.modality)}
        </span>
      ),
    },
    {
      key: "code",
      title: isCn ? "编码" : "Code",
      sortable: true,
      render: (item: BillingUnit) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">{item.code}</code>
      ),
    },
    {
      key: "name",
      title: isCn ? "中文名称" : "Name (CN)",
      sortable: true,
      render: (item: BillingUnit) => <span className="font-medium">{item.name}</span>,
    },
    {
      key: "nameEn",
      title: isCn ? "英文名称" : "Name (EN)",
      sortable: true,
      render: (item: BillingUnit) => item.nameEn,
    },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order", sortable: true },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: BillingUnit) => (
        <span className={`px-2 py-1 rounded-full text-xs ${item.status === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
          {item.status === 1 ? (isCn ? "启用" : "Active") : (isCn ? "禁用" : "Disabled")}
        </span>
      ),
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: BillingUnit) => (
        <div className="flex items-center gap-2">
          {hasPermission("update") && (
            <button onClick={() => handleEdit(item)} className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors" title={isCn ? "编辑" : "Edit"}>
              <Edit className="w-3.5 h-3.5" />
            </button>
          )}
          {hasPermission("delete") && (
            <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-md border border-border hover:bg-muted hover:text-red-500 transition-colors" title={isCn ? "删除" : "Delete"}>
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
      key: "modality",
      placeholder: isCn ? "模态" : "Modality",
      placeholderEn: "Modality",
      type: "select" as const,
      options: modalityOptions.map((m) => ({ value: m.value, label: m.label, labelEn: m.labelEn })),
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
        {isCn ? "模型单位字典" : "Model Billing Unit Dictionary"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredUnits}
        loading={loading}
        total={total}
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
        showCreate
        showDelete
        showExport
        showImport
        onCreate={handleCreate}
        onDelete={handleBatchDelete}
        onExport={handleExport}
        onImport={() => setImportOpen(true)}
        hasPermission={hasPermission}
        createLabel={isCn ? "新增单位" : "Add Unit"}
        createLabelEn="Add Unit"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === "create" ? (isCn ? "新增单位" : "Add Unit") : (isCn ? "编辑单位" : "Edit Unit")}
        titleEn={modalMode === "create" ? "Add Unit" : "Edit Unit"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      <PupopModalWindow
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={isCn ? "导入单位" : "Import Units"}
        titleEn="Import Units"
        fields={[]}
        onSubmit={async () => true}
        showImport={true}
        importColumns={IMPORT_COLUMNS}
        onImport={handleImport}
        submitText={isCn ? "关闭" : "Close"}
        submitTextEn="Close"
      />
      {confirmDialog}
      {toastContainer}
    </div>
  );
}