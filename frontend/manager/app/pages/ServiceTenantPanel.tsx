"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Plus, Trash2, Edit } from "lucide-react";

interface TenantInfo {
  id: number;
  name: string;
  nameEn?: string;
  code: string;
  contact?: string;
  phone?: string;
  status: number;
  expireTime?: string;
  createTime: string;
}

export default function ServiceTenantPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [tenants, setTenants] = useState<TenantInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    const fetchTenants = async () => {
      try {
        setLoading(true);
        const result = await get<TenantInfo[]>(API_PATHS.tenantInfo.list);
        if (result) {
          setTenants(result);
          setTotal(result.length);
        }
      } catch (error) {
        console.error("Failed to load tenants:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTenants();
  }, [page, pageSize]);

  const columns = [
    { key: "id", title: "ID" },
    {
      key: "name",
      title: isCn ? "租户名称" : "Tenant Name",
      render: (item: TenantInfo) => (
        <div className="font-medium">
          {isCn ? item.name : item.nameEn || item.name}
        </div>
      ),
    },
    { key: "code", title: isCn ? "编码" : "Code" },
    {
      key: "contact",
      title: isCn ? "联系人" : "Contact",
      render: (item: TenantInfo) => item.contact || "-",
    },
    {
      key: "phone",
      title: isCn ? "电话" : "Phone",
      render: (item: TenantInfo) => item.phone || "-",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: TenantInfo) => (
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
      key: "expireTime",
      title: isCn ? "到期时间" : "Expire Time",
      render: (item: TenantInfo) =>
        item.expireTime
          ? new Date(item.expireTime).toLocaleString()
          : isCn
            ? "长期有效"
            : "Permanent",
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: TenantInfo) => (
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
          {isCn ? "租户管理" : "Tenant Management"}
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="w-4 h-4" />
          {isCn ? "新增租户" : "Add Tenant"}
        </button>
      </div>

      <DataTable
        columns={columns}
        data={tenants}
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