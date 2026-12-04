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
interface MemberTypeDict {
  id: number;
  code: string;
  name: string;
  nameEn: string;
  durationDays: number;
  price: string;
  currency: string;
  sortOrder: number;
  status: number;
  createTime: string;
}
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
const IMPORT_COLUMNS = [
  { key: "code", label: "code", example: "monthly" },
  { key: "name", label: "name", example: "月卡" },
  { key: "nameEn", label: "nameEn", example: "Monthly" },
  { key: "durationDays", label: "durationDays", example: "30" },
  { key: "price", label: "price", example: "9.99" },
  { key: "currency", label: "currency", example: "USD" },
  { key: "sortOrder", label: "sortOrder", example: "1" },
  { key: "status", label: "status", example: "1" },
];
export default function SystemDictMemberTypePanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [types, setTypes] = useState<MemberTypeDict[]>([]);
  const [filteredTypes, setFilteredTypes] = useState<MemberTypeDict[]>([]);
  const [currencies, setCurrencies] = useState<ExchangeRate[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<MemberTypeDict | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [selectedRowKeys, setSelectedRowKeys] = useState<(number | string)[]>(
    [],
  );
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
      const result = await get<MemberTypeDict[]>(
        API_PATHS.systemDictMemberType.list,
      );
      if (result) {
        setTypes(result);
        setTotal(result.length);
      }
    } catch (err) {
      console.error("Failed to load member types:", err);
      error(
        isCn ? "加载失败" : "Load Failed",
        isCn ? "无法加载会员类型列表" : "Failed to load member type list",
      );
    } finally {
      setLoading(false);
    }
  };
  const loadCurrencies = async () => {
    try {
      const result = await get<ExchangeRate[]>(API_PATHS.aiCurrencyRate.list);
      if (result) {
        const uniqueCurrencies = result.reduce(
          (acc: ExchangeRate[], curr: ExchangeRate) => {
            if (!acc.find((c) => c.currencyCode === curr.currencyCode)) {
              acc.push(curr);
            }
            return acc;
          },
          [],
        );
        setCurrencies(uniqueCurrencies);
      }
    } catch (err) {
      console.error("Failed to load currencies:", err);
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
    loadCurrencies();
    loadUserPermissions();
  }, [page, pageSize]);
  // Filter types based on search criteria
  useEffect(() => {
    let filtered = [...types];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.code.toLowerCase().includes(keyword) ||
          t.name.toLowerCase().includes(keyword) ||
          t.nameEn.toLowerCase().includes(keyword),
      );
    }
    if (searchValues.status) {
      filtered = filtered.filter(
        (t) => t.status === Number(searchValues.status),
      );
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredTypes(filtered);
    setTotal(filtered.length);
  }, [types, searchValues]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    const basePerm = "system:dict:member-type";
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
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除会员类型" : "Delete Member Type",
      titleEn: "Delete Member Type",
      message: isCn
        ? "确定要删除该会员类型吗？"
        : "Are you sure you want to delete this member type?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemDictMemberType.byId(id));
      success(
        isCn ? "删除成功" : "Deleted",
        isCn ? "会员类型已删除" : "Member type has been deleted",
      );
      loadData();
    } catch (err) {
      console.error("Failed to delete member type:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除会员类型" : "Failed to delete member type",
      );
    }
  };
  const handleBatchDelete = async () => {
    if (selectedRowKeys.length === 0) return;
    const confirmed = await confirm({
      title: isCn ? "批量删除" : "Batch Delete",
      titleEn: "Batch Delete",
      message: isCn
        ? `确定要删除选中的 ${selectedRowKeys.length} 个会员类型吗？`
        : `Are you sure you want to delete ${selectedRowKeys.length} selected member types?`,
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      for (const id of selectedRowKeys) {
        await del(API_PATHS.systemDictMemberType.byId(Number(id)));
      }
      success(
        isCn ? "删除成功" : "Deleted",
        isCn
          ? `已删除 ${selectedRowKeys.length} 个会员类型`
          : `Deleted ${selectedRowKeys.length} member types`,
      );
      setSelectedRowKeys([]);
      loadData();
    } catch (err) {
      console.error("Failed to batch delete member types:", err);
      error(
        isCn ? "删除失败" : "Delete Failed",
        isCn ? "无法删除会员类型" : "Failed to delete member types",
      );
    }
  };
  const handleExport = (
    selectedOnly: boolean,
    selectedKeys: (number | string)[],
  ) => {
    const header =
      "id,code,name,nameEn,durationDays,price,currency,sortOrder,status,createTime";
    let dataToExport: MemberTypeDict[];
    if (selectedOnly && selectedKeys.length > 0) {
      dataToExport = filteredTypes.filter((t) => selectedKeys.includes(t.id));
    } else {
      dataToExport = filteredTypes;
    }
    const rows = dataToExport.map((t) =>
      [
        t.id,
        t.code,
        t.name,
        t.nameEn,
        t.durationDays,
        t.price,
        t.currency,
        t.sortOrder,
        t.status,
        t.createTime || "",
      ].join(","),
    );
    const csv = "\uFEFF" + header + "\n" + rows.join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "member_type_dict.csv";
    a.click();
    URL.revokeObjectURL(url);
    const exportMessage =
      selectedOnly && selectedKeys.length > 0
        ? isCn
          ? `已导出选中的 ${dataToExport.length} 条会员类型数据`
          : `Exported ${dataToExport.length} selected member types`
        : isCn
          ? `已导出 ${dataToExport.length} 条会员类型数据`
          : `Exported ${dataToExport.length} member types`;
    success(isCn ? "导出成功" : "Exported", exportMessage);
  };
  const handleImport = async (
    rows: Record<string, string>[],
  ): Promise<boolean> => {
    try {
      let imported = 0;
      for (const row of rows) {
        if (!row.code || !row.name || !row.nameEn) continue;
        await post(API_PATHS.systemDictMemberType.list, {
          code: row.code,
          name: row.name,
          nameEn: row.nameEn,
          durationDays: row.durationDays ? Number(row.durationDays) : 0,
          price: row.price || "0",
          currency: row.currency || "USD",
          sortOrder: row.sortOrder ? Number(row.sortOrder) : 0,
          status: row.status ? Number(row.status) : 1,
          isDeleted: 0,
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
      console.error("Failed to import member types:", err);
      error(
        isCn ? "导入失败" : "Import Failed",
        isCn ? "无法导入会员类型数据" : "Failed to import member type data",
      );
      return false;
    }
  };
  const currencyOptions = currencies.map((c) => ({
    value: c.currencyCode,
    label: isCn
      ? `${c.currencyCode} (${c.currencyName})`
      : `${c.currencyCode} (${c.currencyNameEn || c.currencyName})`,
    labelEn: `${c.currencyCode} (${c.currencyNameEn || c.currencyName})`,
  }));
  const formFields: FieldDef[] = [
    {
      key: "code",
      label: isCn ? "类型编码" : "Type Code",
      labelEn: "Type Code",
      required: true,
      disabled: modalMode === "edit",
    },
    {
      key: "name",
      label: isCn ? "中文名称" : "Name (CN)",
      labelEn: "Name (CN)",
      required: true,
    },
    {
      key: "nameEn",
      label: isCn ? "英文名称" : "Name (EN)",
      labelEn: "Name (EN)",
      required: true,
    },
    {
      key: "durationDays",
      label: isCn ? "时长(天)" : "Duration (Days)",
      labelEn: "Duration (Days)",
      type: "number",
      required: true,
    },
    {
      key: "price",
      label: isCn ? "价格" : "Price",
      labelEn: "Price",
      type: "number",
      required: true,
    },
    {
      key: "currency",
      label: isCn ? "货币" : "Currency",
      labelEn: "Currency",
      type: "select",
      required: true,
      options: currencyOptions,
    },
    {
      key: "sortOrder",
      label: isCn ? "排序" : "Sort Order",
      labelEn: "Sort Order",
      type: "number",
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
  const handleCreate = () => {
    setModalMode("create");
    setEditingItem(null);
    setModalOpen(true);
  };
  const handleEdit = (item: MemberTypeDict) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleSubmit = async (
    values: Record<string, unknown>,
  ): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        await post(API_PATHS.systemDictMemberType.list, {
          code: values.code,
          name: values.name,
          nameEn: values.nameEn,
          durationDays: Number(values.durationDays),
          price: values.price,
          currency: values.currency,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "创建成功" : "Created",
          isCn ? "会员类型已创建" : "Member type has been created",
        );
      } else if (editingItem) {
        await put(API_PATHS.systemDictMemberType.byId(editingItem.id), {
          id: editingItem.id,
          code: editingItem.code,
          name: values.name,
          nameEn: values.nameEn,
          durationDays: Number(values.durationDays),
          price: values.price,
          currency: values.currency,
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(
          isCn ? "更新成功" : "Updated",
          isCn ? "会员类型已更新" : "Member type has been updated",
        );
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save member type:", err);
      error(
        isCn ? "保存失败" : "Save Failed",
        isCn ? "无法保存会员类型" : "Failed to save member type",
      );
      return false;
    }
  };
  const getCurrencySymbol = (currencyCode: string) => {
    const currency = currencies.find((c) => c.currencyCode === currencyCode);
    return currency?.symbol || currencyCode;
  };
  const columns = [
    { key: "id", title: "ID", sortable: true },
    {
      key: "code",
      title: isCn ? "类型编码" : "Type Code",
      sortable: true,
      render: (item: MemberTypeDict) => (
        <code className="px-2 py-1 bg-muted rounded text-xs">{item.code}</code>
      ),
    },
    {
      key: "name",
      title: isCn ? "中文名称" : "Name (CN)",
      sortable: true,
      render: (item: MemberTypeDict) => (
        <span className="font-medium">{item.name}</span>
      ),
    },
    {
      key: "nameEn",
      title: isCn ? "英文名称" : "Name (EN)",
      sortable: true,
      render: (item: MemberTypeDict) => item.nameEn,
    },
    {
      key: "durationDays",
      title: isCn ? "时长(天)" : "Duration (Days)",
      sortable: true,
      render: (item: MemberTypeDict) => (
        <span className="font-medium">{item.durationDays}</span>
      ),
    },
    {
      key: "price",
      title: isCn ? "价格" : "Price",
      sortable: true,
      render: (item: MemberTypeDict) => (
        <span className="font-medium">
          {getCurrencySymbol(item.currency)} {parseFloat(item.price).toFixed(2)}
        </span>
      ),
    },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order", sortable: true },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: MemberTypeDict) => (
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
      render: (item: MemberTypeDict) => (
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
      placeholder: isCn ? "搜索编码、名称" : "Search code, name",
      placeholderEn: "Search code, name",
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
        {isCn ? "会员类型字典" : "Member Type Dictionary"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredTypes}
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
        createLabel={isCn ? "新增类型" : "Add Type"}
        createLabelEn="Add Type"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          modalMode === "create"
            ? isCn
              ? "新增会员类型"
              : "Add Member Type"
            : isCn
              ? "编辑会员类型"
              : "Edit Member Type"
        }
        titleEn={
          modalMode === "create" ? "Add Member Type" : "Edit Member Type"
        }
        fields={formFields}
        initialValues={editingItem || undefined}
        onSubmit={handleSubmit}
        submitText={isCn ? "保存" : "Save"}
        submitTextEn="Save"
      />
      <PupopModalWindow
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title={isCn ? "导入会员类型" : "Import Member Types"}
        titleEn="Import Member Types"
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
