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
interface Currency {
  id: number;
  currencyCode: string;
  currencyName: string;
  currencyNameEn?: string;
  symbol?: string;
  status: number;
}
export default function SystemCurrencyPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [currencies, setCurrencies] = useState<Currency[]>([]);
  const [filteredCurrencies, setFilteredCurrencies] = useState<Currency[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<Currency | null>(null);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(
    new Set(),
  );
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    status: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      const result = await get<Currency[]>(API_PATHS.systemCurrency.list);
      if (result) {
        setCurrencies(result);
        setTotal(result.length);
      }
    } catch (err) {
      console.error("Failed to load currencies:", err);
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
    let filtered = [...currencies];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (c) =>
          c.currencyCode.toLowerCase().includes(keyword) ||
          c.currencyName.toLowerCase().includes(keyword) ||
          c.currencyNameEn?.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (c) => c.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredCurrencies(filtered);
    setTotal(filtered.length);
  }, [currencies, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    return userPermissions.has(`system:economy:currency:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => setPage(1);
  const handleReset = () => {
    setSearchValues({ keyword: "", status: "" });
    setPage(1);
  };
  const handleCreate = () => {
    setModalMode("create");
    setEditingItem(null);
    setModalOpen(true);
  };
  const handleEdit = (item: Currency) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除法币" : "Delete Currency",
      titleEn: "Delete Currency",
      message: isCn
        ? "确定要删除该法币吗？"
        : "Are you sure you want to delete this currency?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemCurrency.delete(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "法币已删除" : "Currency has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete currency:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除法币" : "Failed to delete currency",
      );
    }
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        await post(API_PATHS.systemCurrency.add, {
          currencyCode: values.currencyCode,
          currencyName: values.currencyName,
          currencyNameEn: values.currencyNameEn,
          symbol: values.symbol,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "法币已创建" : "Currency has been created",
        );
      } else if (editingItem) {
        await put(API_PATHS.systemCurrency.update(editingItem.id), {
          id: editingItem.id,
          currencyCode: editingItem.currencyCode,
          currencyName: values.currencyName,
          currencyNameEn: values.currencyNameEn,
          symbol: values.symbol,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "法币已更新" : "Currency has been updated",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save currency:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存法币" : "Failed to save currency",
      );
      return false;
    }
  };
  const formFields: FieldDef[] = [
    {
      key: "currencyCode",
      label: isCn ? "法币代码" : "Currency Code",
      labelEn: "Currency Code",
      required: true,
      disabled: modalMode === "edit",
    },
    {
      key: "currencyName",
      label: isCn ? "中文名称" : "Name (CN)",
      labelEn: "Name (CN)",
      required: true,
    },
    {
      key: "currencyNameEn",
      label: isCn ? "英文名称" : "Name (EN)",
      labelEn: "Name (EN)",
    },
    {
      key: "symbol",
      label: isCn ? "符号" : "Symbol",
      labelEn: "Symbol",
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
      key: "currencyCode",
      title: isCn ? "法币代码" : "Currency Code",
      render: (item: Currency) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">
          {item.currencyCode}
        </code>
      ),
    },
    {
      key: "currencyName",
      title: isCn ? "法币名称" : "Currency Name",
      render: (item: Currency) => (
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
      key: "symbol",
      title: isCn ? "符号" : "Symbol",
      render: (item: Currency) => (
        <span className="text-lg">{item.symbol}</span>
      ),
    },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: Currency) => (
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
      render: (item: Currency) => (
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
        {isCn ? "法币管理" : "Fiat Currency Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredCurrencies}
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
        createLabel={isCn ? "新增法币" : "Add Currency"}
        createLabelEn="Add Currency"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? isCn
              ? "新增法币"
              : "Add Currency"
            : isCn
              ? "编辑法币"
              : "Edit Currency"
        }
        titleEn={modalMode === "create" ? "Add Currency" : "Edit Currency"}
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      {confirmDialog}
      {toastContainer}
    </div>
  );
}
