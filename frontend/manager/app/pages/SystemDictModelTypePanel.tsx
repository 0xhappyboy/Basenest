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
interface ModelTypeDict {
  id: number;
  code: string;
  name: string;
  nameEn: string;
  description?: string;
  descriptionEn?: string;
  sortOrder: number;
  status: number;
  createTime: string;
}
const IMPORT_COLUMNS = [
  { key: "code", label: "code", example: "chat" },
  { key: "name", label: "name", example: "对话" },
  { key: "nameEn", label: "nameEn", example: "Chat" },
  { key: "description", label: "description", example: "Text conversation" },
  { key: "sortOrder", label: "sortOrder", example: "1" },
  { key: "status", label: "status", example: "1" },
];
export default function SystemDictModelTypePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [types, setTypes] = useState<ModelTypeDict[]>([]);
  const [filteredTypes, setFilteredTypes] = useState<ModelTypeDict[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<ModelTypeDict | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<(number | string)[]>(
    [],
  );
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
      const url = API_PATHS.systemDictModelType.list;
      const result = await get<ModelTypeDict[]>(url);
      if (result) {
        setTypes(result);
        setTotal(result.length);
      }
    } catch (err) {
      console.error("[ModelType] Failed to load model types:", err);
      error(
        isCn ? "加载失败" : "Load Failed",
        isCn ? "无法加载模型类型列表" : "Failed to load model type list",
      );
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
  // Filter types based on search criteria
  useEffect(() => {
    let filtered = [...types];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.code.toLowerCase().includes(keyword) ||
          t.name.toLowerCase().includes(keyword) ||
          t.nameEn.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (t) => t.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredTypes(filtered);
    setTotal(filtered.length);
  }, [types, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:dict:model-type";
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
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除模型类型" : "Delete Model Type",
      titleEn: "Delete Model Type",
      message: isCn
        ? "确定要删除该模型类型吗？"
        : "Are you sure you want to delete this model type?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      const url = API_PATHS.systemDictModelType.byId(id);
      await del(url);
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "模型类型已删除" : "Model type has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("[ModelType] Failed to delete:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除模型类型" : "Failed to delete model type",
      );
    }
  };
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    const confirmed = await confirm({
      title: isCn ? "批量删除" : "Batch Delete",
      titleEn: "Batch Delete",
      message: isCn
        ? `确定要删除选中的 ${selectedRowKeys.length} 个模型类型吗？`
        : `Are you sure you want to delete ${selectedRowKeys.length} selected model types?`,
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      for (const id of selectedRowKeys) {
        const url = API_PATHS.systemDictModelType.byId(Number(id));
        await del(url);
      }
      success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? `已删除 ${selectedRowKeys.length} 个模型类型`
          : `Deleted ${selectedRowKeys.length} model types`,
      );
      setSelectedRowKeys([]);
      loadData();
    } catch (err) {
      console.error("[ModelType] Failed to batch delete:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除模型类型" : "Failed to delete model types",
      );
    }
  };
  const handleExport = (
    selectedOnly: boolean,
    selectedKeys: (number | string)[],
  ) => {
    const header =
      "id,code,name,nameEn,description,descriptionEn,sortOrder,status,createTime";
    let dataToExport: ModelTypeDict[];
    if (selectedOnly && selectedKeys.length > 0) {
      dataToExport = filteredTypes.filter((t) => selectedKeys.includes(t.id));
    } else {
      dataToExport = filteredTypes;
    }
    const rows = dataToExport.map((t) =>
      [
        t.id,
        t.code,
        t.name,
        t.nameEn,
        t.description || "",
        t.descriptionEn || "",
        t.sortOrder,
        t.status,
        t.createTime || "",
      ].join(","),
    );
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "model_type_dict.csv";
    a.click();
    URL.revokeObjectURL(url);
    const exportMessage =
      selectedOnly && selectedKeys.length > 0
        ? isCn
          ? `已导出选中的 ${dataToExport.length} 条模型类型数据`
          : `Exported ${dataToExport.length} selected model types`
        : isCn
          ? `已导出 ${dataToExport.length} 条模型类型数据`
          : `Exported ${dataToExport.length} model types`;
    success(isCn ? "导出成功" : "Exported", exportMessage);
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      let imported = 0;
      for (const row of rows) {
        if (!row.code || !row.name || !row.nameEn) continue;
        const url = API_PATHS.systemDictModelType.add;
        const payload = {
          code: row.code,
          name: row.name,
          nameEn: row.nameEn,
          description: row.description || null,
          descriptionEn: null,
          sortOrder: row.sortOrder ? Number(row.sortOrder) : 0,
          status: row.status ? Number(row.status) : 1,
          isDeleted: 0,
        };
        await post(url, payload);
        imported++;
      }
      success(
        isCn ? "导入成功" : "Import Successful",
        isCn ? `已导入 ${imported} 条记录` : `Imported ${imported} records`,
      );
      loadData();
      return true;
    } catch (err) {
      console.error("[ModelType] Failed to import:", err);
      error(
        isCn ? "导入失败" : "Import Failed",
        isCn ? "无法导入模型类型数据" : "Failed to import model type data",
      );
      return false;
    }
  };
  const formFields: FieldDef[] = [
    {
      key: "code",
      label: isCn ? "类型编码" : "Type Code",
      labelEn: "Type Code",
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
      key: "description",
      label: isCn ? "描述" : "Description",
      labelEn: "Description",
      type: "textarea",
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
  const handleEdit = (item: ModelTypeDict) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        const url = API_PATHS.systemDictModelType.add;
        const payload = {
          code: values.code,
          name: values.name,
          nameEn: values.nameEn,
          description: values.description || null,
          descriptionEn: null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        };
        await post(url, payload);
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "模型类型已创建" : "Model type has been created",
        );
      } else if (editingItem) {
        const url = API_PATHS.systemDictModelType.byId(editingItem.id);
        const payload = {
          id: editingItem.id,
          code: editingItem.code,
          name: values.name,
          nameEn: values.nameEn,
          description: values.description || null,
          descriptionEn: editingItem.descriptionEn || null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        };
        await put(url, payload);
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "模型类型已更新" : "Model type has been updated",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("[ModelType] Failed to save:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存模型类型" : "Failed to save model type",
      );
      return false;
    }
  };
  const getTypeBadge = (code: string) => {
    const colors: Record<string, string> = {
      chat: "bg-blue-500/10 text-blue-500",
      image: "bg-green-500/10 text-green-500",
      video: "bg-purple-500/10 text-purple-500",
      audio: "bg-orange-500/10 text-orange-500",
    };
    return colors[code] || "bg-gray-500/10 text-gray-500";
  };
  const columns = [
    { key: "id", title: "ID", sortable: true },
    {
      key: "code",
      title: isCn ? "类型编码" : "Type Code",
      sortable: true,
      render: (item: ModelTypeDict) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">{item.code}</code>
      ),
    },
    {
      key: "name",
      title: isCn ? "中文名称" : "Name (CN)",
      sortable: true,
      render: (item: ModelTypeDict) => (
        <span className="font-medium">{item.name}</span>
      ),
    },
    {
      key: "nameEn",
      title: isCn ? "英文名称" : "Name (EN)",
      sortable: true,
      render: (item: ModelTypeDict) => item.nameEn,
    },
    {
      key: "description",
      title: isCn ? "描述" : "Description",
      render: (item: ModelTypeDict) =>
        item.description ? (
          <span className="text-xs text-muted-foreground">
            {isCn ? item.description : item.descriptionEn || item.description}
          </span>
        ) : (
          "-"
        ),
    },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order", sortable: true },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: ModelTypeDict) => (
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
      render: (item: ModelTypeDict) => (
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
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "模型类型字典" : "Model Type Dictionary"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredTypes}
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
        createLabel={isCn ? "新增类型" : "Add Type"}
        createLabelEn="Add Type"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? isCn
              ? "新增模型类型"
              : "Add Model Type"
            : isCn
              ? "编辑模型类型"
              : "Edit Model Type"
        }
        titleEn={modalMode === "create" ? "Add Model Type" : "Edit Model Type"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      <PupopModalWindow
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={isCn ? "导入模型类型" : "Import Model Types"}
        titleEn="Import Model Types"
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
