"use client";
import { useState, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
interface AiModel {
  id: number;
  vendorId: number;
  modelCode: string;
  modelName: string;
  modelNameEn?: string;
  modality: string;
  providerCode?: string;
  description?: string;
  descriptionEn?: string;
  sortOrder: number;
  status: number;
}
interface AiVendor {
  id: number;
  vendorCode: string;
  nameCn: string;
  nameEn: string;
}
export default function SystemModelPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [models, setModels] = useState<AiModel[]>([]);
  const [vendors, setVendors] = useState<Map<number, AiVendor>>(new Map());
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalityFilter, setModalityFilter] = useState("");
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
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
    const fetchVendors = async () => {
      try {
        const result = await get<AiVendor[]>(API_PATHS.aiVendor.list);
        if (result) {
          const vendorMap = new Map<number, AiVendor>();
          result.forEach((vendor) => {
            vendorMap.set(vendor.id, vendor);
          });
          setVendors(vendorMap);
        }
      } catch (error) {
        console.error("Failed to load vendors:", error);
      }
    };
    fetchVendors();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadUserPermissions();
  }, []);
  useEffect(() => {
    const fetchModels = async () => {
      try {
        setLoading(true);
        let result;
        if (modalityFilter) {
          result = await get<AiModel[]>(
            API_PATHS.aiModel.byModality(modalityFilter),
          );
        } else {
          result = await get<AiModel[]>(API_PATHS.aiModel.list);
        }
        if (result) {
          setModels(result);
          setTotal(result.length);
        }
      } catch (error) {
        console.error("Failed to load models:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchModels();
  }, [page, pageSize, modalityFilter]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:vendor:model";
    return userPermissions.has(`${basePerm}:${operation}`);
  };
  const getVendorName = (vendorId: number) => {
    const vendor = vendors.get(vendorId);
    if (!vendor) return "-";
    return isCn ? vendor.nameCn : vendor.nameEn;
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
      key: "modelCode",
      title: isCn ? "模型编码" : "Model Code",
      render: (item: AiModel) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {item.modelCode}
        </code>
      ),
    },
    {
      key: "modelName",
      title: isCn ? "模型名称" : "Model Name",
      render: (item: AiModel) => (
        <div>
          <div className="font-medium">
            {isCn ? item.modelName : item.modelNameEn || item.modelName}
          </div>
          {item.description && (
            <div className="text-xs text-muted-foreground mt-1">
              {isCn ? item.description : item.descriptionEn || item.description}
            </div>
          )}
        </div>
      ),
    },
    {
      key: "vendorId",
      title: isCn ? "供应商" : "Vendor",
      render: (item: AiModel) => getVendorName(item.vendorId),
    },
    {
      key: "modality",
      title: isCn ? "类型" : "Modality",
      render: (item: AiModel) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${getModalityBadge(item.modality)}`}
        >
          {item.modality}
        </span>
      ),
    },
    {
      key: "providerCode",
      title: isCn ? "提供商" : "Provider",
      render: (item: AiModel) => item.providerCode || "-",
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: AiModel) => (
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
  ];
  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-semibold text-foreground">
          {isCn ? "模型管理" : "Model Management"}
        </h1>
        <select
          value={modalityFilter}
          onChange={(e) => setModalityFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-muted/50 border border-border rounded-lg focus:outline-none focus:ring-1 focus:ring-foreground/20"
        >
          <option value="">{isCn ? "全部类型" : "All Types"}</option>
          <option value="chat">{isCn ? "对话" : "Chat"}</option>
          <option value="image">{isCn ? "图片" : "Image"}</option>
          <option value="video">{isCn ? "视频" : "Video"}</option>
          <option value="audio">{isCn ? "音频" : "Audio"}</option>
        </select>
      </div>
      <DataTable
        columns={columns}
        data={models}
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
