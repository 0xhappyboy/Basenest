"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Plus, Search, Trash2, Edit } from "lucide-react";
interface SystemUser {
  id: number;
  username: string;
  nickname?: string;
  realName?: string;
  email?: string;
  phone?: string;
  dept?: string;
  jobTitle?: string;
  status: number;
  isSuper: number;
  lastLoginTime?: string;
  createTime: string;
}
export default function SystemUserPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [keyword, setKeyword] = useState("");
  const [searchKeyword, setSearchKeyword] = useState("");
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        let result;
        if (searchKeyword) {
          result = await get<SystemUser[]>(
            `${API_PATHS.systemUser.search}?keyword=${encodeURIComponent(searchKeyword)}`,
          );
        } else {
          result = await get<SystemUser[]>(API_PATHS.systemUser.list);
        }
        if (result) {
          setUsers(result);
          setTotal(result.length);
        }
      } catch (error) {
        console.error("Failed to load users:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUsers();
  }, [page, pageSize, searchKeyword]);
  const handleSearch = () => {
    setSearchKeyword(keyword);
    setPage(1);
  };
  const handleDelete = async (id: number) => {
    if (
      !confirm(
        isCn ? "确定删除该用户吗？" : "Are you sure to delete this user?",
      )
    )
      return;
    try {
      await del(API_PATHS.systemUser.byId(id));
      // Reload after delete
      let result;
      if (searchKeyword) {
        result = await get<SystemUser[]>(
          `${API_PATHS.systemUser.search}?keyword=${encodeURIComponent(searchKeyword)}`,
        );
      } else {
        result = await get<SystemUser[]>(API_PATHS.systemUser.list);
      }
      if (result) {
        setUsers(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to delete user:", error);
    }
  };
  const columns = [
    {
      key: "id",
      title: isCn ? "ID" : "ID",
    },
    {
      key: "username",
      title: isCn ? "用户名" : "Username",
    },
    {
      key: "nickname",
      title: isCn ? "昵称" : "Nickname",
      render: (item: SystemUser) => item.nickname || "-",
    },
    {
      key: "email",
      title: isCn ? "邮箱" : "Email",
      render: (item: SystemUser) => item.email || "-",
    },
    {
      key: "phone",
      title: isCn ? "手机号" : "Phone",
      render: (item: SystemUser) => item.phone || "-",
    },
    {
      key: "dept",
      title: isCn ? "部门" : "Department",
      render: (item: SystemUser) => item.dept || "-",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: SystemUser) => (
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
      key: "isSuper",
      title: isCn ? "超级管理员" : "Super Admin",
      render: (item: SystemUser) =>
        item.isSuper === 1 ? (isCn ? "是" : "Yes") : isCn ? "否" : "No",
    },
    {
      key: "lastLoginTime",
      title: isCn ? "最后登录" : "Last Login",
      render: (item: SystemUser) =>
        item.lastLoginTime
          ? new Date(item.lastLoginTime).toLocaleString()
          : "-",
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: SystemUser) => (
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
          {isCn ? "用户管理" : "User Management"}
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="w-4 h-4" />
          {isCn ? "新增用户" : "Add User"}
        </button>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            placeholder={
              isCn
                ? "搜索用户名、昵称、姓名"
                : "Search username, nickname, name"
            }
            className="px-3 py-2 text-sm bg-muted/50 border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-foreground/20 w-64"
          />
          <button
            onClick={handleSearch}
            className="p-2 rounded-lg border border-border hover:bg-muted transition-colors"
          >
            <Search className="w-4 h-4" />
          </button>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={users}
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
