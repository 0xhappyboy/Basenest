"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, post, put, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import PupopModalWindow, { FieldDef } from "../components/PupopModalWindow";
import { Plus, Trash2, Edit, Download, Upload } from "lucide-react";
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
  const [depts, setDepts] = useState<SystemDept[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<SystemDept | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<SystemDept[]>(API_PATHS.systemDept.list);
      if (result) {
        setDepts(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load depts:", error);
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
        isCn ? "确定删除该部门吗？" : "Are you sure to delete this department?",
      )
    )
      return;
    try {
      await del(API_PATHS.systemDept.byId(id));
      loadData();
    } catch (error) {
      console.error("Failed to delete dept:", error);
    }
  };
  const handleExport = () => {
    const header =
      "id,parentId,name,nameEn,code,leader,phone,email,sortOrder,status,createTime";
    const rows = depts.map((d) =>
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
      }
      loadData();
      return true;
    } catch (error) {
      console.error("Failed to save dept:", error);
      return false;
    }
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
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
      }
      loadData();
      return true;
    } catch (error) {
      console.error("Failed to import depts:", error);
      return false;
    }
  };
  const getParentName = (parentId: number) => {
    if (parentId === 0) return isCn ? "根部门" : "Root";
    const parent = depts.find((d) => d.id === parentId);
    return parent ? (isCn ? parent.name : parent.nameEn || parent.name) : "-";
  };
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "name",
      title: isCn ? "部门名称" : "Department Name",
      render: (item: SystemDept) => (
        <div className="font-medium">
          {isCn ? item.name : item.nameEn || item.name}
        </div>
      ),
    },
    { key: "code", title: isCn ? "部门编码" : "Code" },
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
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order" },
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
          {isCn ? "部门管理" : "Department Management"}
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
            {isCn ? "新增部门" : "Add Department"}
          </button>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={depts}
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
    </div>
  );
}
