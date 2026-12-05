"use client";
import { useState, useEffect, useMemo } from "react";
import { useI18n } from "../providers/I18nProvider";
import { get, post, put, del } from "../api/client";
import { API_PATHS } from "../api/paths";
import DataTable from "../components/DataTable";
import PupopModalWindow, { FieldDef } from "../components/PupopModalWindow";
import { useConfirmDialog } from "../components/ConfirmDialog";
import { useToast } from "../components/Toast";
import { Edit, Trash2, Info } from "lucide-react";
interface ExchangeRate {
  id: number;
  currencyId: number;
  creditAmount: string;
  fiatAmount: string;
  status: number;
}
interface Currency {
  id: number;
  currencyCode: string;
  currencyName: string;
  currencyNameEn?: string;
  symbol?: string;
}
export default function SystemExchangeRatePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, warning, toastContainer } = useToast();
  const [rates, setRates] = useState<ExchangeRate[]>([]);
  const [filteredRates, setFilteredRates] = useState<ExchangeRate[]>([]);
  const [currencies, setCurrencies] = useState<Map<number, Currency>>(
    new Map(),
  );
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<ExchangeRate | null>(null);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    currency: "",
    status: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      const currenciesData = await get<Currency[]>(
        API_PATHS.systemCurrency.list,
      );
      if (currenciesData) {
        const currencyMap = new Map<number, Currency>();
        currenciesData.forEach((c) => currencyMap.set(c.id, c));
        setCurrencies(currencyMap);
      }
      const ratesData = await get<ExchangeRate[]>(
        API_PATHS.systemExchangeRate.list,
      );
      if (ratesData) {
        setRates(ratesData);
        setTotal(ratesData.length);
      }
    } catch (err) {
      console.error("Failed to load exchange rates:", err);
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
    let filtered = [...rates];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter((r) => {
        const currency = currencies.get(r.currencyId);
        return (
          currency?.currencyCode.toLowerCase().includes(keyword) ||
          currency?.currencyName.toLowerCase().includes(keyword) ||
          currency?.currencyNameEn?.toLowerCase().includes(keyword)
        );
      });
    }
    if (searchValues.currency) {
      filtered = filtered.filter(
        (r) => r.currencyId === Number(searchValues.currency),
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
  }, [rates, searchValues, currencies]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    return userPermissions.has(`system:economy:exchange-rate:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => setPage(1);
  const handleReset = () => {
    setSearchValues({ keyword: "", currency: "", status: "" });
    setPage(1);
  };
  const handleCreate = () => {
    const existingCurrencyIds = new Set(rates.map((r) => r.currencyId));
    const availableCurrencies = Array.from(currencies.values()).filter(
      (c) => !existingCurrencyIds.has(c.id),
    );
    if (availableCurrencies.length === 0) {
      warning(
        isCn ? "所有币种已配置" : "All Currencies Configured",
        isCn
          ? "所有法币都已有汇率配置，请直接编辑已有记录"
          : "All currencies already have rates, please edit existing records",
      );
      return;
    }
    setModalMode("create");
    setEditingItem(null);
    setModalOpen(true);
  };
  const handleEdit = (item: ExchangeRate) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除汇率" : "Delete Rate",
      titleEn: "Delete Rate",
      message: isCn
        ? "确定要删除该汇率吗？此操作将永久删除数据。"
        : "Are you sure you want to permanently delete this exchange rate?",
      messageEn: isCn
        ? "此操作不可恢复，将物理删除数据"
        : "This action cannot be undone, data will be permanently removed",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemExchangeRate.delete(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "汇率已永久删除" : "Rate has been permanently deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete rate:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除汇率" : "Failed to delete rate",
      );
    }
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      const currencyId = Number(values.currencyId);
      const fiatAmount = values.fiatAmount;
      const status = Number(values.status);
      const existingRate = rates.find((r) => r.currencyId === currencyId);
      if (existingRate) {
        warning(
          isCn ? "汇率已存在" : "Rate Already Exists",
          isCn
            ? `已存在该法币的汇率配置，将直接更新已有记录`
            : `Rate for this currency already exists, updating existing record`,
        );
        await put(API_PATHS.systemExchangeRate.update(existingRate.id), {
          id: existingRate.id,
          currencyId: currencyId,
          creditAmount: 1.0,
          fiatAmount: fiatAmount,
          status: status,
          isDeleted: 0,
        });
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "汇率已更新" : "Rate has been updated",
        );
      } else {
        await post(API_PATHS.systemExchangeRate.add, {
          currencyId: currencyId,
          creditAmount: 1.0,
          fiatAmount: fiatAmount,
          status: status,
          isDeleted: 0,
        });
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "汇率已创建" : "Rate has been created",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save rate:", err);
      const errorMsg = err instanceof Error ? err.message : String(err);
      if (
        errorMsg.includes("Duplicate") ||
        errorMsg.includes("already exists") ||
        errorMsg.includes("uk_currency_credit")
      ) {
        warning(
          isCn ? "汇率已存在" : "Rate Already Exists",
          isCn
            ? "该法币的汇率已存在，请直接编辑已有记录"
            : "Rate for this currency already exists, please edit the existing record",
        );
      } else {
        error(
          isCn ? "保存失败" : "Save Failed",
          isCn ? "无法保存汇率" : "Failed to save rate",
        );
      }
      return false;
    }
  };
  const getCurrencyName = (currencyId: number) => {
    const currency = currencies.get(currencyId);
    if (!currency) return "-";
    return isCn
      ? currency.currencyName
      : currency.currencyNameEn || currency.currencyName;
  };
  const getCurrencySymbol = (currencyId: number) => {
    const currency = currencies.get(currencyId);
    return currency?.symbol || currency?.currencyCode || "-";
  };
  const currencyOptions = Array.from(currencies.values()).map((c) => ({
    value: c.id,
    label: `${c.currencyCode} (${isCn ? c.currencyName : c.currencyNameEn || c.currencyName})`,
    labelEn: `${c.currencyCode} (${c.currencyNameEn || c.currencyName})`,
  }));
  const availableCurrencyOptions = useMemo(() => {
    if (modalMode === "edit" && editingItem) {
      return currencyOptions;
    }
    const existingCurrencyIds = new Set(rates.map((r) => r.currencyId));
    return currencyOptions.filter((o) => !existingCurrencyIds.has(o.value));
  }, [modalMode, editingItem, rates, currencies, isCn]);
  const formFields: FieldDef[] = [
    {
      key: "currencyId",
      label: isCn ? "法币" : "Currency",
      labelEn: "Currency",
      type: "select",
      required: true,
      options: availableCurrencyOptions,
    },
    {
      key: "fiatAmount",
      label: isCn ? "法币数值" : "Fiat Amount",
      labelEn: "Fiat Amount",
      type: "number",
      required: true,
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
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "currency",
      title: isCn ? "法币" : "Currency",
      render: (item: ExchangeRate) => (
        <div className="flex items-center gap-2">
          <span className="text-lg">{getCurrencySymbol(item.currencyId)}</span>
          <span>{getCurrencyName(item.currencyId)}</span>
        </div>
      ),
    },
    {
      key: "creditAmount",
      title: isCn ? "积分数值" : "Credit Amount",
      render: (item: ExchangeRate) => (
        <span className="font-medium">
          {parseFloat(item.creditAmount).toFixed(2)}
        </span>
      ),
    },
    {
      key: "fiatAmount",
      title: isCn ? "法币数值" : "Fiat Amount",
      render: (item: ExchangeRate) => (
        <span className="font-medium">
          {getCurrencySymbol(item.currencyId)}{" "}
          {parseFloat(item.fiatAmount).toFixed(6)}
        </span>
      ),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: ExchangeRate) => (
        <span
          className={`px-2 py-1 rounded-full text-xs ${item.status === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}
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
      placeholder: isCn ? "搜索法币代码、名称" : "Search currency code, name",
      placeholderEn: "Search currency code, name",
      type: "text" as const,
      width: "w-40",
    },
    {
      key: "currency",
      placeholder: isCn ? "法币" : "Currency",
      placeholderEn: "Currency",
      type: "select" as const,
      options: currencyOptions.map((c) => ({
        value: String(c.value),
        label: c.label,
        labelEn: c.labelEn,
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
        onCreate={handleCreate}
        hasPermission={hasPermission}
        createLabel={isCn ? "新增汇率" : "Add Rate"}
        createLabelEn="Add Rate"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? isCn
              ? "新增汇率"
              : "Add Rate"
            : isCn
              ? "编辑汇率"
              : "Edit Rate"
        }
        titleEn={modalMode === "create" ? "Add Rate" : "Edit Rate"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
        headerContent={
          <div className="space-y-4 mb-4">
            {/* Tip message */}
            <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/10 border border-blue-500/20">
              <Info className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
              <div className="text-xs text-blue-600 dark:text-blue-400">
                <p className="font-medium mb-0.5">{isCn ? "提示" : "Note"}</p>
                <p>
                  {isCn
                    ? "这里编辑的是 1 积分对应的法币汇率。"
                    : "You are editing the fiat exchange rate for 1 credit."}
                </p>
              </div>
            </div>

            {/* 1 Credit big title */}
            <div className="flex items-center justify-center gap-2 py-8 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-blue-500/10 rounded-xl border border-blue-500/20">
              <span className="text-6xl font-bold text-foreground">1</span>
              <span className="text-xl text-muted-foreground font-medium">
                {isCn ? "积分" : "Credit"}
              </span>
            </div>
          </div>
        }
      />
      {confirmDialog}
      {toastContainer}
    </div>
  );
}
