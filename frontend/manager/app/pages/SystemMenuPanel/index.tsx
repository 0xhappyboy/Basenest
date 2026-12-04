"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../../providers/I18nProvider";
import { get, post, put, del } from "../../api/client";
import { API_PATHS } from "../../api/paths";
import DataTable from "../../components/DataTable";
import PupopModalWindow, { FieldDef } from "../../components/PupopModalWindow";
import { useConfirmDialog } from "../../components/ConfirmDialog";
import { useToast } from "../../components/Toast";
import { Edit, Trash2, X } from "lucide-react";
import { getMenuIcon, MENU_ICONS } from "./menuIcons";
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
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [menus, setMenus] = useState<SystemMenu[]>([]);
  const [filteredMenus, setFilteredMenus] = useState<SystemMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<SystemMenu | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [iconPickerOpen, setIconPickerOpen] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState<string>("");
  const [selectedRowKeys, setSelectedRowKeys] = useState<(number | string)[]>(
    [],
  );
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  // Search values
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    level: "",
    visible: "",
    status: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<SystemMenu[]>(API_PATHS.systemMenu.list);
      if (result) {
        setMenus(result);
        setTotal(result.length);
      }
    } catch (err) {
      console.error("Failed to load menus:", err);
      error(
        isCn ? "加载失败" : "Load Failed",
        isCn ? "无法加载菜单列表" : "Failed to load menu list",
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
  // Filter menus based on search criteria
  useEffect(() => {
    let filtered = [...menus];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (m) =>
          m.code.toLowerCase().includes(keyword) ||
          m.name.toLowerCase().includes(keyword) ||
          m.nameEn?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.level) {
      filtered = filtered.filter((m) => m.level === Number(searchValues.level));
    }
    if (searchValues.visible) {
      filtered = filtered.filter(
        (m) => m.visible === Number(searchValues.visible),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (m) => m.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredMenus(filtered);
    setTotal(filtered.length);
  }, [menus, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:menu";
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
      level: "",
      visible: "",
      status: "",
    });
    setPage(1);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除菜单" : "Delete Menu",
      titleEn: "Delete Menu",
      message: isCn
        ? "确定要删除该菜单吗？"
        : "Are you sure you want to delete this menu?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemMenu.byId(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "菜单已删除" : "Menu has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete menu:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除菜单" : "Failed to delete menu",
      );
    }
  };
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    const confirmed = await confirm({
      title: isCn ? "批量删除" : "Batch Delete",
      titleEn: "Batch Delete",
      message: isCn
        ? `确定要删除选中的 ${selectedRowKeys.length} 个菜单吗？`
        : `Are you sure you want to delete ${selectedRowKeys.length} selected menus?`,
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      for (const id of selectedRowKeys) {
        await del(API_PATHS.systemMenu.byId(Number(id)));
      }
      success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? `已删除 ${selectedRowKeys.length} 个菜单`
          : `Deleted ${selectedRowKeys.length} menus`,
      );
      setSelectedRowKeys([]);
      loadData();
    } catch (err) {
      console.error("Failed to batch delete menus:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除菜单" : "Failed to delete menus",
      );
    }
  };
  const handleExport = (
    selectedOnly: boolean,
    selectedKeys: (number | string)[],
  ) => {
    const header =
      "id,parentId,level,name,nameEn,code,icon,permission,sortOrder,visible,status,createTime";
    let dataToExport: SystemMenu[];
    if (selectedOnly && selectedKeys.length > 0) {
      dataToExport = filteredMenus.filter((m) => selectedKeys.includes(m.id));
    } else {
      dataToExport = filteredMenus;
    }
    const rows = dataToExport.map((m) =>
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
    const exportMessage =
      selectedOnly && selectedKeys.length > 0
        ? isCn
          ? `已导出选中的 ${dataToExport.length} 条菜单数据`
          : `Exported ${dataToExport.length} selected menus`
        : isCn
          ? `已导出 ${dataToExport.length} 条菜单数据`
          : `Exported ${dataToExport.length} menus`;
    success(isCn ? "导出成功" : "Exported", exportMessage);
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      let imported = 0;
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
        imported++;
      }
      success(
        isCn ? "导入成功" : "Import Successful",
        isCn ? `已导入 ${imported} 条记录` : `Imported ${imported} records`,
      );
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to import menus:", err);
      error(
        isCn ? "导入失败" : "Import Failed",
        isCn ? "无法导入菜单数据" : "Failed to import menu data",
      );
      return false;
    }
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
      key: "sortOrder",
      label: isCn ? "排序" : "Sort Order",
      labelEn: "Sort Order",
      type: "number",
    },
    {
      key: "permission",
      label: isCn ? "权限标识" : "Permission",
      labelEn: "Permission",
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
    setSelectedIcon("");
    setModalOpen(true);
  };
  const handleEdit = (item: SystemMenu) => {
    setModalMode("edit");
    setEditingItem(item);
    setSelectedIcon(item.icon || "");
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
          icon: selectedIcon || null,
          permission: values.permission || null,
          sortOrder: Number(values.sortOrder) || 0,
          visible: Number(values.visible),
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "菜单已创建" : "Menu has been created",
        );
      } else if (editingItem) {
        await put(API_PATHS.systemMenu.byId(editingItem.id), {
          id: editingItem.id,
          parentId: parentId,
          level: level,
          name: values.name,
          nameEn: values.nameEn || null,
          code: editingItem.code,
          icon: selectedIcon || null,
          permission: values.permission || null,
          sortOrder: Number(values.sortOrder) || 0,
          visible: Number(values.visible),
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "菜单已更新" : "Menu has been updated",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save menu:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存菜单" : "Failed to save menu",
      );
      return false;
    }
  };
  const getParentName = (parentId: number) => {
    if (parentId === 0) return isCn ? "根目录" : "Root";
    const parent = menus.find((m) => m.id === parentId);
    return parent ? (isCn ? parent.name : parent.nameEn || parent.name) : "-";
  };
  const renderIconCell = (item: SystemMenu) => {
    const IconComponent = getMenuIcon(item.icon);
    if (!IconComponent) return "-";
    return (
      <div className="flex items-center gap-2">
        <IconComponent className="w-4 h-4 text-muted-foreground" />
        <span className="text-xs text-muted-foreground">{item.icon}</span>
      </div>
    );
  };
  const columns = [
    { key: "id", title: "ID", sortable: true },
    {
      key: "name",
      title: isCn ? "菜单名称" : "Menu Name",
      sortable: true,
      render: (item: SystemMenu) => (
        <div style={{ paddingLeft: (item.level - 1) * 16 }}>
          <span className="font-medium">
            {isCn ? item.name : item.nameEn || item.name}
          </span>
        </div>
      ),
    },
    { key: "code", title: isCn ? "菜单编码" : "Menu Code", sortable: true },
    {
      key: "parentId",
      title: isCn ? "父级菜单" : "Parent Menu",
      render: (item: SystemMenu) => getParentName(item.parentId),
    },
    { key: "level", title: isCn ? "层级" : "Level", sortable: true },
    {
      key: "icon",
      title: isCn ? "图标" : "Icon",
      render: renderIconCell,
    },
    {
      key: "permission",
      title: isCn ? "权限标识" : "Permission",
      render: (item: SystemMenu) => item.permission || "-",
    },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order", sortable: true },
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
      key: "level",
      placeholder: isCn ? "层级" : "Level",
      placeholderEn: "Level",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "一级" : "Level 1", labelEn: "Level 1" },
        { value: "2", label: isCn ? "二级" : "Level 2", labelEn: "Level 2" },
        { value: "3", label: isCn ? "三级" : "Level 3", labelEn: "Level 3" },
      ],
      width: "w-24",
    },
    {
      key: "visible",
      placeholder: isCn ? "可见" : "Visible",
      placeholderEn: "Visible",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "显示" : "Show", labelEn: "Show" },
        { value: "0", label: isCn ? "隐藏" : "Hide", labelEn: "Hide" },
      ],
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
        {isCn ? "菜单管理" : "Menu Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredMenus}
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
        createLabel={isCn ? "新增菜单" : "Add Menu"}
        createLabelEn="Add Menu"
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
      >
        <div className="col-span-3 mt-3">
          <label className="block text-xs font-medium text-muted-foreground mb-2">
            {isCn ? "图标" : "Icon"}
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIconPickerOpen(true)}
              className="flex items-center gap-2 px-3 py-2 text-sm bg-muted/50 border border-border rounded-lg hover:bg-muted transition-colors"
            >
              {selectedIcon ? (
                <>
                  {(() => {
                    const IconComp = getMenuIcon(selectedIcon);
                    return IconComp ? <IconComp className="w-4 h-4" /> : null;
                  })()}
                  <span>{selectedIcon}</span>
                </>
              ) : (
                <span className="text-muted-foreground">
                  {isCn ? "选择图标" : "Select Icon"}
                </span>
              )}
            </button>
            {selectedIcon && (
              <button
                type="button"
                onClick={() => setSelectedIcon("")}
                className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </PupopModalWindow>
      {iconPickerOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setIconPickerOpen(false)}
          />
          <div className="relative bg-background border border-border rounded-xl shadow-xl w-full max-w-2xl mx-4">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h3 className="text-sm font-semibold text-foreground">
                {isCn ? "选择图标" : "Select Icon"}
              </h3>
              <button
                onClick={() => setIconPickerOpen(false)}
                className="p-1 rounded-md hover:bg-muted transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-3 max-h-80 overflow-y-auto icon-picker-scrollbar">
              <div className="grid grid-cols-10 gap-1">
                {Object.entries(MENU_ICONS).map(
                  ([key, { icon: Icon, label }]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setSelectedIcon(key);
                        setIconPickerOpen(false);
                      }}
                      className={`flex flex-col items-center justify-center p-1.5 rounded border transition-colors ${
                        selectedIcon === key
                          ? "border-foreground bg-foreground/10"
                          : "border-border hover:bg-muted"
                      }`}
                      title={label}
                    >
                      <Icon className="w-4 h-4 mb-0.5" />
                      <span className="text-[8px] text-muted-foreground truncate w-full text-center leading-tight">
                        {label}
                      </span>
                    </button>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      )}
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
      {confirmDialog}
      {toastContainer}
      <style jsx>{`
        .icon-picker-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .icon-picker-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .icon-picker-scrollbar::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 5px;
        }
        .icon-picker-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--muted-foreground);
        }
      `}</style>
    </div>
  );
}
