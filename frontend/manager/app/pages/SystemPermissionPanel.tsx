"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, post, put, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import PupopModalWindow, { FieldDef } from "../components/PupopModalWindow";
import { Plus, Trash2, Edit, Download, Upload } from "lucide-react";
interface SystemPermissionCode {
  id: number;
  code: string;
  name: string;
  nameEn?: string;
  module: string;
  type: string;
  description?: string;
  descriptionEn?: string;
  sortOrder: number;
  status: number;
  createTime: string;
}
const IMPORT_COLUMNS = [
  { key: "code", label: "code", example: "system:user:list" },
  { key: "name", label: "name", example: "User List" },
  { key: "nameEn", label: "nameEn", example: "User List" },
  { key: "module", label: "module", example: "system" },
  { key: "type", label: "type", example: "api" },
  { key: "description", label: "description", example: "Query users" },
  { key: "sortOrder", label: "sortOrder", example: "1" },
  { key: "status", label: "status", example: "1" },
];
export default function SystemPermissionPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [permissions, setPermissions] = useState<SystemPermissionCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<SystemPermissionCode | null>(
    null,
  );
  const [importOpen, setImportOpen] = useState(false);
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<SystemPermissionCode[]>(
        API_PATHS.systemPermissionCode.list,
      );
      if (result) {
        setPermissions(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load permissions:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [page, pageSize]);
  const handleDelete = async (id: number) => {
    if (
      !confirm(
        isCn ? "确定删除该权限吗？" : "Are you sure to delete this permission?",
      )
    )
      return;
    try {
      await del(API_PATHS.systemPermissionCode.byId(id));
      loadData();
    } catch (error) {
      console.error("Failed to delete permission:", error);
    }
  };
  const handleExport = () => {
    const header =
      "id,code,name,nameEn,module,type,description,sortOrder,status,createTime";
    const rows = permissions.map((p) =>
      [
        p.id,
        p.code,
        p.name,
        p.nameEn || "",
        p.module,
        p.type,
        p.description || "",
        p.sortOrder,
        p.status,
        p.createTime || "",
      ].join(","),
    );
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "system_permissions.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  const formFields: FieldDef[] = [
    {
      key: "code",
      label: isCn ? "权限编码" : "Permission Code",
      labelEn: "Permission Code",
      required: true,
      disabled: modalMode === "edit",
    },
    {
      key: "name",
      label: isCn ? "权限名称" : "Permission Name",
      labelEn: "Permission Name",
      required: true,
    },
    {
      key: "nameEn",
      label: isCn ? "英文名称" : "Name (EN)",
      labelEn: "Name (EN)",
    },
    {
      key: "module",
      label: isCn ? "模块" : "Module",
      labelEn: "Module",
      required: true,
    },
    {
      key: "type",
      label: isCn ? "类型" : "Type",
      labelEn: "Type",
      type: "select",
      required: true,
      options: [
        { value: "menu", label: isCn ? "菜单" : "Menu", labelEn: "Menu" },
        { value: "api", label: isCn ? "接口" : "API", labelEn: "API" },
        { value: "button", label: isCn ? "按钮" : "Button", labelEn: "Button" },
        { value: "data", label: isCn ? "数据" : "Data", labelEn: "Data" },
      ],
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
  const handleEdit = (item: SystemPermissionCode) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        await post(API_PATHS.systemPermissionCode.list, {
          code: values.code,
          name: values.name,
          nameEn: values.nameEn || null,
          module: values.module,
          type: values.type,
          description: values.description || null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
      } else if (editingItem) {
        await put(API_PATHS.systemPermissionCode.byId(editingItem.id), {
          id: editingItem.id,
          code: editingItem.code,
          name: values.name,
          nameEn: values.nameEn || null,
          module: values.module,
          type: values.type,
          description: values.description || null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
      }
      loadData();
      return true;
    } catch (error) {
      console.error("Failed to save permission:", error);
      return false;
    }
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      for (const row of rows) {
        if (!row.code || !row.name || !row.module) continue;
        await post(API_PATHS.systemPermissionCode.list, {
          code: row.code,
          name: row.name,
          nameEn: row.nameEn || null,
          module: row.module,
          type: row.type || "api",
          description: row.description || null,
          sortOrder: row.sortOrder ? Number(row.sortOrder) : 0,
          status: row.status ? Number(row.status) : 1,
          isDeleted: 0,
        });
      }
      loadData();
      return true;
    } catch (error) {
      console.error("Failed to import permissions:", error);
      return false;
    }
  };
  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      menu: "bg-blue-500/10 text-blue-500",
      api: "bg-green-500/10 text-green-500",
      button: "bg-orange-500/10 text-orange-500",
      data: "bg-purple-500/10 text-purple-500",
    };
    return colors[type] || "bg-gray-500/10 text-gray-500";
  };
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "code",
      title: isCn ? "权限编码" : "Permission Code",
      render: (item: SystemPermissionCode) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">{item.code}</code>
      ),
    },
    {
      key: "name",
      title: isCn ? "权限名称" : "Permission Name",
      render: (item: SystemPermissionCode) => (
        <div>
          <div className="font-medium">
            {isCn ? item.name : item.nameEn || item.name}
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
      key: "module",
      title: isCn ? "模块" : "Module",
      render: (item: SystemPermissionCode) => (
        <span className="px-2 py-1 bg-muted rounded text-xs">
          {item.module}
        </span>
      ),
    },
    {
      key: "type",
      title: isCn ? "类型" : "Type",
      render: (item: SystemPermissionCode) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getTypeBadge(item.type)}`}
        >
          {item.type}
        </span>
      ),
    },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order" },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: SystemPermissionCode) => (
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
      render: (item: SystemPermissionCode) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleEdit(item)}
            className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
            title={isCn ? "编辑" : "Edit"}
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleDelete(item.id)}
            className="p-1.5 rounded-md border border-border hover:bg-muted hover:text-red-500 transition-colors"
            title={isCn ? "删除" : "Delete"}
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">
          {isCn ? "权限管理" : "Permission Management"}
        </h1>
        <div className="flex items-center gap-2">
          <button
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
          >
            <Download className="w-4 h-4" />
            {isCn ? "导出" : "Export"}
          </button>
          <button
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-2 px-4 py-2 border border-border rounded-lg text-sm font-medium hover:bg-muted transition-colors"
          >
            <Upload className="w-4 h-4" />
            {isCn ? "导入" : "Import"}
          </button>
          <button
            onClick={handleCreate}
            className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors"
          >
            <Plus className="w-4 h-4" />
            {isCn ? "新增权限" : "Add Permission"}
          </button>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={permissions}
        loading={loading}
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        emptyText={isCn ? "暂无数据" : "No data"}
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? isCn
              ? "新增权限"
              : "Add Permission"
            : isCn
              ? "编辑权限"
              : "Edit Permission"
        }
        titleEn={modalMode === "create" ? "Add Permission" : "Edit Permission"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      <PupopModalWindow
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={isCn ? "导入权限" : "Import Permissions"}
        titleEn="Import Permissions"
        fields={[]}
        onSubmit={async () => true}
        showImport={true}
        importColumns={IMPORT_COLUMNS}
        onImport={handleImport}
        submitText={isCn ? "关闭" : "Close"}
        submitTextEn="Close"
      />
    </div>
  );
}
