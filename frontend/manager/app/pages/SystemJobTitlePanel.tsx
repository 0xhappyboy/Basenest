"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, post, put, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import PupopModalWindow, { FieldDef } from "../components/PupopModalWindow";
import { Plus, Trash2, Edit, Download, Upload } from "lucide-react";
interface SystemJobTitle {
  id: number;
  name: string;
  nameEn?: string;
  code: string;
  level: number;
  description?: string;
  descriptionEn?: string;
  sortOrder: number;
  status: number;
  createTime: string;
}
const IMPORT_COLUMNS = [
  { key: "name", label: "name", example: "Senior Engineer" },
  { key: "nameEn", label: "nameEn", example: "Senior Engineer" },
  { key: "code", label: "code", example: "SR_ENG" },
  { key: "level", label: "level", example: "6" },
  {
    key: "description",
    label: "description",
    example: "Senior technical engineer",
  },
  { key: "sortOrder", label: "sortOrder", example: "1" },
  { key: "status", label: "status", example: "1" },
];
export default function SystemJobTitlePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [jobTitles, setJobTitles] = useState<SystemJobTitle[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<SystemJobTitle | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<SystemJobTitle[]>(API_PATHS.systemJobTitle.list);
      if (result) {
        setJobTitles(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load job titles:", error);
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
        isCn ? "确定删除该职务吗？" : "Are you sure to delete this job title?",
      )
    )
      return;
    try {
      await del(API_PATHS.systemJobTitle.byId(id));
      loadData();
    } catch (error) {
      console.error("Failed to delete job title:", error);
    }
  };
  const handleExport = () => {
    const header =
      "id,name,nameEn,code,level,description,descriptionEn,sortOrder,status,createTime";
    const rows = jobTitles.map((j) =>
      [
        j.id,
        j.name,
        j.nameEn || "",
        j.code,
        j.level,
        j.description || "",
        j.descriptionEn || "",
        j.sortOrder,
        j.status,
        j.createTime || "",
      ].join(","),
    );
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "system_job_titles.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  const formFields: FieldDef[] = [
    {
      key: "name",
      label: isCn ? "职务名称" : "Job Title",
      labelEn: "Job Title",
      required: true,
    },
    {
      key: "nameEn",
      label: isCn ? "英文名称" : "Name (EN)",
      labelEn: "Name (EN)",
    },
    {
      key: "code",
      label: isCn ? "编码" : "Code",
      labelEn: "Code",
      required: true,
      disabled: modalMode === "edit",
    },
    {
      key: "level",
      label: isCn ? "级别" : "Level",
      labelEn: "Level",
      type: "number",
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
  const handleEdit = (item: SystemJobTitle) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        await post(API_PATHS.systemJobTitle.list, {
          name: values.name,
          nameEn: values.nameEn || null,
          code: values.code,
          level: Number(values.level),
          description: values.description || null,
          descriptionEn: null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
      } else if (editingItem) {
        await put(API_PATHS.systemJobTitle.byId(editingItem.id), {
          id: editingItem.id,
          name: values.name,
          nameEn: values.nameEn || null,
          code: editingItem.code,
          level: Number(values.level),
          description: values.description || null,
          descriptionEn: editingItem.descriptionEn || null,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
      }
      loadData();
      return true;
    } catch (error) {
      console.error("Failed to save job title:", error);
      return false;
    }
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      for (const row of rows) {
        if (!row.name || !row.code) continue;
        await post(API_PATHS.systemJobTitle.list, {
          name: row.name,
          nameEn: row.nameEn || null,
          code: row.code,
          level: row.level ? Number(row.level) : 0,
          description: row.description || null,
          descriptionEn: null,
          sortOrder: row.sortOrder ? Number(row.sortOrder) : 0,
          status: row.status ? Number(row.status) : 1,
          isDeleted: 0,
        });
      }
      loadData();
      return true;
    } catch (error) {
      console.error("Failed to import job titles:", error);
      return false;
    }
  };
  const getLevelBadge = (level: number) => {
    const colors: Record<string, string> = {
      10: "bg-purple-500/10 text-purple-500",
      9: "bg-blue-500/10 text-blue-500",
      8: "bg-cyan-500/10 text-cyan-500",
      7: "bg-green-500/10 text-green-500",
      6: "bg-yellow-500/10 text-yellow-500",
      5: "bg-orange-500/10 text-orange-500",
      4: "bg-red-500/10 text-red-500",
      3: "bg-pink-500/10 text-pink-500",
      2: "bg-gray-500/10 text-gray-500",
      1: "bg-gray-400/10 text-gray-400",
    };
    return colors[level] || "bg-gray-500/10 text-gray-500";
  };
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "name",
      title: isCn ? "职务名称" : "Job Title",
      render: (item: SystemJobTitle) => (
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
    { key: "code", title: isCn ? "编码" : "Code" },
    {
      key: "level",
      title: isCn ? "级别" : "Level",
      render: (item: SystemJobTitle) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getLevelBadge(item.level)}`}
        >
          {item.level}
        </span>
      ),
    },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order" },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: SystemJobTitle) => (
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
      render: (item: SystemJobTitle) => (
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
          {isCn ? "职务管理" : "Job Title Management"}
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
            {isCn ? "新增职务" : "Add Job Title"}
          </button>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={jobTitles}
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
              ? "新增职务"
              : "Add Job Title"
            : isCn
              ? "编辑职务"
              : "Edit Job Title"
        }
        titleEn={modalMode === "create" ? "Add Job Title" : "Edit Job Title"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      <PupopModalWindow
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={isCn ? "导入职务" : "Import Job Titles"}
        titleEn="Import Job Titles"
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
