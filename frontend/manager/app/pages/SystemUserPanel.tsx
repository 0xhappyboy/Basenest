"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, post, put, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import PupopModalWindow, { FieldDef } from "../components/PupopModalWindow";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { Edit, Trash2 } from "lucide-react";
interface SystemUser {
  id: number;
  username: string;
  nickname?: string;
  realName?: string;
  email?: string;
  phone?: string;
  dept?: string;
  jobTitle?: string;
  gender?: number;
  status: number;
  isSuper: number;
  lastLoginTime?: string;
  createTime: string;
}
interface RoleOption {
  id: number;
  name: string;
  nameEn?: string;
  code: string;
}
interface DeptOption {
  id: number;
  name: string;
  nameEn?: string;
  code: string;
}
interface JobTitleOption {
  id: number;
  name: string;
  nameEn?: string;
  code: string;
}
const IMPORT_COLUMNS = [
  { key: "username", label: "username", example: "john_doe" },
  { key: "nickname", label: "nickname", example: "John Doe" },
  { key: "realName", label: "realName", example: "John Doe" },
  { key: "email", label: "email", example: "john@example.com" },
  { key: "phone", label: "phone", example: "13800000000" },
  { key: "dept", label: "dept", example: "Engineering" },
  { key: "jobTitle", label: "jobTitle", example: "Senior Engineer" },
  { key: "gender", label: "gender", example: "1" },
  { key: "status", label: "status", example: "1" },
];
export default function SystemUserPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<SystemUser[]>([]);
  const [userRolesMap, setUserRolesMap] = useState<Map<number, string>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<SystemUser | null>(null);
  const [editingRoleIds, setEditingRoleIds] = useState<number[]>([]);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<(number | string)[]>(
    [],
  );
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  const [roles, setRoles] = useState<RoleOption[]>([]);
  const [depts, setDepts] = useState<DeptOption[]>([]);
  const [jobTitles, setJobTitles] = useState<JobTitleOption[]>([]);
  // Search values
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    gender: "",
    dept: "",
    jobTitle: "",
    role: "",
    status: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<SystemUser[]>(API_PATHS.systemUser.list);
      if (result) {
        setUsers(result);
        setTotal(result.length);
        await loadUserRoles(result);
      }
    } catch (err) {
      console.error("Failed to load users:", err);
      error(
        isCn ? "加载失败" : "Load Failed",
        isCn ? "无法加载用户列表" : "Failed to load user list",
      );
    } finally {
      setLoading(false);
    }
  };
  const loadUserRoles = async (usersList: SystemUser[]) => {
    const map = new Map<number, string>();
    try {
      for (const user of usersList) {
        const roleIds = await get<number[]>(
          API_PATHS.systemUser.roles(user.id),
        );
        if (roleIds && roleIds.length > 0 && roles.length > 0) {
          const roleNames = roleIds
            .map((id) => {
              const role = roles.find((r) => r.id === id);
              return role
                ? isCn
                  ? role.name
                  : role.nameEn || role.name
                : null;
            })
            .filter(Boolean)
            .join(", ");
          map.set(user.id, roleNames);
        }
      }
      setUserRolesMap(map);
    } catch (err) {
      console.error("Failed to load user roles:", err);
    }
  };
  const loadOptions = async () => {
    try {
      const [rolesData, deptsData, jobTitlesData] = await Promise.all([
        get<RoleOption[]>(API_PATHS.systemRole.list),
        get<DeptOption[]>(API_PATHS.systemDept.list),
        get<JobTitleOption[]>(API_PATHS.systemJobTitle.list),
      ]);
      if (rolesData) setRoles(rolesData);
      if (deptsData) setDepts(deptsData);
      if (jobTitlesData) setJobTitles(jobTitlesData);
    } catch (err) {
      console.error("Failed to load options:", err);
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
    loadOptions();
    loadUserPermissions();
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [page, pageSize, roles]);
  // Filter users based on search criteria
  useEffect(() => {
    let filtered = [...users];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (u) =>
          u.username.toLowerCase().includes(keyword) ||
          u.nickname?.toLowerCase().includes(keyword) ||
          u.realName?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.gender) {
      filtered = filtered.filter(
        (u) => u.gender === Number(searchValues.gender),
      );
    }
    if (searchValues.dept) {
      filtered = filtered.filter((u) => u.dept === searchValues.dept);
    }
    if (searchValues.jobTitle) {
      filtered = filtered.filter((u) => u.jobTitle === searchValues.jobTitle);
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
    const basePerm = "system:user";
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
      gender: "",
      dept: "",
      jobTitle: "",
      role: "",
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
      await del(API_PATHS.systemUser.byId(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "用户已删除" : "User has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete user:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除用户" : "Failed to delete user",
      );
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
        await del(API_PATHS.systemUser.byId(Number(id)));
      }
      success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? `已删除 ${selectedRowKeys.length} 个用户`
          : `Deleted ${selectedRowKeys.length} users`,
      );
      setSelectedRowKeys([]);
      loadData();
    } catch (err) {
      console.error("Failed to batch delete users:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除用户" : "Failed to delete users",
      );
    }
  };
  const handleExport = (
    selectedOnly: boolean,
    selectedKeys: (number | string)[],
  ) => {
    const header =
      "id,username,nickname,realName,email,phone,dept,jobTitle,gender,status,isSuper,lastLoginTime,createTime";
    let dataToExport: SystemUser[];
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
        u.realName || "",
        u.email || "",
        u.phone || "",
        u.dept || "",
        u.jobTitle || "",
        u.gender ?? "",
        u.status,
        u.isSuper,
        u.lastLoginTime || "",
        u.createTime || "",
      ].join(","),
    );
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "system_users.csv";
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
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      let imported = 0;
      for (const row of rows) {
        if (!row.username) continue;
        await post(API_PATHS.systemUser.list, {
          username: row.username,
          password: "123456",
          nickname: row.nickname || null,
          realName: row.realName || null,
          email: row.email || null,
          phone: row.phone || null,
          dept: row.dept || null,
          jobTitle: row.jobTitle || null,
          gender: row.gender ? Number(row.gender) : 1,
          status: row.status ? Number(row.status) : 1,
          isSuper: 0,
          isDeleted: 0,
          loginFailCount: 0,
        });
        imported++;
      }
      success(
        isCn ? "导入成功" : "Import Successful",
        isCn ? `已导入 ${imported} 条记录` : `Imported ${imported} records`,
      );
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to import users:", err);
      error(
        isCn ? "导入失败" : "Import Failed",
        isCn ? "无法导入用户数据" : "Failed to import user data",
      );
      return false;
    }
  };
  const formFields: FieldDef[] = [
    {
      key: "username",
      label: isCn ? "用户名" : "Username",
      labelEn: "Username",
      required: true,
      disabled: modalMode === "edit",
    },
    { key: "nickname", label: isCn ? "昵称" : "Nickname", labelEn: "Nickname" },
    {
      key: "realName",
      label: isCn ? "姓名" : "Real Name",
      labelEn: "Real Name",
    },
    { key: "email", label: isCn ? "邮箱" : "Email", labelEn: "Email" },
    { key: "phone", label: isCn ? "手机号" : "Phone", labelEn: "Phone" },
    {
      key: "gender",
      label: isCn ? "性别" : "Gender",
      labelEn: "Gender",
      type: "select",
      required: true,
      options: [
        { value: 1, label: isCn ? "男" : "Male", labelEn: "Male" },
        { value: 2, label: isCn ? "女" : "Female", labelEn: "Female" },
        { value: 0, label: isCn ? "未知" : "Unknown", labelEn: "Unknown" },
      ],
    },
    {
      key: "dept",
      label: isCn ? "部门" : "Department",
      labelEn: "Department",
      type: "select",
      options: depts.map((d) => ({
        value: d.name,
        label: isCn ? d.name : d.nameEn || d.name,
        labelEn: d.nameEn || d.name,
      })),
    },
    {
      key: "jobTitle",
      label: isCn ? "职务" : "Job Title",
      labelEn: "Job Title",
      type: "select",
      options: jobTitles.map((j) => ({
        value: j.name,
        label: isCn ? j.name : j.nameEn || j.name,
        labelEn: j.nameEn || j.name,
      })),
    },
    {
      key: "roleIds",
      label: isCn ? "角色" : "Roles",
      labelEn: "Roles",
      type: "select",
      options: roles.map((r) => ({
        value: r.id,
        label: isCn ? r.name : r.nameEn || r.name,
        labelEn: r.nameEn || r.name,
      })),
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
  if (modalMode === "create") {
    formFields.splice(1, 0, {
      key: "password",
      label: isCn ? "密码" : "Password",
      labelEn: "Password",
      type: "password",
      required: true,
    });
  }
  const handleCreate = () => {
    setModalMode("create");
    setEditingItem(null);
    setEditingRoleIds([]);
    setModalOpen(true);
  };
  const handleEdit = async (item: SystemUser) => {
    setModalMode("edit");
    setEditingItem(item);
    try {
      const roleIds = await get<number[]>(API_PATHS.systemUser.roles(item.id));
      if (roleIds) {
        setEditingRoleIds(roleIds);
      } else {
        setEditingRoleIds([]);
      }
    } catch {
      setEditingRoleIds([]);
    }
    setModalOpen(true);
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      const roleId = values.roleIds ? Number(values.roleIds) : null;
      const genderValue =
        values.gender !== undefined && values.gender !== ""
          ? Number(values.gender)
          : 1;
      if (modalMode === "create") {
        const newUserId = await post<number>(API_PATHS.systemUser.list, {
          username: values.username,
          password: values.password,
          nickname: values.nickname || null,
          realName: values.realName || null,
          email: values.email || null,
          phone: values.phone || null,
          dept: values.dept || null,
          jobTitle: values.jobTitle || null,
          gender: genderValue,
          status: Number(values.status),
          isSuper: 0,
          isDeleted: 0,
          loginFailCount: 0,
        });
        if (roleId && newUserId) {
          await put(API_PATHS.systemUser.roles(newUserId), [roleId]);
        }
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "用户已创建" : "User has been created",
        );
      } else if (editingItem) {
        await put(API_PATHS.systemUser.byId(editingItem.id), {
          id: editingItem.id,
          username: editingItem.username,
          nickname: values.nickname || null,
          realName: values.realName || null,
          email: values.email || null,
          phone: values.phone || null,
          dept: values.dept || null,
          jobTitle: values.jobTitle || null,
          gender: genderValue,
          status: Number(values.status),
          isSuper: editingItem.isSuper,
          isDeleted: 0,
          loginFailCount: 0,
        });
        if (roleId) {
          await put(API_PATHS.systemUser.roles(editingItem.id), [roleId]);
        }
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "用户已更新" : "User has been updated",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save user:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存用户" : "Failed to save user",
      );
      return false;
    }
  };
  const getGenderText = (gender?: number) => {
    if (gender === 1) return isCn ? "男" : "Male";
    if (gender === 2) return isCn ? "女" : "Female";
    return isCn ? "未知" : "Unknown";
  };
  const columns = [
    { key: "id", title: "ID", sortable: true },
    { key: "username", title: isCn ? "用户名" : "Username", sortable: true },
    {
      key: "nickname",
      title: isCn ? "昵称" : "Nickname",
      render: (item: SystemUser) => item.nickname || "-",
    },
    {
      key: "gender",
      title: isCn ? "性别" : "Gender",
      render: (item: SystemUser) => getGenderText(item.gender),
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
      key: "jobTitle",
      title: isCn ? "职务" : "Job Title",
      render: (item: SystemUser) => item.jobTitle || "-",
    },
    {
      key: "roles",
      title: isCn ? "角色" : "Roles",
      render: (item: SystemUser) => userRolesMap.get(item.id) || "-",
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
          {hasPermission("update") && (
            <button
              onClick={() => handleEdit(item)}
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
      key: "gender",
      placeholder: isCn ? "性别" : "Gender",
      placeholderEn: "Gender",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "男" : "Male", labelEn: "Male" },
        { value: "2", label: isCn ? "女" : "Female", labelEn: "Female" },
      ],
      width: "w-24",
    },
    {
      key: "dept",
      placeholder: isCn ? "部门" : "Department",
      placeholderEn: "Department",
      type: "select" as const,
      options: depts.map((d) => ({
        value: d.name,
        label: isCn ? d.name : d.nameEn || d.name,
        labelEn: d.nameEn || d.name,
      })),
      width: "w-32",
    },
    {
      key: "jobTitle",
      placeholder: isCn ? "职务" : "Job Title",
      placeholderEn: "Job Title",
      type: "select" as const,
      options: jobTitles.map((j) => ({
        value: j.name,
        label: isCn ? j.name : j.nameEn || j.name,
        labelEn: j.nameEn || j.name,
      })),
      width: "w-32",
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
        {isCn ? "用户管理" : "User Management"}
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
        showImport
        onCreate={handleCreate}
        onDelete={handleBatchDelete}
        onExport={handleExport}
        onImport={() => setImportOpen(true)}
        hasPermission={hasPermission}
        createLabel={isCn ? "新增用户" : "Add User"}
        createLabelEn="Add User"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? isCn
              ? "新增用户"
              : "Add User"
            : isCn
              ? "编辑用户"
              : "Edit User"
        }
        titleEn={modalMode === "create" ? "Add User" : "Edit User"}
        fields={formFields}
        initialValues={
          editingItem
            ? {
                ...editingItem,
                roleIds: editingRoleIds[0] || "",
                gender: editingItem.gender ?? 1,
              }
            : { gender: 1 }
        }
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      <PupopModalWindow
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={isCn ? "导入用户" : "Import Users"}
        titleEn="Import Users"
        fields={[]}
        onSubmit={async () => true}
        showImport={true}
        importColumns={IMPORT_COLUMNS}
        onImport={handleImport}
        submitText={isCn ? "关闭" : "Close"}
        submitTextEn="Close"
      />
      {confirmDialog}
      {toastContainer}
    </div>
  );
}
