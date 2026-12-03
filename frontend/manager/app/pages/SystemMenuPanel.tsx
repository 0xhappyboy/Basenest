"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Plus, Trash2, Edit } from "lucide-react";
interface SystemMenu {
  id: number;
  parentId: number;
  level: number;
  name: string;
  nameEn?: string;
  code: string;
  icon?: string;
  permission?: string;
  sortOrder: number;
  visible: number;
  status: number;
  createTime: string;
}
export default function SystemMenuPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [menus, setMenus] = useState<SystemMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const loadMenus = async () => {
    try {
      setLoading(true);
      const result = await get<SystemMenu[]>(API_PATHS.systemMenu.list);
      if (result) {
        setMenus(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load menus:", error);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    const fetchMenus = async () => {
      try {
        setLoading(true);
        const result = await get<SystemMenu[]>(API_PATHS.systemMenu.list);
        if (result) {
          setMenus(result);
          setTotal(result.length);
        }
      } catch (error) {
        console.error("Failed to load menus:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenus();
  }, [page, pageSize]);
  const handleDelete = async (id: number) => {
    if (
      !confirm(
        isCn ? "确定删除该菜单吗？" : "Are you sure to delete this menu?",
      )
    )
      return;
    try {
      await del(API_PATHS.systemMenu.byId(id));
      loadMenus();
    } catch (error) {
      console.error("Failed to delete menu:", error);
    }
  };
  const getParentName = (parentId: number) => {
    if (parentId === 0) return isCn ? "根目录" : "Root";
    const parent = menus.find((m) => m.id === parentId);
    return parent ? (isCn ? parent.name : parent.nameEn || parent.name) : "-";
  };
  const columns = [
    {
      key: "id",
      title: "ID",
    },
    {
      key: "name",
      title: isCn ? "菜单名称" : "Menu Name",
      render: (item: SystemMenu) => (
        <div style={{ paddingLeft: (item.level - 1) * 16 }}>
          <span className="font-medium">
            {isCn ? item.name : item.nameEn || item.name}
          </span>
        </div>
      ),
    },
    {
      key: "code",
      title: isCn ? "菜单编码" : "Menu Code",
    },
    {
      key: "parentId",
      title: isCn ? "父级菜单" : "Parent Menu",
      render: (item: SystemMenu) => getParentName(item.parentId),
    },
    {
      key: "level",
      title: isCn ? "层级" : "Level",
    },
    {
      key: "permission",
      title: isCn ? "权限标识" : "Permission",
      render: (item: SystemMenu) => item.permission || "-",
    },
    {
      key: "sortOrder",
      title: isCn ? "排序" : "Sort Order",
    },
    {
      key: "visible",
      title: isCn ? "可见" : "Visible",
      render: (item: SystemMenu) =>
        item.visible === 1 ? (isCn ? "显示" : "Show") : isCn ? "隐藏" : "Hide",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: SystemMenu) => (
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
      render: (item: SystemMenu) => (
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
          {isCn ? "菜单管理" : "Menu Management"}
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="w-4 h-4" />
          {isCn ? "新增菜单" : "Add Menu"}
        </button>
      </div>
      <DataTable
        columns={columns}
        data={menus}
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
