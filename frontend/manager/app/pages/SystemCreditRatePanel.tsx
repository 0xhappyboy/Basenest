"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import { Plus, Edit } from "lucide-react";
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
  const [models, setModels] = useState<Map<number, AiModel>>(new Map());
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Fetch models
        const modelsData = await get<AiModel[]>(API_PATHS.aiModel.list);
        if (modelsData) {
          const modelMap = new Map<number, AiModel>();
          modelsData.forEach((m) => modelMap.set(m.id, m));
          setModels(modelMap);
        }
        // Fetch credit rates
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
    fetchData();
  }, [page, pageSize]);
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
          <button
            className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors"
            title={isCn ? "编辑" : "Edit"}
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
          {isCn ? "积分汇率" : "Credit Rate"}
        </h1>
        <button className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg text-sm font-medium hover:bg-foreground/90 transition-colors">
          <Plus className="w-4 h-4" />
          {isCn ? "新增汇率" : "Add Rate"}
        </button>
      </div>
      <DataTable
        columns={columns}
        data={rates}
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
