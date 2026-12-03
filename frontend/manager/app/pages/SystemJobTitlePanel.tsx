"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Plus, Trash2, Edit } from "lucide-react";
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
export default function SystemJobTitlePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [jobTitles, setJobTitles] = useState<SystemJobTitle[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const fetchJobTitles = async () => {
      try {
        setLoading(true);
        const result = await get<SystemJobTitle[]>(`${API_PATHS.systemMenu.list.replace('/menu', '/job-title')}`);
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
    fetchJobTitles();
  }, [page, pageSize]);
  const handleDelete = async (id: number) => {
    if (!confirm(isCn ? "确定删除该职务吗？" : "Are you sure to delete this job title?")) return;
    try {
      await del(`${API_PATHS.systemMenu.list.replace('/menu', '/job-title')}/${id}`);
      const result = await get<SystemJobTitle[]>(`${API_PATHS.systemMenu.list.replace('/menu', '/job-title')}`);
      if (result) {
        setJobTitles(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to delete job title:", error);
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
          <div className="font-medium">{isCn ? item.name : item.nameEn || item.name}</div>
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
        <span className={`px-2 py-1 rounded-full text-xs ${getLevelBadge(item.level)}`}>
          {item.level}
        </span>
      ),
    },
    {
      key: "sortOrder",
      title: isCn ? "排序" : "Sort Order",
    },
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
          {item.status === 1 ? (isCn ? "启用" : "Active") : (isCn ? "禁用" : "Disabled")}
        </span>
      ),
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: SystemJobTitle) => (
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
          {isCn ? "职务管理" : "Job Title Management"}
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="w-4 h-4" />
          {isCn ? "新增职务" : "Add Job Title"}
        </button>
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
    </div>
  );
}