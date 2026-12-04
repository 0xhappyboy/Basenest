"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Edit } from "lucide-react";
interface CreditRate {
  id: number;
  modelId: number;
  creditPerUnit: string;
  effectiveFrom: string;
  effectiveTo?: string;
  status: number;
}
interface AiModel {
  id: number;
  modelName: string;
  modelNameEn?: string;
  modelCode: string;
}
export default function SystemCreditRatePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [rates, setRates] = useState<CreditRate[]>([]);
  const [filteredRates, setFilteredRates] = useState<CreditRate[]>([]);
  const [models, setModels] = useState<Map<number, AiModel>>(new Map());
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
      const modelsData = await get<AiModel[]>(API_PATHS.aiModel.list);
      if (modelsData) {
        const modelMap = new Map<number, AiModel>();
        modelsData.forEach((m) => modelMap.set(m.id, m));
        setModels(modelMap);
      }
      const ratesData = await get<CreditRate[]>(
        API_PATHS.aiModelCreditRate.list,
      );
      if (ratesData) {
        setRates(ratesData);
        setTotal(ratesData.length);
      }
    } catch (error) {
      console.error("Failed to load data:", error);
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
      filtered = filtered.filter((r) => {
        const model = models.get(r.modelId);
        return (
          model?.modelCode.toLowerCase().includes(keyword) ||
          model?.modelName.toLowerCase().includes(keyword)
        );
      });
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (r) => r.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredRates(filtered);
    setTotal(filtered.length);
  }, [rates, searchValues, models]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:economy:credit-rate";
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
  const getModelName = (modelId: number) => {
    const model = models.get(modelId);
    return model
      ? isCn
        ? model.modelName
        : model.modelNameEn || model.modelName
      : "-";
  };
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "model",
      title: isCn ? "模型" : "Model",
      render: (item: CreditRate) => getModelName(item.modelId),
    },
    {
      key: "creditPerUnit",
      title: isCn ? "积分汇率" : "Credit Rate",
      render: (item: CreditRate) => (
        <span className="font-medium">
          {parseFloat(item.creditPerUnit).toFixed(2)}
        </span>
      ),
    },
    {
      key: "effectiveFrom",
      title: isCn ? "生效时间" : "Effective From",
      render: (item: CreditRate) =>
        new Date(item.effectiveFrom).toLocaleString(),
    },
    {
      key: "effectiveTo",
      title: isCn ? "失效时间" : "Effective To",
      render: (item: CreditRate) =>
        item.effectiveTo
          ? new Date(item.effectiveTo).toLocaleString()
          : isCn
            ? "长期有效"
            : "Active",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: CreditRate) => (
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
      render: (item: CreditRate) => (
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
      placeholder: isCn ? "搜索模型" : "Search model",
      placeholderEn: "Search model",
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
        {isCn ? "积分汇率" : "Credit Rate"}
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
