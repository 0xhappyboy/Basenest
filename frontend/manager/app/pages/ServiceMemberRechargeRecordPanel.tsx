"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { Trash2 } from "lucide-react";
interface MemberRechargeRecord {
  id: number;
  recordNo: string;
  userId: number;
  tenantId: number;
  memberTypeId: number;
  durationDays: number;
  amount: string;
  currency: string;
  paymentMethod?: string;
  transactionId?: string;
  status: number;
  createTime: string;
  memberTypeCode?: string;
  memberTypeName?: string;
  memberTypeNameEn?: string;
}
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
const EXPANDED_STORAGE_KEY = "member_recharge_panel_expanded_rows";
function readExpandedState(): (number | string)[] {
  if (typeof window === "undefined") return [];
  try {
    const stored = localStorage.getItem(EXPANDED_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Ignore parse errors
  }
  return [];
}
export default function ServiceMemberRechargeRecordPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [records, setRecords] = useState<MemberRechargeRecord[]>([]);
  const [filteredRecords, setFilteredRecords] = useState<
    MemberRechargeRecord[]
  >([]);
  const [usersMap, setUsersMap] = useState<Map<number, ServiceUser>>(new Map());
  const [tenantsMap, setTenantsMap] = useState<Map<number, TenantInfo>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [expandedRowKeys, setExpandedRowKeys] =
    useState<(number | string)[]>(readExpandedState);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    memberTypeCode: "",
    status: "",
  });
  useEffect(() => {
    try {
      localStorage.setItem(
        EXPANDED_STORAGE_KEY,
        JSON.stringify(expandedRowKeys),
      );
    } catch {
      // Ignore storage errors
    }
  }, [expandedRowKeys]);
  const loadData = async () => {
    try {
      setLoading(true);
      const usersData = await get<ServiceUser[]>(API_PATHS.userInfo.list);
      if (usersData) {
        const uMap = new Map<number, ServiceUser>();
        usersData.forEach((u) => uMap.set(u.id, u));
        setUsersMap(uMap);
      }
      const tenantsData = await get<TenantInfo[]>(API_PATHS.tenantInfo.list);
      if (tenantsData) {
        const tMap = new Map<number, TenantInfo>();
        tenantsData.forEach((t) => tMap.set(t.id, t));
        setTenantsMap(tMap);
      }
      const recordsData = await get<MemberRechargeRecord[]>(
        API_PATHS.userMemberRechargeRecord.list,
      );
      if (recordsData) {
        setRecords(recordsData);
        setTotal(recordsData.length);
      }
    } catch (err) {
      console.error("Failed to load member recharge records:", err);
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
      if (!verifyResult || verifyResult.code !== 200 || !verifyResult.userId)
        return;
      const userId = verifyResult.userId;
      const userResult = await get<{ isSuper?: number }>(
        API_PATHS.systemUser.byId(userId),
      );
      if (!userResult) return;
      if (userResult.isSuper === 1) {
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
        if (rolePerms) rolePerms.forEach((p) => allPerms.add(p));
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
  useEffect(() => {
    let filtered = [...records];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter((r) => {
        const user = usersMap.get(r.userId);
        const tenant = tenantsMap.get(r.tenantId);
        return (
          r.recordNo.toLowerCase().includes(keyword) ||
          user?.username.toLowerCase().includes(keyword) ||
          user?.nickname?.toLowerCase().includes(keyword) ||
          tenant?.name.toLowerCase().includes(keyword) ||
          tenant?.nameEn?.toLowerCase().includes(keyword)
        );
      });
    }
    if (searchValues.memberTypeCode) {
      filtered = filtered.filter(
        (r) => r.memberTypeCode === searchValues.memberTypeCode,
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (r) => r.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredRecords(filtered);
    setTotal(filtered.length);
  }, [records, searchValues, usersMap, tenantsMap]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    return userPermissions.has(
      `business:recharge:member-recharge:${operation}`,
    );
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => setPage(1);
  const handleReset = () => {
    setSearchValues({ keyword: "", memberTypeCode: "", status: "" });
    setPage(1);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除记录" : "Delete Record",
      titleEn: "Delete Record",
      message: isCn
        ? "确定要删除该充值记录吗？"
        : "Are you sure you want to delete this recharge record?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.userMemberRechargeRecord.delete(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "记录已删除" : "Record has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete record:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除记录" : "Failed to delete record",
      );
    }
  };
  const handleExpand = (item: MemberRechargeRecord, expanded: boolean) => {
    if (expanded) {
      setExpandedRowKeys((prev) => [...prev, item.id]);
    } else {
      setExpandedRowKeys((prev) => prev.filter((key) => key !== item.id));
    }
  };
  const getUserNickname = (userId: number) =>
    usersMap.get(userId)?.nickname || "-";
  const getTenantName = (tenantId: number) => {
    const tenant = tenantsMap.get(tenantId);
    if (!tenant) return "-";
    return isCn ? tenant.name : tenant.nameEn || tenant.name;
  };
  const getMemberTypeBadge = (memberTypeCode?: string) => {
    const colors: Record<string, string> = {
      monthly: "bg-blue-500/10 text-blue-500",
      yearly: "bg-purple-500/10 text-purple-500",
      quarterly: "bg-green-500/10 text-green-500",
      weekly: "bg-orange-500/10 text-orange-500",
    };
    return colors[memberTypeCode || ""] || "bg-gray-500/10 text-gray-500";
  };
  const getMemberTypeName = (item: MemberRechargeRecord) => {
    if (isCn) {
      return item.memberTypeName || item.memberTypeCode || "-";
    }
    return (
      item.memberTypeNameEn || item.memberTypeName || item.memberTypeCode || "-"
    );
  };
  const getStatusBadge = (status: number) => {
    if (status === 1)
      return {
        text: isCn ? "成功" : "Success",
        color: "bg-green-500/10 text-green-500",
      };
    if (status === 2)
      return {
        text: isCn ? "失败" : "Failed",
        color: "bg-red-500/10 text-red-500",
      };
    return {
      text: isCn ? "待处理" : "Pending",
      color: "bg-yellow-500/10 text-yellow-500",
    };
  };
  const renderExpandedContent = (item: MemberRechargeRecord) => {
    const user = usersMap.get(item.userId);
    const tenant = tenantsMap.get(item.tenantId);
    return (
      <div className="flex gap-4 p-2">
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "用户信息" : "User Info"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "用户名" : "Username"}
              </span>
              <span className="font-medium truncate ml-2">
                {user?.username || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "昵称" : "Nickname"}
              </span>
              <span className="font-medium truncate ml-2">
                {user?.nickname || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "邮箱" : "Email"}
              </span>
              <span className="font-medium truncate ml-2">
                {user?.email || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "手机号" : "Phone"}
              </span>
              <span className="font-medium truncate ml-2">
                {user?.phone || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">
                {isCn ? "状态" : "Status"}
              </span>
              <span className="font-medium ml-2">
                {user ? (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${user.status === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}
                  >
                    {user.status === 1
                      ? isCn
                        ? "启用"
                        : "Active"
                      : isCn
                        ? "禁用"
                        : "Disabled"}
                  </span>
                ) : (
                  "-"
                )}
              </span>
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "租户信息" : "Tenant Info"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "租户名称" : "Tenant Name"}
              </span>
              <span className="font-medium truncate ml-2">
                {tenant
                  ? isCn
                    ? tenant.name
                    : tenant.nameEn || tenant.name
                  : "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "编码" : "Code"}
              </span>
              <span className="font-medium truncate ml-2">
                {tenant?.code || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "联系人" : "Contact"}
              </span>
              <span className="font-medium truncate ml-2">
                {tenant?.contact || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">
                {isCn ? "状态" : "Status"}
              </span>
              <span className="font-medium ml-2">
                {tenant ? (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] ${tenant.status === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}
                  >
                    {tenant.status === 1
                      ? isCn
                        ? "启用"
                        : "Active"
                      : isCn
                        ? "禁用"
                        : "Disabled"}
                  </span>
                ) : (
                  "-"
                )}
              </span>
            </div>
          </div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="text-[10px] font-medium text-muted-foreground mb-1.5 uppercase tracking-wide">
            {isCn ? "交易信息" : "Transaction Info"}
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "支付方式" : "Payment Method"}
              </span>
              <span className="font-medium truncate ml-2">
                {item.paymentMethod || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "交易号" : "Transaction ID"}
              </span>
              <span className="font-medium truncate ml-2">
                {item.transactionId || "-"}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1 border-b border-border/50">
              <span className="text-muted-foreground">
                {isCn ? "金额" : "Amount"}
              </span>
              <span className="font-medium ml-2">
                {item.currency} {parseFloat(item.amount).toFixed(2)}
              </span>
            </div>
            <div className="flex items-center justify-between text-xs py-1">
              <span className="text-muted-foreground">
                {isCn ? "时长" : "Duration"}
              </span>
              <span className="font-medium ml-2">
                {item.durationDays} {isCn ? "天" : "days"}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  };
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "recordNo",
      title: isCn ? "记录编号" : "Record No",
      render: (item: MemberRechargeRecord) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {item.recordNo}
        </code>
      ),
    },
    { key: "userId", title: isCn ? "用户ID" : "User ID" },
    {
      key: "nickname",
      title: isCn ? "用户昵称" : "Nickname",
      render: (item: MemberRechargeRecord) => getUserNickname(item.userId),
    },
    { key: "tenantId", title: isCn ? "租户ID" : "Tenant ID" },
    {
      key: "tenantName",
      title: isCn ? "租户名称" : "Tenant Name",
      render: (item: MemberRechargeRecord) => getTenantName(item.tenantId),
    },
    {
      key: "memberType",
      title: isCn ? "会员类型" : "Member Type",
      render: (item: MemberRechargeRecord) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getMemberTypeBadge(item.memberTypeCode)}`}
        >
          {getMemberTypeName(item)}
        </span>
      ),
    },
    {
      key: "durationDays",
      title: isCn ? "时长(天)" : "Duration",
      render: (item: MemberRechargeRecord) => item.durationDays,
    },
    {
      key: "amount",
      title: isCn ? "金额" : "Amount",
      render: (item: MemberRechargeRecord) => (
        <span className="font-medium">
          {item.currency} {parseFloat(item.amount).toFixed(2)}
        </span>
      ),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: MemberRechargeRecord) => {
        const status = getStatusBadge(item.status);
        return (
          <span className={`px-2 py-1 rounded-full text-xs ${status.color}`}>
            {status.text}
          </span>
        );
      },
    },
    {
      key: "createTime",
      title: isCn ? "时间" : "Time",
      render: (item: MemberRechargeRecord) =>
        new Date(item.createTime).toLocaleString(),
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: MemberRechargeRecord) => (
        <div className="flex items-center gap-2">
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
      placeholder: isCn
        ? "搜索用户名、昵称、租户、记录编号"
        : "Search username, nickname, tenant, record no",
      placeholderEn: "Search username, nickname, tenant, record no",
      type: "text" as const,
      width: "w-64",
    },
    {
      key: "memberTypeCode",
      placeholder: isCn ? "会员类型" : "Member Type",
      placeholderEn: "Member Type",
      type: "select" as const,
      options: Array.from(
        new Map(
          records
            .filter((r) => r.memberTypeCode)
            .map((r) => [
              r.memberTypeCode!,
              {
                value: r.memberTypeCode!,
                label: isCn
                  ? r.memberTypeName || r.memberTypeCode!
                  : r.memberTypeNameEn || r.memberTypeName || r.memberTypeCode!,
                labelEn:
                  r.memberTypeNameEn || r.memberTypeName || r.memberTypeCode!,
              },
            ]),
        ).values(),
      ),
      width: "w-28",
    },
    {
      key: "status",
      placeholder: isCn ? "状态" : "Status",
      placeholderEn: "Status",
      type: "select" as const,
      options: [
        { value: "1", label: isCn ? "成功" : "Success", labelEn: "Success" },
        { value: "0", label: isCn ? "待处理" : "Pending", labelEn: "Pending" },
        { value: "2", label: isCn ? "失败" : "Failed", labelEn: "Failed" },
      ],
      width: "w-24",
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-lg font-semibold text-foreground">
        {isCn ? "会员充值记录" : "Member Recharge Records"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredRecords}
        loading={loading}
        total={total}
        page={page}
        pageSize={pageSize}
        onPageChange={setPage}
        onPageSizeChange={setPageSize}
        emptyText={isCn ? "暂无数据" : "No data"}
        emptyTextEn="No data"
        searchFields={searchFields}
        searchValues={searchValues}
        onSearchChange={handleSearchChange}
        onSearch={handleSearch}
        onReset={handleReset}
        hasPermission={hasPermission}
        expandable
        expandedRowKeys={expandedRowKeys}
        onExpand={handleExpand}
        renderExpanded={renderExpandedContent}
      />
      {confirmDialog}
      {toastContainer}
    </div>
  );
}
