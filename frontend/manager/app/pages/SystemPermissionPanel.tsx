"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Plus, Trash2, Edit } from "lucide-react";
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
export default function SystemPermissionPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [permissions, setPermissions] = useState<SystemPermissionCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const fetchPermissions = async () => {
      try {
        setLoading(true);
        const result = await get<SystemPermissionCode[]>(
          API_PATHS.systemPermissionCode.list,
        );
        if (result) {
          setPermissions(result);
          setTotal(result.length);
        }
      } catch (error) {
        console.error("Failed to load permissions:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPermissions();
  }, [page, pageSize]);
  const handleDelete = async (id: number) => {
    if (
      !confirm(
        isCn ? "确定删除该权限吗？" : "Are you sure to delete this permission?",
      )
    )
      return;
    try {
      await del(API_PATHS.systemPermissionCode.byId(id));
      // Reload after delete
      const result = await get<SystemPermissionCode[]>(
        API_PATHS.systemPermissionCode.list,
      );
      if (result) {
        setPermissions(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to delete permission:", error);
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
    {
      key: "id",
      title: "ID",
    },
    {
      key: "code",
      title: isCn ? "权限编码" : "Permission Code",
      render: (item: SystemPermissionCode) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">{item.code}</code>
      ),
    },
    {
      key: "name",
      title: isCn ? "权限名称" : "Permission Name",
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
    {
      key: "sortOrder",
      title: isCn ? "排序" : "Sort Order",
    },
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
          {isCn ? "权限管理" : "Permission Management"}
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="w-4 h-4" />
          {isCn ? "新增权限" : "Add Permission"}
        </button>
      </div>
      <DataTable
        columns={columns}
        data={permissions}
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
