"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { Edit, Trash2 } from "lucide-react";
interface ServiceUser {
  id: number;
  username: string;
  nickname?: string;
  email?: string;
  phone?: string;
  status: number;
  lastLoginTime?: string;
  createTime: string;
}
export default function ServiceUserPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [users, setUsers] = useState<ServiceUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<ServiceUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [selectedRowKeys, setSelectedRowKeys] = useState<(number | string)[]>(
    [],
  );
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  // Search values
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    status: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<ServiceUser[]>(API_PATHS.userInfo.list);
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
  const loadUserPermissions = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      const verifyResult = await get<{ code: number; userId?: number }>(
        API_PATHS.auth.verify,
      );
      if (!verifyResult || verifyResult.code !== 200 || !verifyResult.userId) {
        return;
      }
      const userId = verifyResult.userId;
      const userResult = await get<{ isSuper?: number }>(
        API_PATHS.systemUser.byId(userId),
      );
      if (!userResult) return;
      const isSuper = userResult.isSuper === 1;
      if (isSuper) {
        setUserPermissions(new Set(["*"]));
        return;
      }
      const rolesResult = await get<{ id: number }[]>(
        API_PATHS.systemUser.roleDetails(userId),
      );
      if (!rolesResult) return;
      const allPerms = new Set<string>();
      for (const role of rolesResult) {
        const rolePerms = await get<string[]>(
          API_PATHS.systemRole.permissions(role.id),
        );
        if (rolePerms) {
          rolePerms.forEach((p) => allPerms.add(p));
        }
      }
      setUserPermissions(allPerms);
    } catch (err) {
      console.error("Failed to load user permissions:", err);
    }
  };
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
    loadUserPermissions();
  }, [page, pageSize]);
  // Filter users based on search criteria
  useEffect(() => {
    let filtered = [...users];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.username.toLowerCase().includes(keyword) ||
          u.nickname?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (u) => u.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredUsers(filtered);
    setTotal(filtered.length);
  }, [users, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "business:user";
    return userPermissions.has(`${basePerm}:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => {
    setPage(1);
  };
  const handleReset = () => {
    setSearchValues({
      keyword: "",
      status: "",
    });
    setPage(1);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除用户" : "Delete User",
      titleEn: "Delete User",
      message: isCn
        ? "确定要删除该用户吗？"
        : "Are you sure you want to delete this user?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.userInfo.byId(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "用户已删除" : "User has been deleted",
      );
      loadData();
    } catch (error) {
      console.error("Failed to delete user:", error);
    }
  };
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    const confirmed = await confirm({
      title: isCn ? "批量删除" : "Batch Delete",
      titleEn: "Batch Delete",
      message: isCn
        ? `确定要删除选中的 ${selectedRowKeys.length} 个用户吗？`
        : `Are you sure you want to delete ${selectedRowKeys.length} selected users?`,
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      for (const id of selectedRowKeys) {
        await del(API_PATHS.userInfo.byId(Number(id)));
      }
      success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? `已删除 ${selectedRowKeys.length} 个用户`
          : `Deleted ${selectedRowKeys.length} users`,
      );
      setSelectedRowKeys([]);
      loadData();
    } catch (error) {
      console.error("Failed to batch delete users:", error);
    }
  };
  const handleExport = (
    selectedOnly: boolean,
    selectedKeys: (number | string)[],
  ) => {
    const header =
      "id,username,nickname,email,phone,status,lastLoginTime,createTime";
    let dataToExport: ServiceUser[];
    if (selectedOnly && selectedKeys.length > 0) {
      dataToExport = filteredUsers.filter((u) => selectedKeys.includes(u.id));
    } else {
      dataToExport = filteredUsers;
    }
    const rows = dataToExport.map((u) =>
      [
        u.id,
        u.username,
        u.nickname || "",
        u.email || "",
        u.phone || "",
        u.status,
        u.lastLoginTime || "",
        u.createTime || "",
      ].join(","),
    );
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "service_users.csv";
    a.click();
    URL.revokeObjectURL(url);
    const exportMessage =
      selectedOnly && selectedKeys.length > 0
        ? isCn
          ? `已导出选中的 ${dataToExport.length} 条用户数据`
          : `Exported ${dataToExport.length} selected users`
        : isCn
          ? `已导出 ${dataToExport.length} 条用户数据`
          : `Exported ${dataToExport.length} users`;
    success(isCn ? "导出成功" : "Exported", exportMessage);
  };
  const columns = [
    { key: "id", title: "ID" },
    { key: "username", title: isCn ? "用户名" : "Username" },
    {
      key: "nickname",
      title: isCn ? "昵称" : "Nickname",
      render: (item: ServiceUser) => item.nickname || "-",
    },
    {
      key: "email",
      title: isCn ? "邮箱" : "Email",
      render: (item: ServiceUser) => item.email || "-",
    },
    {
      key: "phone",
      title: isCn ? "手机号" : "Phone",
      render: (item: ServiceUser) => item.phone || "-",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: ServiceUser) => (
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
      key: "lastLoginTime",
      title: isCn ? "最后登录" : "Last Login",
      render: (item: ServiceUser) =>
        item.lastLoginTime
          ? new Date(item.lastLoginTime).toLocaleString()
          : "-",
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: ServiceUser) => (
        <div className="flex items-center gap-2">
          {hasPermission("update") && (
            <button
              className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
              title={isCn ? "编辑" : "Edit"}
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
          )}
          {hasPermission("delete") && (
            <button
              onClick={() => handleDelete(item.id)}
              className="p-1.5 rounded-md border border-border hover:bg-muted hover:text-red-500 transition-colors"
              title={isCn ? "删除" : "Delete"}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn ? "搜索用户名、昵称" : "Search username, nickname",
      placeholderEn: "Search username, nickname",
      type: "text" as const,
      width: "w-40",
    },
    {
      key: "status",
      placeholder: isCn ? "状态" : "Status",
      placeholderEn: "Status",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "启用" : "Active", labelEn: "Active" },
        { value: "0", label: isCn ? "禁用" : "Disabled", labelEn: "Disabled" },
      ],
      width: "w-24",
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "业务用户管理" : "Service User Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredUsers}
        loading={loading}
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        emptyText={isCn ? "暂无数据" : "No data"}
        emptyTextEn="No data"
        selectable
        selectedRowKeys={selectedRowKeys}
        onSelect={setSelectedRowKeys}
        searchFields={searchFields}
        searchValues={searchValues}
        onSearchChange={handleSearchChange}
        onSearch={handleSearch}
        onReset={handleReset}
        showCreate
        showDelete
        showExport
        onCreate={() => {}}
        onDelete={handleBatchDelete}
        onExport={handleExport}
        hasPermission={hasPermission}
        createLabel={isCn ? "新增用户" : "Add User"}
        createLabelEn="Add User"
      />
      {confirmDialog}
      {toastContainer}
    </div>
  );
}
