"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
interface CostRecord {
  id: number;
  recordNo: string;
  userId: number;
  tenantId: number;
  vendorId: number;
  modelId: number;
  modality: string;
  status: number;
  createTime: string;
}
interface AiModel {
  id: number;
  modelName: string;
  modelNameEn?: string;
}
interface AiVendor {
  id: number;
  nameCn: string;
  nameEn: string;
}
export default function ServiceCostRecordPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [records, setRecords] = useState<CostRecord[]>([]);
  const [models, setModels] = useState<Map<number, AiModel>>(new Map());
  const [vendors, setVendors] = useState<Map<number, AiVendor>>(new Map());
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
        // Fetch vendors
        const vendorsData = await get<AiVendor[]>(API_PATHS.aiVendor.list);
        if (vendorsData) {
          const vendorMap = new Map<number, AiVendor>();
          vendorsData.forEach((v) => vendorMap.set(v.id, v));
          setVendors(vendorMap);
        }
        // Fetch cost records
        const recordsData = await get<CostRecord[]>(
          API_PATHS.userCostRecord.list,
        );
        if (recordsData) {
          setRecords(recordsData);
          setTotal(recordsData.length);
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
  const getVendorName = (vendorId: number) => {
    const vendor = vendors.get(vendorId);
    return vendor ? (isCn ? vendor.nameCn : vendor.nameEn) : "-";
  };
  const getModalityBadge = (modality: string) => {
    const colors: Record<string, string> = {
      chat: "bg-blue-500/10 text-blue-500",
      image: "bg-green-500/10 text-green-500",
      video: "bg-purple-500/10 text-purple-500",
      audio: "bg-orange-500/10 text-orange-500",
    };
    return colors[modality] || "bg-gray-500/10 text-gray-500";
  };
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "recordNo",
      title: isCn ? "记录编号" : "Record No",
      render: (item: CostRecord) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {item.recordNo}
        </code>
      ),
    },
    { key: "userId", title: isCn ? "用户ID" : "User ID" },
    { key: "tenantId", title: isCn ? "租户ID" : "Tenant ID" },
    {
      key: "vendor",
      title: isCn ? "供应商" : "Vendor",
      render: (item: CostRecord) => getVendorName(item.vendorId),
    },
    {
      key: "model",
      title: isCn ? "模型" : "Model",
      render: (item: CostRecord) => getModelName(item.modelId),
    },
    {
      key: "modality",
      title: isCn ? "类型" : "Modality",
      render: (item: CostRecord) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getModalityBadge(item.modality)}`}
        >
          {item.modality}
        </span>
      ),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: CostRecord) => (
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
              ? "异常"
              : "Abnormal"}
        </span>
      ),
    },
    {
      key: "createTime",
      title: isCn ? "时间" : "Time",
      render: (item: CostRecord) => new Date(item.createTime).toLocaleString(),
    },
  ];
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">
          {isCn ? "消费记录" : "Cost Records"}
        </h1>
      </div>
      <DataTable
        columns={columns}
        data={records}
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
