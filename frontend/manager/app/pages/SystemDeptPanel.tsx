"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Plus, Trash2, Edit } from "lucide-react";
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
export default function SystemDeptPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [depts, setDepts] = useState<SystemDept[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const fetchDepts = async () => {
      try {
        setLoading(true);
        const result = await get<SystemDept[]>(
          `${API_PATHS.systemMenu.list.replace("/menu", "/dept")}`,
        );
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
    fetchDepts();
  }, [page, pageSize]);
  const handleDelete = async (id: number) => {
    if (
      !confirm(
        isCn ? "确定删除该部门吗？" : "Are you sure to delete this department?",
      )
    )
      return;
    try {
      await del(`${API_PATHS.systemMenu.list.replace("/menu", "/dept")}/${id}`);
      const result = await get<SystemDept[]>(
        `${API_PATHS.systemMenu.list.replace("/menu", "/dept")}`,
      );
      if (result) {
        setDepts(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to delete dept:", error);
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
    {
      key: "sortOrder",
      title: isCn ? "排序" : "Sort Order",
    },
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
        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="w-4 h-4" />
          {isCn ? "新增部门" : "Add Department"}
        </button>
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
    </div>
  );
}
