"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Edit } from "lucide-react";
interface MemberRecord {
  id: number;
  userId: number;
  tenantId: number;
  expireAt: number;
  status: number;
  createTime: string;
}
export default function ServiceMemberPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const fetchMembers = async () => {
      try {
        setLoading(true);
        const result = await get<MemberRecord[]>(API_PATHS.userMember.list);
        if (result) {
          setMembers(result);
          setTotal(result.length);
        }
      } catch (error) {
        console.error("Failed to load members:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, [page, pageSize]);
  const getExpireStatus = (expireAt: number) => {
    if (expireAt === 0)
      return {
        text: isCn ? "无会员" : "No Member",
        color: "bg-gray-500/10 text-gray-500",
      };
    const now = Math.floor(Date.now() / 1000);
    if (expireAt > now) {
      const daysLeft = Math.ceil((expireAt - now) / (24 * 60 * 60));
      return {
        text: isCn ? `${daysLeft}天后过期` : `${daysLeft} days left`,
        color: "bg-green-500/10 text-green-500",
      };
    }
    return {
      text: isCn ? "已过期" : "Expired",
      color: "bg-red-500/10 text-red-500",
    };
  };
  const columns = [
    { key: "id", title: "ID" },
    { key: "userId", title: isCn ? "用户ID" : "User ID" },
    { key: "tenantId", title: isCn ? "租户ID" : "Tenant ID" },
    {
      key: "expireAt",
      title: isCn ? "会员状态" : "Member Status",
      render: (item: MemberRecord) => {
        const status = getExpireStatus(item.expireAt);
        return (
          <span className={`px-2 py-1 rounded-full text-xs ${status.color}`}>
            {status.text}
          </span>
        );
      },
    },
    {
      key: "expireTime",
      title: isCn ? "到期时间" : "Expire Time",
      render: (item: MemberRecord) =>
        item.expireAt > 0
          ? new Date(item.expireAt * 1000).toLocaleString()
          : "-",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: MemberRecord) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${
            item.status === 1
              ? "bg-green-500/10 text-green-500"
              : "bg-red-500/10 text-red-500"
          }`}
        >
          {item.status === 1
            ? isCn
              ? "正常"
              : "Normal"
            : isCn
              ? "禁用"
              : "Disabled"}
        </span>
      ),
    },
    {
      key: "createTime",
      title: isCn ? "创建时间" : "Create Time",
      render: (item: MemberRecord) =>
        new Date(item.createTime).toLocaleString(),
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: MemberRecord) => (
        <div className="flex items-center gap-2">
          <button
            className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
            title={isCn ? "编辑会员" : "Edit Member"}
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
        </div>
      ),
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">
          {isCn ? "会员管理" : "Member Management"}
        </h1>
      </div>
      <DataTable
        columns={columns}
        data={members}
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
