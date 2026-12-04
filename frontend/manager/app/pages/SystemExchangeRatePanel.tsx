"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Edit } from "lucide-react";
interface ExchangeRate {
  id: number;
  currencyCode: string;
  currencyName: string;
  currencyNameEn?: string;
  symbol?: string;
  creditPerUnit: string;
  effectiveFrom: string;
  effectiveTo?: string;
  status: number;
}
export default function SystemExchangeRatePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [filteredRates, setFilteredRates] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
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
      const result = await get<ExchangeRate[]>(API_PATHS.aiCurrencyRate.list);
      if (result) {
        setRates(result);
        setTotal(result.length);
      }
    } catch (error) {
      console.error("Failed to load rates:", error);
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
  // Filter rates based on search criteria
  useEffect(() => {
    let filtered = [...rates];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (r) =>
          r.currencyCode.toLowerCase().includes(keyword) ||
          r.currencyName.toLowerCase().includes(keyword) ||
          r.currencyNameEn?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (r) => r.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredRates(filtered);
    setTotal(filtered.length);
  }, [rates, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:economy:exchange-rate";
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
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "currencyCode",
      title: isCn ? "货币代码" : "Currency Code",
      render: (item: ExchangeRate) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {item.currencyCode}
        </code>
      ),
    },
    {
      key: "currencyName",
      title: isCn ? "货币名称" : "Currency Name",
      render: (item: ExchangeRate) => (
        <div className="flex items-center gap-2">
          <span className="text-lg">{item.symbol}</span>
          <span>
            {isCn
              ? item.currencyName
              : item.currencyNameEn || item.currencyName}
          </span>
        </div>
      ),
    },
    {
      key: "creditPerUnit",
      title: isCn ? "积分汇率" : "Credit Rate",
      render: (item: ExchangeRate) => (
        <span className="font-medium">
          {parseFloat(item.creditPerUnit).toFixed(2)}
        </span>
      ),
    },
    {
      key: "effectiveFrom",
      title: isCn ? "生效时间" : "Effective From",
      render: (item: ExchangeRate) =>
        new Date(item.effectiveFrom).toLocaleString(),
    },
    {
      key: "effectiveTo",
      title: isCn ? "失效时间" : "Effective To",
      render: (item: ExchangeRate) =>
        item.effectiveTo
          ? new Date(item.effectiveTo).toLocaleString()
          : isCn
            ? "长期有效"
            : "Active",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: ExchangeRate) => (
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
      render: (item: ExchangeRate) => (
        <div className="flex items-center gap-2">
          {hasPermission("update") && (
            <button
              className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
              title={isCn ? "编辑" : "Edit"}
            >
              <Edit className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      ),
    },
  ];
  const searchFields = [
    {
      key: "keyword",
      placeholder: isCn ? "搜索货币代码、名称" : "Search currency code, name",
      placeholderEn: "Search currency code, name",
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
        {isCn ? "汇率管理" : "Exchange Rate Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredRates}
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
        showCreate
        hasPermission={hasPermission}
        createLabel={isCn ? "新增汇率" : "Add Rate"}
        createLabelEn="Add Rate"
      />
    </div>
  );
}
