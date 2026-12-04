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
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [permissions, setPermissions] = useState<SystemPermissionCode[]>([]);
  const [filteredPermissions, setFilteredPermissions] = useState<
    SystemPermissionCode[]
  >([]);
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
  const [selectedRowKeys, setSelectedRowKeys] = useState<(number | string)[]>(
    [],
  );
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  // Search values
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    systemType: "",
    module: "",
    resource: "",
    operation: "",
    type: "",
  });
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
    } catch (err) {
      console.error("Failed to load permissions:", err);
      error(
        isCn ? "加载失败" : "Load Failed",
        isCn ? "无法加载权限列表" : "Failed to load permission list",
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
  // Filter permissions based on search criteria
  useEffect(() => {
    let filtered = [...permissions];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.code.toLowerCase().includes(keyword) ||
          p.name.toLowerCase().includes(keyword) ||
          p.nameEn?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.systemType) {
      filtered = filtered.filter((p) =>
        p.code.startsWith(searchValues.systemType),
      );
    }
    if (searchValues.module) {
      filtered = filtered.filter((p) => {
        const parts = p.code.split(":");
        return parts.length >= 2 && parts[1] === searchValues.module;
      });
    }
    if (searchValues.resource) {
      filtered = filtered.filter((p) => {
        const parts = p.code.split(":");
        return parts.length >= 3 && parts[2] === searchValues.resource;
      });
    }
    if (searchValues.operation) {
      filtered = filtered.filter((p) => {
        const parts = p.code.split(":");
        return parts.length >= 4 && parts[3] === searchValues.operation;
      });
    }
    if (searchValues.type) {
      filtered = filtered.filter((p) => p.type === searchValues.type);
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredPermissions(filtered);
    setTotal(filtered.length);
  }, [permissions, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:permission";
    return userPermissions.has(`${basePerm}:${operation}`);
  };
  // Extract unique values for dropdown options
  const systemTypes = Array.from(
    new Set(permissions.map((p) => p.code.split(":")[0])),
  ).filter(Boolean);
  const modules = Array.from(
    new Set(
      permissions
        .filter(
          (p) =>
            !searchValues.systemType ||
            p.code.startsWith(searchValues.systemType),
        )
        .map((p) => p.code.split(":")[1]),
    ),
  ).filter(Boolean);
  const resources = Array.from(
    new Set(
      permissions
        .filter((p) => {
          const parts = p.code.split(":");
          return (
            parts.length >= 2 &&
            (!searchValues.module || parts[1] === searchValues.module)
          );
        })
        .map((p) => p.code.split(":")[2]),
    ),
  ).filter(Boolean);
  const operations = Array.from(
    new Set(
      permissions
        .filter((p) => {
          const parts = p.code.split(":");
          return (
            parts.length >= 3 &&
            (!searchValues.resource || parts[2] === searchValues.resource)
          );
        })
        .map((p) => p.code.split(":")[3]),
    ),
  ).filter(Boolean);
  const types = Array.from(new Set(permissions.map((p) => p.type))).filter(
    Boolean,
  );
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => {
    setPage(1);
  };
  const handleReset = () => {
    setSearchValues({
      keyword: "",
      systemType: "",
      module: "",
      resource: "",
      operation: "",
      type: "",
    });
    setPage(1);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除权限" : "Delete Permission",
      titleEn: "Delete Permission",
      message: isCn
        ? "确定要删除该权限吗？"
        : "Are you sure you want to delete this permission?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemPermissionCode.byId(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "权限已删除" : "Permission has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete permission:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除权限" : "Failed to delete permission",
      );
    }
  };
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    const confirmed = await confirm({
      title: isCn ? "批量删除" : "Batch Delete",
      titleEn: "Batch Delete",
      message: isCn
        ? `确定要删除选中的 ${selectedRowKeys.length} 个权限吗？`
        : `Are you sure you want to delete ${selectedRowKeys.length} selected permissions?`,
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      for (const id of selectedRowKeys) {
        await del(API_PATHS.systemPermissionCode.byId(Number(id)));
      }
      success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? `已删除 ${selectedRowKeys.length} 个权限`
          : `Deleted ${selectedRowKeys.length} permissions`,
      );
      setSelectedRowKeys([]);
      loadData();
    } catch (err) {
      console.error("Failed to batch delete permissions:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除权限" : "Failed to delete permissions",
      );
    }
  };
  const handleExport = (
    selectedOnly: boolean,
    selectedKeys: (number | string)[],
  ) => {
    const header =
      "id,code,name,nameEn,module,type,description,sortOrder,status,createTime";
    let dataToExport: SystemPermissionCode[];
    if (selectedOnly && selectedKeys.length > 0) {
      // Export only selected items
      dataToExport = filteredPermissions.filter((p) =>
        selectedKeys.includes(p.id),
      );
    } else {
      // Export all filtered data
      dataToExport = filteredPermissions;
    }
    const rows = dataToExport.map((p) =>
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
    const exportMessage =
      selectedOnly && selectedKeys.length > 0
        ? isCn
          ? `已导出选中的 ${dataToExport.length} 条权限数据`
          : `Exported ${dataToExport.length} selected permissions`
        : isCn
          ? `已导出 ${dataToExport.length} 条权限数据`
          : `Exported ${dataToExport.length} permissions`;
    success(isCn ? "导出成功" : "Exported", exportMessage);
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      let imported = 0;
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
        imported++;
      }
      success(
        isCn ? "导入成功" : "Import Successful",
        isCn ? `已导入 ${imported} 条记录` : `Imported ${imported} records`,
      );
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to import permissions:", err);
      error(
        isCn ? "导入失败" : "Import Failed",
        isCn ? "无法导入权限数据" : "Failed to import permission data",
      );
      return false;
    }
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
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "权限已创建" : "Permission has been created",
        );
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
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "权限已更新" : "Permission has been updated",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save permission:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存权限" : "Failed to save permission",
      );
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
    { key: "id", title: "ID", sortable: true },
    {
      key: "code",
      title: isCn ? "权限编码" : "Permission Code",
      sortable: true,
      render: (item: SystemPermissionCode) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">{item.code}</code>
      ),
    },
    {
      key: "name",
      title: isCn ? "权限名称" : "Permission Name",
      sortable: true,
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
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order", sortable: true },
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
      key: "systemType",
      placeholder: isCn ? "系统类型" : "System Type",
      placeholderEn: "System Type",
      type: "select" as const,
      options: systemTypes.map((t) => ({ value: t, label: t, labelEn: t })),
      width: "w-28",
    },
    {
      key: "module",
      placeholder: isCn ? "模块" : "Module",
      placeholderEn: "Module",
      type: "select" as const,
      options: modules.map((m) => ({ value: m, label: m, labelEn: m })),
      width: "w-32",
    },
    {
      key: "resource",
      placeholder: isCn ? "资源" : "Resource",
      placeholderEn: "Resource",
      type: "select" as const,
      options: resources.map((r) => ({ value: r, label: r, labelEn: r })),
      width: "w-28",
    },
    {
      key: "operation",
      placeholder: isCn ? "操作" : "Operation",
      placeholderEn: "Operation",
      type: "select" as const,
      options: operations.map((o) => ({ value: o, label: o, labelEn: o })),
      width: "w-24",
    },
    {
      key: "type",
      placeholder: isCn ? "类型" : "Type",
      placeholderEn: "Type",
      type: "select" as const,
      options: types.map((t) => ({ value: t, label: t, labelEn: t })),
      width: "w-24",
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "权限管理" : "Permission Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredPermissions}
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
        createLabel={isCn ? "新增权限" : "Add Permission"}
        createLabelEn="Add Permission"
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
      {confirmDialog}
      {toastContainer}
    </div>
  );
}
