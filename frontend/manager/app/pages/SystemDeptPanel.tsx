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
interface SystemDept {
  id: number;
  parentId: number;
  name: string;
  nameEn?: string;
  code: string;
  leader?: string;
  phone?: string;
  email?: string;
  sortOrder: number;
  status: number;
  createTime: string;
}
const IMPORT_COLUMNS = [
  { key: "name", label: "name", example: "Engineering" },
  { key: "nameEn", label: "nameEn", example: "Engineering" },
  { key: "code", label: "code", example: "ENG" },
  { key: "parentId", label: "parentId", example: "1" },
  { key: "leader", label: "leader", example: "John Doe" },
  { key: "phone", label: "phone", example: "13800000000" },
  { key: "email", label: "email", example: "eng@example.com" },
  { key: "sortOrder", label: "sortOrder", example: "1" },
  { key: "status", label: "status", example: "1" },
];
export default function SystemDeptPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [depts, setDepts] = useState<SystemDept[]>([]);
  const [filteredDepts, setFilteredDepts] = useState<SystemDept[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<SystemDept | null>(null);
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
      const result = await get<SystemDept[]>(API_PATHS.systemDept.list);
      if (result) {
        setDepts(result);
        setTotal(result.length);
      }
    } catch (err) {
      console.error("Failed to load depts:", err);
      error(
        isCn ? "加载失败" : "Load Failed",
        isCn ? "无法加载部门列表" : "Failed to load department list",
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
  // Filter depts based on search criteria
  useEffect(() => {
    let filtered = [...depts];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (d) =>
          d.code.toLowerCase().includes(keyword) ||
          d.name.toLowerCase().includes(keyword) ||
          d.nameEn?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (d) => d.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredDepts(filtered);
    setTotal(filtered.length);
  }, [depts, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:dept";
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
      title: isCn ? "删除部门" : "Delete Department",
      titleEn: "Delete Department",
      message: isCn
        ? "确定要删除该部门吗？"
        : "Are you sure you want to delete this department?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemDept.byId(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "部门已删除" : "Department has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete dept:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除部门" : "Failed to delete department",
      );
    }
  };
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    const confirmed = await confirm({
      title: isCn ? "批量删除" : "Batch Delete",
      titleEn: "Batch Delete",
      message: isCn
        ? `确定要删除选中的 ${selectedRowKeys.length} 个部门吗？`
        : `Are you sure you want to delete ${selectedRowKeys.length} selected departments?`,
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      for (const id of selectedRowKeys) {
        await del(API_PATHS.systemDept.byId(Number(id)));
      }
      success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? `已删除 ${selectedRowKeys.length} 个部门`
          : `Deleted ${selectedRowKeys.length} departments`,
      );
      setSelectedRowKeys([]);
      loadData();
    } catch (err) {
      console.error("Failed to batch delete depts:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除部门" : "Failed to delete departments",
      );
    }
  };
  const handleExport = (
    selectedOnly: boolean,
    selectedKeys: (number | string)[],
  ) => {
    const header =
      "id,parentId,name,nameEn,code,leader,phone,email,sortOrder,status,createTime";
    let dataToExport: SystemDept[];
    if (selectedOnly && selectedKeys.length > 0) {
      dataToExport = filteredDepts.filter((d) => selectedKeys.includes(d.id));
    } else {
      dataToExport = filteredDepts;
    }
    const rows = dataToExport.map((d) =>
      [
        d.id,
        d.parentId,
        d.name,
        d.nameEn || "",
        d.code,
        d.leader || "",
        d.phone || "",
        d.email || "",
        d.sortOrder,
        d.status,
        d.createTime || "",
      ].join(","),
    );
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "system_departments.csv";
    a.click();
    URL.revokeObjectURL(url);
    const exportMessage =
      selectedOnly && selectedKeys.length > 0
        ? isCn
          ? `已导出选中的 ${dataToExport.length} 条部门数据`
          : `Exported ${dataToExport.length} selected departments`
        : isCn
          ? `已导出 ${dataToExport.length} 条部门数据`
          : `Exported ${dataToExport.length} departments`;
    success(isCn ? "导出成功" : "Exported", exportMessage);
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      let imported = 0;
      for (const row of rows) {
        if (!row.name || !row.code) continue;
        await post(API_PATHS.systemDept.list, {
          parentId: row.parentId ? Number(row.parentId) : 0,
          name: row.name,
          nameEn: row.nameEn || null,
          code: row.code,
          leader: row.leader || null,
          phone: row.phone || null,
          email: row.email || null,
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
      console.error("Failed to import depts:", err);
      error(
        isCn ? "导入失败" : "Import Failed",
        isCn ? "无法导入部门数据" : "Failed to import department data",
      );
      return false;
    }
  };
  const parentDeptOptions = [
    { value: 0, label: isCn ? "根部门" : "Root", labelEn: "Root" },
    ...depts.map((d) => ({
      value: d.id,
      label: `${d.name} (${d.code})`,
      labelEn: `${d.nameEn || d.name} (${d.code})`,
    })),
  ];
  const formFields: FieldDef[] = [
    {
      key: "name",
      label: isCn ? "部门名称" : "Department Name",
      labelEn: "Department Name",
      required: true,
    },
    {
      key: "nameEn",
      label: isCn ? "英文名称" : "Name (EN)",
      labelEn: "Name (EN)",
    },
    {
      key: "code",
      label: isCn ? "部门编码" : "Code",
      labelEn: "Code",
      required: true,
      disabled: modalMode === "edit",
    },
    {
      key: "parentId",
      label: isCn ? "上级部门" : "Parent Dept",
      labelEn: "Parent Dept",
      type: "select",
      required: true,
      options: parentDeptOptions.map((o) => ({
        value: o.value,
        label: o.label,
        labelEn: o.labelEn,
      })),
    },
    { key: "leader", label: isCn ? "负责人" : "Leader", labelEn: "Leader" },
    { key: "phone", label: isCn ? "电话" : "Phone", labelEn: "Phone" },
    { key: "email", label: isCn ? "邮箱" : "Email", labelEn: "Email" },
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
  const handleEdit = (item: SystemDept) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        await post(API_PATHS.systemDept.list, {
          parentId: Number(values.parentId),
          name: values.name,
          nameEn: values.nameEn || null,
          code: values.code,
          leader: values.leader || null,
          phone: values.phone || null,
          email: values.email || null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "部门已创建" : "Department has been created",
        );
      } else if (editingItem) {
        await put(API_PATHS.systemDept.byId(editingItem.id), {
          id: editingItem.id,
          parentId: Number(values.parentId),
          name: values.name,
          nameEn: values.nameEn || null,
          code: editingItem.code,
          leader: values.leader || null,
          phone: values.phone || null,
          email: values.email || null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "部门已更新" : "Department has been updated",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save dept:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存部门" : "Failed to save department",
      );
      return false;
    }
  };
  const getParentName = (parentId: number) => {
    if (parentId === 0) return isCn ? "根部门" : "Root";
    const parent = depts.find((d) => d.id === parentId);
    return parent ? (isCn ? parent.name : parent.nameEn || parent.name) : "-";
  };
  const columns = [
    { key: "id", title: "ID", sortable: true },
    {
      key: "name",
      title: isCn ? "部门名称" : "Department Name",
      sortable: true,
      render: (item: SystemDept) => (
        <div className="font-medium">
          {isCn ? item.name : item.nameEn || item.name}
        </div>
      ),
    },
    { key: "code", title: isCn ? "部门编码" : "Code", sortable: true },
    {
      key: "parentId",
      title: isCn ? "上级部门" : "Parent Dept",
      render: (item: SystemDept) => getParentName(item.parentId),
    },
    {
      key: "leader",
      title: isCn ? "负责人" : "Leader",
      render: (item: SystemDept) => item.leader || "-",
    },
    {
      key: "phone",
      title: isCn ? "电话" : "Phone",
      render: (item: SystemDept) => item.phone || "-",
    },
    {
      key: "email",
      title: isCn ? "邮箱" : "Email",
      render: (item: SystemDept) => item.email || "-",
    },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order", sortable: true },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: SystemDept) => (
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
      render: (item: SystemDept) => (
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
        {isCn ? "部门管理" : "Department Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredDepts}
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
        createLabel={isCn ? "新增部门" : "Add Department"}
        createLabelEn="Add Department"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? isCn
              ? "新增部门"
              : "Add Department"
            : isCn
              ? "编辑部门"
              : "Edit Department"
        }
        titleEn={modalMode === "create" ? "Add Department" : "Edit Department"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      <PupopModalWindow
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={isCn ? "导入部门" : "Import Departments"}
        titleEn="Import Departments"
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
