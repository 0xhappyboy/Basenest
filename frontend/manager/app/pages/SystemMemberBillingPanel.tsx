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
interface MemberBilling {
  id: number;
  memberTypeId: number;
  memberTypeCode: string;
  currencyCode: string;
  price: string;
  creditAmount: number;
  sortOrder: number;
  status: number;
  createTime: string;
}
interface MemberType {
  id: number;
  code: string;
  name: string;
  nameEn: string;
  durationDays: number;
  price: string;
  currency: string;
  sortOrder: number;
  status: number;
}
interface Currency {
  id: number;
  currencyCode: string;
  currencyName: string;
  currencyNameEn?: string;
  symbol?: string;
}
export default function SystemMemberBillingPanel() {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const { confirm, dialog: confirmDialog } = useConfirmDialog();
  const { success, error, toastContainer } = useToast();
  const [billings, setBillings] = useState<MemberBilling[]>([]);
  const [filteredBillings, setFilteredBillings] = useState<MemberBilling[]>([]);
  const [memberTypes, setMemberTypes] = useState<Map<number, MemberType>>(new Map());
  const [currencies, setCurrencies] = useState<Map<string, Currency>>(new Map());
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(50);
  const [total, setTotal] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<MemberBilling | null>(null);
  const [userPermissions, setUserPermissions] = useState<Set<string>>(new Set());
  const [searchValues, setSearchValues] = useState<Record<string, string>>({
    keyword: "",
    memberType: "",
    status: "",
  });
  const loadData = async () => {
    try {
      setLoading(true);
      // Load member types
      const memberTypesData = await get<MemberType[]>(API_PATHS.systemDictMemberType.list);
      if (memberTypesData) {
        const memberTypeMap = new Map<number, MemberType>();
        memberTypesData.forEach((t) => memberTypeMap.set(t.id, t));
        setMemberTypes(memberTypeMap);
      }
      // Load currencies
      const currenciesData = await get<Currency[]>(API_PATHS.systemCurrency.list);
      if (currenciesData) {
        const currencyMap = new Map<string, Currency>();
        currenciesData.forEach((c) => currencyMap.set(c.currencyCode, c));
        setCurrencies(currencyMap);
      }
      // Load member billings
      const billingsData = await get<MemberBilling[]>(API_PATHS.systemMemberBilling.list);
      if (billingsData) {
        setBillings(billingsData);
        setTotal(billingsData.length);
      }
    } catch (err) {
      console.error("Failed to load data:", err);
    } finally {
      setLoading(false);
    }
  };
  const loadUserPermissions = async () => {
    try {
      const token = localStorage.getItem("auth_token");
      if (!token) return;
      const verifyResult = await get<{ code: number; userId?: number }>(API_PATHS.auth.verify);
      if (!verifyResult || verifyResult.code !== 200 || !verifyResult.userId) return;
      const userId = verifyResult.userId;
      const userResult = await get<{ isSuper?: number }>(API_PATHS.systemUser.byId(userId));
      if (!userResult) return;
      if (userResult.isSuper === 1) {
        setUserPermissions(new Set(["*"]));
        return;
      }
      const rolesResult = await get<{ id: number }[]>(API_PATHS.systemUser.roleDetails(userId));
      if (!rolesResult) return;
      const allPerms = new Set<string>();
      for (const role of rolesResult) {
        const rolePerms = await get<string[]>(API_PATHS.systemRole.permissions(role.id));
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
    let filtered = [...billings];
    if (searchValues.keyword) {
      const keyword = searchValues.keyword.toLowerCase();
      filtered = filtered.filter((b) => {
        const memberType = memberTypes.get(b.memberTypeId);
        return (
          b.memberTypeCode.toLowerCase().includes(keyword) ||
          memberType?.name.toLowerCase().includes(keyword) ||
          memberType?.nameEn.toLowerCase().includes(keyword) ||
          b.currencyCode.toLowerCase().includes(keyword)
        );
      });
    }
    if (searchValues.memberType) {
      filtered = filtered.filter((b) => b.memberTypeCode === searchValues.memberType);
    }
    if (searchValues.status) {
      filtered = filtered.filter((b) => b.status === Number(searchValues.status));
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFilteredBillings(filtered);
    setTotal(filtered.length);
  }, [billings, searchValues, memberTypes]);
  const hasPermission = (operation: string) => {
    if (userPermissions.has("*")) return true;
    return userPermissions.has(`system:economy:member-billing:${operation}`);
  };
  const handleSearchChange = (key: string, value: string) => {
    setSearchValues((prev) => ({ ...prev, [key]: value }));
  };
  const handleSearch = () => setPage(1);
  const handleReset = () => {
    setSearchValues({ keyword: "", memberType: "", status: "" });
    setPage(1);
  };
  const handleCreate = () => {
    setModalMode("create");
    setEditingItem(null);
    setModalOpen(true);
  };
  const handleEdit = (item: MemberBilling) => {
    setModalMode("edit");
    setEditingItem(item);
    setModalOpen(true);
  };
  const handleDelete = async (id: number) => {
    const confirmed = await confirm({
      title: isCn ? "删除计费" : "Delete Billing",
      titleEn: "Delete Billing",
      message: isCn ? "确定要删除该会员计费吗？" : "Are you sure you want to delete this member billing?",
      messageEn: isCn ? "删除后无法恢复" : "This action cannot be undone",
      type: "danger",
      confirmText: isCn ? "删除" : "Delete",
      cancelText: isCn ? "取消" : "Cancel",
    });
    if (!confirmed) return;
    try {
      await del(API_PATHS.systemMemberBilling.delete(id));
      success(isCn ? "删除成功" : "Deleted", isCn ? "计费已删除" : "Billing has been deleted");
      loadData();
    } catch (err) {
      console.error("Failed to delete billing:", err);
      error(isCn ? "删除失败" : "Delete Failed", isCn ? "无法删除计费" : "Failed to delete billing");
    }
  };
  const handleSubmit = async (values: Record<string, unknown>): Promise<boolean> => {
    try {
      if (modalMode === "create") {
        await post(API_PATHS.systemMemberBilling.add, {
          memberTypeId: Number(values.memberTypeId),
          memberTypeCode: values.memberTypeCode,
          currencyCode: values.currencyCode,
          price: values.price,
          creditAmount: Number(values.creditAmount),
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(isCn ? "创建成功" : "Created", isCn ? "计费已创建" : "Billing has been created");
      } else if (editingItem) {
        await put(API_PATHS.systemMemberBilling.update(editingItem.id), {
          id: editingItem.id,
          memberTypeId: Number(values.memberTypeId),
          memberTypeCode: values.memberTypeCode,
          currencyCode: values.currencyCode,
          price: values.price,
          creditAmount: Number(values.creditAmount),
          sortOrder: Number(values.sortOrder) || 0,
          status: Number(values.status),
          isDeleted: 0,
        });
        success(isCn ? "更新成功" : "Updated", isCn ? "计费已更新" : "Billing has been updated");
      }
      loadData();
      return true;
    } catch (err) {
      console.error("Failed to save billing:", err);
      error(isCn ? "保存失败" : "Save Failed", isCn ? "无法保存计费" : "Failed to save billing");
      return false;
    }
  };
  const getMemberTypeName = (memberTypeId: number) => {
    const memberType = memberTypes.get(memberTypeId);
    if (!memberType) return "-";
    return isCn ? memberType.name : memberType.nameEn || memberType.name;
  };
  const getCurrencySymbol = (currencyCode: string) => {
    const currency = currencies.get(currencyCode);
    return currency?.symbol || currencyCode;
  };
  const memberTypeOptions = Array.from(memberTypes.values()).map((t) => ({
    value: t.id,
    label: isCn ? t.name : t.nameEn || t.name,
    labelEn: t.nameEn || t.name,
  }));
  const currencyOptions = Array.from(currencies.values()).map((c) => ({
    value: c.currencyCode,
    label: `${c.currencyCode} (${isCn ? c.currencyName : c.currencyNameEn || c.currencyName})`,
    labelEn: `${c.currencyCode} (${c.currencyNameEn || c.currencyName})`,
  }));
  const formFields: FieldDef[] = [
    {
      key: "memberTypeId",
      label: isCn ? "会员类型" : "Member Type",
      labelEn: "Member Type",
      type: "select",
      required: true,
      options: memberTypeOptions,
    },
    {
      key: "memberTypeCode",
      label: isCn ? "会员类型编码" : "Member Type Code",
      labelEn: "Member Type Code",
      required: true,
      disabled: true,
    },
    {
      key: "currencyCode",
      label: isCn ? "法币" : "Currency",
      labelEn: "Currency",
      type: "select",
      required: true,
      options: currencyOptions,
    },
    {
      key: "price",
      label: isCn ? "价格" : "Price",
      labelEn: "Price",
      type: "number",
      required: true,
    },
    {
      key: "creditAmount",
      label: isCn ? "积分数值" : "Credit Amount",
      labelEn: "Credit Amount",
      type: "number",
      required: true,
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
  const columns = [
    { key: "id", title: "ID" },
    {
      key: "memberType",
      title: isCn ? "会员类型" : "Member Type",
      render: (item: MemberBilling) => (
        <div>
          <div className="font-medium">{getMemberTypeName(item.memberTypeId)}</div>
          <div className="text-xs text-muted-foreground">{item.memberTypeCode}</div>
        </div>
      ),
    },
    {
      key: "currency",
      title: isCn ? "法币" : "Currency",
      render: (item: MemberBilling) => (
        <span className="px-2 py-1 bg-muted rounded text-xs">{item.currencyCode}</span>
      ),
    },
    {
      key: "price",
      title: isCn ? "价格" : "Price",
      render: (item: MemberBilling) => (
        <span className="font-medium">
          {getCurrencySymbol(item.currencyCode)} {parseFloat(item.price).toFixed(2)}
        </span>
      ),
    },
    {
      key: "creditAmount",
      title: isCn ? "积分数值" : "Credit Amount",
      render: (item: MemberBilling) => (
        <span className="font-medium">{item.creditAmount}</span>
      ),
    },
    { key: "sortOrder", title: isCn ? "排序" : "Sort Order" },
    {
      key: "status",
      title: isCn ? "状态" : "Status",
      render: (item: MemberBilling) => (
        <span className={`px-2 py-1 rounded-full text-xs ${item.status === 1 ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"}`}>
          {item.status === 1 ? (isCn ? "启用" : "Active") : (isCn ? "禁用" : "Disabled")}
        </span>
      ),
    },
    {
      key: "actions",
      title: isCn ? "操作" : "Actions",
      render: (item: MemberBilling) => (
        <div className="flex items-center gap-2">
          {hasPermission("update") && (
            <button onClick={() => handleEdit(item)} className="p-1.5 rounded-md border border-border hover:bg-muted transition-colors" title={isCn ? "编辑" : "Edit"}>
              <Edit className="w-3.5 h-3.5" />
            </button>
          )}
          {hasPermission("delete") && (
            <button onClick={() => handleDelete(item.id)} className="p-1.5 rounded-md border border-border hover:bg-muted hover:text-red-500 transition-colors" title={isCn ? "删除" : "Delete"}>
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
      placeholder: isCn ? "搜索会员类型、法币" : "Search member type, currency",
      placeholderEn: "Search member type, currency",
      type: "text" as const,
      width: "w-40",
    },
    {
      key: "memberType",
      placeholder: isCn ? "会员类型" : "Member Type",
      placeholderEn: "Member Type",
      type: "select" as const,
      options: Array.from(memberTypes.values()).map((t) => ({
        value: t.code,
        label: isCn ? t.name : t.nameEn || t.name,
        labelEn: t.nameEn || t.name,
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
        {isCn ? "会员计费管理" : "Member Billing Management"}
      </h1>
      <DataTable
        columns={columns}
        data={filteredBillings}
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
        createLabel={isCn ? "新增计费" : "Add Billing"}
        createLabelEn="Add Billing"
      />
      <PupopModalWindow
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={modalMode === "create" ? (isCn ? "新增计费" : "Add Billing") : (isCn ? "编辑计费" : "Edit Billing")}
        titleEn={modalMode === "create" ? "Add Billing" : "Edit Billing"}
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