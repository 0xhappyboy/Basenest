"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Plus, Trash2, Edit, Key } from "lucide-react";
interface SystemRole {
  id: number;
  name: string;
  nameEn?: string;
  code: string;
  description?: string;
  descriptionEn?: string;
  dataScope: number;
  isSystem: number;
  sortOrder: number;
  status: number;
  createTime: string;
}
export default function SystemRolePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [roles, setRoles] = useState<SystemRole[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const fetchRoles = async () => {
      try {
        setLoading(true);
        const result = await get<SystemRole[]>(API_PATHS.systemRole.list);
        if (result) {
          setRoles(result);
          setTotal(result.length);
        }
      } catch (error) {
        console.error("Failed to load roles:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRoles();
  }, [page, pageSize]);
  const handleDelete = async (id: number) => {
    if (
      !confirm(
        isCn ? "确定删除该角色吗？" : "Are you sure to delete this role?",
      )
    )
      return;
    try {
      await del(API_PATHS.systemRole.byId(id));
      // Reload after delete
      const result = await get<SystemRole[]>(API_PATHS.systemRole.list);
      if (result) {
        setRoles(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to delete role:", error);
    }
  };
  const getDataScopeText = (scope: number) => {
    const scopes: Record<number, { cn: string; en: string }> = {
      1: { cn: "全部", en: "All" },
      2: { cn: "部门", en: "Department" },
      3: { cn: "本人", en: "Self" },
      4: { cn: "自定义", en: "Custom" },
    };
    return isCn ? scopes[scope]?.cn || scope : scopes[scope]?.en || scope;
  };
  const columns = [
    {
      key: "id",
      title: "ID",
    },
    {
      key: "name",
      title: isCn ? "角色名称" : "Role Name",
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
    {
      key: "code",
      title: isCn ? "角色编码" : "Role Code",
    },
    {
      key: "dataScope",
      title: isCn ? "数据范围" : "Data Scope",
      render: (item: SystemRole) => getDataScopeText(item.dataScope),
    },
    {
      key: "isSystem",
      title: isCn ? "系统内置" : "System Built-in",
      render: (item: SystemRole) =>
        item.isSystem === 1 ? (isCn ? "是" : "Yes") : isCn ? "否" : "No",
    },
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
          <button
            className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
            title={isCn ? "分配权限" : "Assign Permissions"}
          >
            <Key className="w-3.5 h-3.5" />
          </button>
          <button
            className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
            title={isCn ? "编辑" : "Edit"}
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleDelete(item.id)}
            disabled={item.isSystem === 1}
            className="p-1.5 rounded-md border border-border hover:bg-muted hover:text-red-500 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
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
          {isCn ? "角色管理" : "Role Management"}
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="w-4 h-4" />
          {isCn ? "新增角色" : "Add Role"}
        </button>
      </div>
      <DataTable
        columns={columns}
        data={roles}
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
