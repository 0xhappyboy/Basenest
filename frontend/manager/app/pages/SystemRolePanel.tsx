"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, post, put, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import PupopModalWindow, { FieldDef } from "../components/PupopModalWindow";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { Edit, Trash2, Key, ChevronDown, ChevronRight } from "lucide-react";
interface SystemRole {
  id: number;
  name: string;
  nameEn?: string;
  code: string;
  description?: string;
  descriptionEn?: string;
  sortOrder: number;
  status: number;
  createTime: string;
}
interface PermissionCode {
  id: number;
  code: string;
  name: string;
  nameEn?: string;
  module: string;
  type: string;
}
interface MenuNode {
  id: number;
  parentId: number;
  level: number;
  name: string;
  nameEn?: string;
  code: string;
  icon?: string;
  permission?: string;
  sortOrder: number;
  children?: MenuNode[];
}
const IMPORT_COLUMNS = [
  { key: "name", label: "name", example: "Admin" },
  { key: "nameEn", label: "nameEn", example: "Admin" },
  { key: "code", label: "code", example: "ADMIN" },
  { key: "description", label: "description", example: "Administrator role" },
  { key: "sortOrder", label: "sortOrder", example: "1" },
  { key: "status", label: "status", example: "1" },
];
const CRUD_OPERATIONS = [
  { key: "list", label: "查", labelEn: "Query" },
  { key: "create", label: "增", labelEn: "Create" },
  { key: "update", label: "改", labelEn: "Update" },
  { key: "delete", label: "删", labelEn: "Delete" },
];
export default function SystemRolePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [roles, setRoles] = useState<SystemRole[]>([]);
  const [filteredRoles, setFilteredRoles] = useState<SystemRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<SystemRole | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<(number | string)[]>(
    [],
  );
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  const [permModalOpen, setPermModalOpen] = useState(false);
  const [permRole, setPermRole] = useState<SystemRole | null>(null);
  const [allPermissions, setAllPermissions] = useState<PermissionCode[]>([]);
  const [menuTree, setMenuTree] = useState<MenuNode[]>([]);
  const [selectedPerms, setSelectedPerms] = useState<Set<string>>(new Set());
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  // Search values
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    status: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<SystemRole[]>(API_PATHS.systemRole.list);
      if (result) {
        setRoles(result);
        setTotal(result.length);
      }
    } catch (err) {
      console.error("Failed to load roles:", err);
      error(
        isCn ? "加载失败" : "Load Failed",
        isCn ? "无法加载角色列表" : "Failed to load role list",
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
  // Filter roles based on search criteria
  useEffect(() => {
    let filtered = [...roles];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.code.toLowerCase().includes(keyword) ||
          r.name.toLowerCase().includes(keyword) ||
          r.nameEn?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (r) => r.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredRoles(filtered);
    setTotal(filtered.length);
  }, [roles, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:role";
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
      title: isCn ? "删除角色" : "Delete Role",
      titleEn: "Delete Role",
      message: isCn
        ? "确定要删除该角色吗？"
        : "Are you sure you want to delete this role?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemRole.byId(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "角色已删除" : "Role has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete role:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除角色" : "Failed to delete role",
      );
    }
  };
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    const confirmed = await confirm({
      title: isCn ? "批量删除" : "Batch Delete",
      titleEn: "Batch Delete",
      message: isCn
        ? `确定要删除选中的 ${selectedRowKeys.length} 个角色吗？`
        : `Are you sure you want to delete ${selectedRowKeys.length} selected roles?`,
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      for (const id of selectedRowKeys) {
        await del(API_PATHS.systemRole.byId(Number(id)));
      }
      success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? `已删除 ${selectedRowKeys.length} 个角色`
          : `Deleted ${selectedRowKeys.length} roles`,
      );
      setSelectedRowKeys([]);
      loadData();
    } catch (err) {
      console.error("Failed to batch delete roles:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除角色" : "Failed to delete roles",
      );
    }
  };
  const handleExport = (
    selectedOnly: boolean,
    selectedKeys: (number | string)[],
  ) => {
    const header =
      "id,name,nameEn,code,description,sortOrder,status,createTime";
    let dataToExport: SystemRole[];
    if (selectedOnly && selectedKeys.length > 0) {
      dataToExport = filteredRoles.filter((r) => selectedKeys.includes(r.id));
    } else {
      dataToExport = filteredRoles;
    }
    const rows = dataToExport.map((r) =>
      [
        r.id,
        r.name,
        r.nameEn || "",
        r.code,
        r.description || "",
        r.sortOrder,
        r.status,
        r.createTime || "",
      ].join(","),
    );
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "system_roles.csv";
    a.click();
    URL.revokeObjectURL(url);
    const exportMessage =
      selectedOnly && selectedKeys.length > 0
        ? isCn
          ? `已导出选中的 ${dataToExport.length} 条角色数据`
          : `Exported ${dataToExport.length} selected roles`
        : isCn
          ? `已导出 ${dataToExport.length} 条角色数据`
          : `Exported ${dataToExport.length} roles`;
    success(isCn ? "导出成功" : "Exported", exportMessage);
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      let imported = 0;
      for (const row of rows) {
        if (!row.name || !row.code) continue;
        await post(API_PATHS.systemRole.list, {
          name: row.name,
          nameEn: row.nameEn || null,
          code: row.code,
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
      console.error("Failed to import roles:", err);
      error(
        isCn ? "导入失败" : "Import Failed",
        isCn ? "无法导入角色数据" : "Failed to import role data",
      );
      return false;
    }
  };
  const buildMenuTree = (menus: MenuNode[]): MenuNode[] => {
    const map = new Map<number, MenuNode>();
    const roots: MenuNode[] = [];
    menus.forEach((menu) => {
      map.set(menu.id, { ...menu, children: [] });
    });
    menus.forEach((menu) => {
      const node = map.get(menu.id)!;
      if (menu.parentId === 0) {
        roots.push(node);
      } else {
        const parent = map.get(menu.parentId);
        if (parent) {
          parent.children!.push(node);
        }
      }
    });
    const sortTree = (nodes: MenuNode[]) => {
      nodes.sort((a, b) => a.sortOrder - b.sortOrder);
      nodes.forEach((node) => {
        if (node.children && node.children.length > 0) {
          sortTree(node.children);
        }
      });
    };
    sortTree(roots);
    return roots;
  };
  const getAllNodeCodes = (nodes: MenuNode[]): string[] => {
    const codes: string[] = [];
    nodes.forEach((node) => {
      codes.push(node.code);
      if (node.children && node.children.length > 0) {
        codes.push(...getAllNodeCodes(node.children));
      }
    });
    return codes;
  };
  const getAllChildPermissions = (node: MenuNode): string[] => {
    const perms: string[] = [];
    if (node.permission) {
      perms.push(node.permission);
    }
    if (node.children) {
      node.children.forEach((child) => {
        perms.push(...getAllChildPermissions(child));
      });
    }
    return perms;
  };
  const getBasePermissionCode = (permission?: string): string => {
    if (!permission) return "";
    const parts = permission.split(":");
    if (parts.length >= 3) {
      return parts.slice(0, -1).join(":");
    }
    return permission;
  };
  const getCrudPermissionCode = (
    baseCode: string,
    operation: string,
  ): string => {
    return `${baseCode}:${operation}`;
  };
  const openPermModal = async (role: SystemRole) => {
    setPermRole(role);
    setPermModalOpen(true);
    try {
      const permsData = await get<PermissionCode[]>(
        API_PATHS.systemPermissionCode.list,
      );
      if (permsData) setAllPermissions(permsData);
    } catch (err) {
      console.error("Failed to load permission codes:", err);
    }
    let tree: MenuNode[] = [];
    try {
      const menusData = await get<MenuNode[]>(API_PATHS.systemMenu.list);
      if (menusData) {
        tree = buildMenuTree(menusData);
        setMenuTree(tree);
      }
    } catch (err) {
      console.error("Failed to load menus:", err);
    }
    setExpandedNodes(new Set(getAllNodeCodes(tree)));
    try {
      const rolePerms = await get<string[]>(
        API_PATHS.systemRole.permissions(role.id),
      );
      if (rolePerms) {
        setSelectedPerms(new Set(rolePerms));
      } else {
        setSelectedPerms(new Set());
      }
    } catch (err) {
      console.error("Failed to load role permissions:", err);
      setSelectedPerms(new Set());
    }
  };
  const togglePerm = (permCode: string) => {
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      if (next.has(permCode)) {
        next.delete(permCode);
      } else {
        next.add(permCode);
      }
      return next;
    });
  };
  const toggleMenuNode = (node: MenuNode) => {
    const allPerms = getAllChildPermissions(node);
    const allSelected = allPerms.every((p) => selectedPerms.has(p));
    setSelectedPerms((prev) => {
      const next = new Set(prev);
      if (allSelected) {
        allPerms.forEach((p) => next.delete(p));
      } else {
        allPerms.forEach((p) => next.add(p));
      }
      return next;
    });
  };
  const toggleExpand = (code: string) => {
    setExpandedNodes((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        next.delete(code);
      } else {
        next.add(code);
      }
      return next;
    });
  };
  const isNodeChecked = (node: MenuNode): boolean => {
    const allPerms = getAllChildPermissions(node);
    if (allPerms.length === 0) return false;
    return allPerms.every((p) => selectedPerms.has(p));
  };
  const isNodeIndeterminate = (node: MenuNode): boolean => {
    const allPerms = getAllChildPermissions(node);
    if (allPerms.length === 0) return false;
    const selectedCount = allPerms.filter((p) => selectedPerms.has(p)).length;
    return selectedCount > 0 && selectedCount < allPerms.length;
  };
  const isCrudOperationSelected = (
    baseCode: string,
    operation: string,
  ): boolean => {
    const permCode = getCrudPermissionCode(baseCode, operation);
    return selectedPerms.has(permCode);
  };
  const toggleCrudOperation = (baseCode: string, operation: string) => {
    const permCode = getCrudPermissionCode(baseCode, operation);
    togglePerm(permCode);
  };
  const isLeafNode = (node: MenuNode): boolean => {
    return !node.children || node.children.length === 0;
  };
  const savePerms = async (): Promise<boolean> => {
    if (!permRole) return false;
    try {
      await put(
        API_PATHS.systemRole.permissions(permRole.id),
        Array.from(selectedPerms),
      );
      success(
        isCn ? "保存成功" : "Saved",
        isCn ? "权限已更新" : "Permissions have been updated",
      );
      setPermModalOpen(false);
      return true;
    } catch (err) {
      console.error("Failed to save permissions:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存权限" : "Failed to save permissions",
      );
      return false;
    }
  };
  const renderCrudSelector = (node: MenuNode) => {
    if (!isLeafNode(node) || !node.permission) return null;
    const baseCode = getBasePermissionCode(node.permission);
    return (
      <div className="flex items-center gap-1 ml-2">
        {CRUD_OPERATIONS.map((op) => {
          const isSelected = isCrudOperationSelected(baseCode, op.key);
          return (
            <button
              key={op.key}
              type="button"
              onClick={() => toggleCrudOperation(baseCode, op.key)}
              className={`px-2 py-0.5 text-[10px] rounded border transition-colors ${
                isSelected
                  ? "bg-foreground text-background border-foreground"
                  : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
              }`}
              title={isCn ? op.label : op.labelEn}
            >
              {isCn ? op.label : op.labelEn}
            </button>
          );
        })}
      </div>
    );
  };
  const renderMenuNode = (node: MenuNode, depth: number) => {
    const hasChildren = !!node.children?.length;
    const isExpanded = expandedNodes.has(node.code);
    const checked = isNodeChecked(node);
    const indeterminate = isNodeIndeterminate(node);
    return (
      <div key={node.id}>
        <div
          className="flex items-center gap-2 py-1.5 hover:bg-muted/50 rounded px-1"
          style={{ paddingLeft: depth * 20 }}
        >
          {hasChildren ? (
            <button
              type="button"
              onClick={() => toggleExpand(node.code)}
              className="p-0.5 hover:bg-muted rounded"
            >
              {isExpanded ? (
                <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />
              ) : (
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
              )}
            </button>
          ) : (
            <span className="w-4" />
          )}
          <input
            type="checkbox"
            checked={checked}
            ref={(el) => {
              if (el) el.indeterminate = indeterminate;
            }}
            onChange={() => toggleMenuNode(node)}
            className="w-4 h-4 rounded border-border"
          />
          <span className="text-sm text-foreground">
            {isCn ? node.name : node.nameEn || node.name}
          </span>
          {node.permission && (
            <code className="px-1.5 py-0.5 bg-muted rounded text-xs text-muted-foreground">
              {node.permission}
            </code>
          )}
          {renderCrudSelector(node)}
        </div>
        {hasChildren && isExpanded && (
          <div>
            {node.children!.map((child) => renderMenuNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };
  const formFields: FieldDef[] = [
    {
      key: "name",
      label: isCn ? "角色名称" : "Role Name",
      labelEn: "Role Name",
      required: true,
    },
    {
      key: "nameEn",
      label: isCn ? "英文名称" : "Name (EN)",
      labelEn: "Name (EN)",
    },
    {
      key: "code",
      label: isCn ? "角色编码" : "Role Code",
      labelEn: "Role Code",
      required: true,
      disabled: modalMode === "edit",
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
  const handleEdit = (item: SystemRole) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        await post(API_PATHS.systemRole.list, {
          name: values.name,
          nameEn: values.nameEn || null,
          code: values.code,
          description: values.description || null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "角色已创建" : "Role has been created",
        );
      } else if (editingItem) {
        await put(API_PATHS.systemRole.byId(editingItem.id), {
          id: editingItem.id,
          name: values.name,
          nameEn: values.nameEn || null,
          code: editingItem.code,
          description: values.description || null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "角色已更新" : "Role has been updated",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save role:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存角色" : "Failed to save role",
      );
      return false;
    }
  };
  const columns = [
    { key: "id", title: "ID", sortable: true },
    {
      key: "name",
      title: isCn ? "角色名称" : "Role Name",
      sortable: true,
      render: (item: SystemRole) => (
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
    { key: "code", title: isCn ? "角色编码" : "Role Code", sortable: true },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order", sortable: true },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: SystemRole) => (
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
      render: (item: SystemRole) => new Date(item.createTime).toLocaleString(),
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: SystemRole) => (
        <div className="flex items-center gap-2">
          {hasPermission("update") && (
            <button
              onClick={() => openPermModal(item)}
              className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
              title={isCn ? "分配权限" : "Assign Permissions"}
            >
              <Key className="w-3.5 h-3.5" />
            </button>
          )}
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
        {isCn ? "角色管理" : "Role Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredRoles}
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
        createLabel={isCn ? "新增角色" : "Add Role"}
        createLabelEn="Add Role"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? isCn
              ? "新增角色"
              : "Add Role"
            : isCn
              ? "编辑角色"
              : "Edit Role"
        }
        titleEn={modalMode === "create" ? "Add Role" : "Edit Role"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      <PupopModalWindow
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={isCn ? "导入角色" : "Import Roles"}
        titleEn="Import Roles"
        fields={[]}
        onSubmit={async () => true}
        showImport={true}
        importColumns={IMPORT_COLUMNS}
        onImport={handleImport}
        submitText={isCn ? "关闭" : "Close"}
        submitTextEn="Close"
      />
      <PupopModalWindow
        open={permModalOpen}
        onClose={() => setPermModalOpen(false)}
        title={isCn ? "分配权限" : "Assign Permissions"}
        titleEn="Assign Permissions"
        fields={[]}
        onSubmit={savePerms}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
        width="max-w-2xl"
      >
        <div className="border-b border-border pb-2 mb-3">
          <span className="text-xs font-medium text-muted-foreground">
            {isCn ? "菜单权限" : "Menu Permissions"}
          </span>
        </div>
        <div className="max-h-80 overflow-y-auto space-y-0.5 perm-tree-scrollbar">
          {menuTree.map((node) => renderMenuNode(node, 0))}
        </div>
      </PupopModalWindow>
      {confirmDialog}
      {toastContainer}
      <style jsx>{`
        .perm-tree-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .perm-tree-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .perm-tree-scrollbar::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 5px;
        }
        .perm-tree-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--muted-foreground);
        }
      `}</style>
    </div>
  );
}
