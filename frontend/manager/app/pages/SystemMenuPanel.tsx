"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, post, put, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import PupopModalWindow, { FieldDef } from "../components/PupopModalWindow";
import { Plus, Trash2, Edit, Download, Upload } from "lucide-react";
interface SystemMenu {
  id: number;
  parentId: number;
  level: number;
  name: string;
  nameEn?: string;
  code: string;
  icon?: string;
  permission?: string;
  sortOrder: number;
  visible: number;
  status: number;
  createTime: string;
}
const ICON_OPTIONS = [
  { value: "", label: "None", labelEn: "None" },
  { value: "UserOutlined", label: "User", labelEn: "User" },
  { value: "TeamOutlined", label: "Team", labelEn: "Team" },
  { value: "SafetyOutlined", label: "Safety", labelEn: "Safety" },
  { value: "MenuOutlined", label: "Menu", labelEn: "Menu" },
  { value: "SettingOutlined", label: "Setting", labelEn: "Setting" },
  { value: "BuildingOutlined", label: "Building", labelEn: "Building" },
  { value: "BriefcaseOutlined", label: "Briefcase", labelEn: "Briefcase" },
  { value: "ShopOutlined", label: "Shop", labelEn: "Shop" },
  { value: "AppstoreOutlined", label: "Appstore", labelEn: "Appstore" },
  { value: "DollarOutlined", label: "Dollar", labelEn: "Dollar" },
  { value: "CalculatorOutlined", label: "Calculator", labelEn: "Calculator" },
  { value: "MoneyOutlined", label: "Money", labelEn: "Money" },
  { value: "SwapOutlined", label: "Swap", labelEn: "Swap" },
  { value: "FileTextOutlined", label: "FileText", labelEn: "FileText" },
  { value: "PercentageOutlined", label: "Percentage", labelEn: "Percentage" },
  { value: "CloudOutlined", label: "Cloud", labelEn: "Cloud" },
  { value: "BarChartOutlined", label: "BarChart", labelEn: "BarChart" },
  { value: "CrownOutlined", label: "Crown", labelEn: "Crown" },
];
const IMPORT_COLUMNS = [
  { key: "name", label: "name", example: "User Management" },
  { key: "nameEn", label: "nameEn", example: "User Management" },
  { key: "code", label: "code", example: "system:user:list" },
  { key: "parentId", label: "parentId", example: "10" },
  { key: "level", label: "level", example: "2" },
  { key: "icon", label: "icon", example: "UserOutlined" },
  { key: "permission", label: "permission", example: "system:user:list" },
  { key: "sortOrder", label: "sortOrder", example: "1" },
  { key: "visible", label: "visible", example: "1" },
  { key: "status", label: "status", example: "1" },
];
export default function SystemMenuPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [menus, setMenus] = useState<SystemMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<SystemMenu | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<SystemMenu[]>(API_PATHS.systemMenu.list);
      if (result) {
        setMenus(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load menus:", error);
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
        isCn ? "确定删除该菜单吗？" : "Are you sure to delete this menu?",
      )
    )
      return;
    try {
      await del(API_PATHS.systemMenu.byId(id));
      loadData();
    } catch (error) {
      console.error("Failed to delete menu:", error);
    }
  };
  const handleExport = () => {
    const header =
      "id,parentId,level,name,nameEn,code,icon,permission,sortOrder,visible,status,createTime";
    const rows = menus.map((m) =>
      [
        m.id,
        m.parentId,
        m.level,
        m.name,
        m.nameEn || "",
        m.code,
        m.icon || "",
        m.permission || "",
        m.sortOrder,
        m.visible,
        m.status,
        m.createTime || "",
      ].join(","),
    );
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "system_menus.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  const parentMenuOptions = [
    { value: 0, label: isCn ? "根目录" : "Root", labelEn: "Root" },
    ...menus
      .filter((m) => m.level === 1)
      .map((m) => ({
        value: m.id,
        label: `${m.name} (${m.code})`,
        labelEn: `${m.nameEn || m.name} (${m.code})`,
      })),
  ];
  const formFields: FieldDef[] = [
    {
      key: "name",
      label: isCn ? "菜单名称" : "Menu Name",
      labelEn: "Menu Name",
      required: true,
    },
    {
      key: "nameEn",
      label: isCn ? "英文名称" : "Name (EN)",
      labelEn: "Name (EN)",
    },
    {
      key: "code",
      label: isCn ? "菜单编码" : "Menu Code",
      labelEn: "Menu Code",
      required: true,
      disabled: modalMode === "edit",
    },
    {
      key: "parentId",
      label: isCn ? "父级菜单" : "Parent Menu",
      labelEn: "Parent Menu",
      type: "select",
      required: true,
      options: parentMenuOptions.map((o) => ({
        value: o.value,
        label: o.label,
        labelEn: o.labelEn,
      })),
    },
    {
      key: "level",
      label: isCn ? "显示层级" : "Level",
      labelEn: "Level",
      type: "select",
      required: true,
      options: [
        { value: 1, label: isCn ? "一级菜单" : "Level 1", labelEn: "Level 1" },
        { value: 2, label: isCn ? "二级菜单" : "Level 2", labelEn: "Level 2" },
        { value: 3, label: isCn ? "三级菜单" : "Level 3", labelEn: "Level 3" },
      ],
    },
    {
      key: "icon",
      label: isCn ? "图标" : "Icon",
      labelEn: "Icon",
      type: "select",
      options: ICON_OPTIONS.map((o) => ({
        value: o.value,
        label: o.label,
        labelEn: o.labelEn,
      })),
    },
    {
      key: "permission",
      label: isCn ? "权限标识" : "Permission",
      labelEn: "Permission",
    },
    {
      key: "sortOrder",
      label: isCn ? "排序" : "Sort Order",
      labelEn: "Sort Order",
      type: "number",
    },
    {
      key: "visible",
      label: isCn ? "是否显示" : "Visible",
      labelEn: "Visible",
      type: "select",
      required: true,
      options: [
        { value: 1, label: isCn ? "显示" : "Show", labelEn: "Show" },
        { value: 0, label: isCn ? "隐藏" : "Hide", labelEn: "Hide" },
      ],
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
  const handleEdit = (item: SystemMenu) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      const parentId = Number(values.parentId);
      const level = Number(values.level);
      if (modalMode === "create") {
        await post(API_PATHS.systemMenu.list, {
          parentId: parentId,
          level: level,
          name: values.name,
          nameEn: values.nameEn || null,
          code: values.code,
          icon: values.icon || null,
          permission: values.permission || null,
          sortOrder: Number(values.sortOrder) || 0,
          visible: Number(values.visible),
          status: Number(values.status),
          isDeleted: 0,
        });
      } else if (editingItem) {
        await put(API_PATHS.systemMenu.byId(editingItem.id), {
          id: editingItem.id,
          parentId: parentId,
          level: level,
          name: values.name,
          nameEn: values.nameEn || null,
          code: editingItem.code,
          icon: values.icon || null,
          permission: values.permission || null,
          sortOrder: Number(values.sortOrder) || 0,
          visible: Number(values.visible),
          status: Number(values.status),
          isDeleted: 0,
        });
      }
      loadData();
      return true;
    } catch (error) {
      console.error("Failed to save menu:", error);
      return false;
    }
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      for (const row of rows) {
        if (!row.name || !row.code) continue;
        await post(API_PATHS.systemMenu.list, {
          parentId: row.parentId ? Number(row.parentId) : 0,
          level: row.level ? Number(row.level) : 1,
          name: row.name,
          nameEn: row.nameEn || null,
          code: row.code,
          icon: row.icon || null,
          permission: row.permission || null,
          sortOrder: row.sortOrder ? Number(row.sortOrder) : 0,
          visible: row.visible ? Number(row.visible) : 1,
          status: row.status ? Number(row.status) : 1,
          isDeleted: 0,
        });
      }
      loadData();
      return true;
    } catch (error) {
      console.error("Failed to import menus:", error);
      return false;
    }
  };
  const getParentName = (parentId: number) => {
    if (parentId === 0) return isCn ? "根目录" : "Root";
    const parent = menus.find((m) => m.id === parentId);
    return parent ? (isCn ? parent.name : parent.nameEn || parent.name) : "-";
  };
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "name",
      title: isCn ? "菜单名称" : "Menu Name",
      render: (item: SystemMenu) => (
        <div style={{ paddingLeft: (item.level - 1) * 16 }}>
          <span className="font-medium">
            {isCn ? item.name : item.nameEn || item.name}
          </span>
        </div>
      ),
    },
    { key: "code", title: isCn ? "菜单编码" : "Menu Code" },
    {
      key: "parentId",
      title: isCn ? "父级菜单" : "Parent Menu",
      render: (item: SystemMenu) => getParentName(item.parentId),
    },
    { key: "level", title: isCn ? "层级" : "Level" },
    {
      key: "icon",
      title: isCn ? "图标" : "Icon",
      render: (item: SystemMenu) => item.icon || "-",
    },
    {
      key: "permission",
      title: isCn ? "权限标识" : "Permission",
      render: (item: SystemMenu) => item.permission || "-",
    },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order" },
    {
      key: "visible",
      title: isCn ? "可见" : "Visible",
      render: (item: SystemMenu) =>
        item.visible === 1 ? (isCn ? "显示" : "Show") : isCn ? "隐藏" : "Hide",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: SystemMenu) => (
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
      render: (item: SystemMenu) => (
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
          {isCn ? "菜单管理" : "Menu Management"}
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
            {isCn ? "新增菜单" : "Add Menu"}
          </button>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={menus}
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
              ? "新增菜单"
              : "Add Menu"
            : isCn
              ? "编辑菜单"
              : "Edit Menu"
        }
        titleEn={modalMode === "create" ? "Add Menu" : "Edit Menu"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      <PupopModalWindow
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={isCn ? "导入菜单" : "Import Menus"}
        titleEn="Import Menus"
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
