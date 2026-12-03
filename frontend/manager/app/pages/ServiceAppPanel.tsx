"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { API_BASE_URL } from "../api/paths";
import DataTable from "../components/DataTable";
import { Plus, Trash2, Edit } from "lucide-react";
interface AppInfo {
  id: number;
  appKey: string;
  code: string;
  name: string;
  nameEn?: string;
  platform: string;
  appType: string;
  status: number;
  createTime: string;
}
export default function ServiceAppPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [apps, setApps] = useState<AppInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const fetchApps = async () => {
      try {
        setLoading(true);
        const result = await fetch(`${API_BASE_URL}/app/info`);
        if (result.ok) {
          const data = await result.json();
          setApps(data);
          setTotal(data.length);
        }
      } catch (error) {
        console.error("Failed to load apps:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchApps();
  }, [page, pageSize]);
  const columns = [
    { key: "id", title: "ID" },
    { key: "appKey", title: "App Key" },
    { key: "code", title: isCn ? "编码" : "Code" },
    {
      key: "name",
      title: isCn ? "名称" : "Name",
      render: (item: AppInfo) => (
        <div>
          <div className="font-medium">
            {isCn ? item.name : item.nameEn || item.name}
          </div>
        </div>
      ),
    },
    {
      key: "platform",
      title: isCn ? "平台" : "Platform",
      render: (item: AppInfo) => (
        <span className="px-2 py-1 bg-muted rounded text-xs">
          {item.platform}
        </span>
      ),
    },
    {
      key: "appType",
      title: isCn ? "类型" : "Type",
      render: (item: AppInfo) => (
        <span className="px-2 py-1 bg-muted rounded text-xs">
          {item.appType}
        </span>
      ),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: AppInfo) => (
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
      render: (item: AppInfo) => (
        <div className="flex items-center gap-2">
          <button
            className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
            title={isCn ? "编辑" : "Edit"}
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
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
          {isCn ? "应用管理" : "App Management"}
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="w-4 h-4" />
          {isCn ? "新增应用" : "Add App"}
        </button>
      </div>
      <DataTable
        columns={columns}
        data={apps}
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
