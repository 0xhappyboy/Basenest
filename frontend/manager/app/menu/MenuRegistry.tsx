import { ComponentType } from "react";
import WelcomePanel from "../pages/WelcomePanel";
import SystemUserPanel from "../pages/SystemUserPanel";
import SystemRolePanel from "../pages/SystemRolePanel";
import SystemMenuPanel from "../pages/SystemMenuPanel";
import SystemPermissionPanel from "../pages/SystemPermissionPanel";
import SystemDeptPanel from "../pages/SystemDeptPanel";
import SystemJobTitlePanel from "../pages/SystemJobTitlePanel";
import SystemVendorPanel from "../pages/SystemVendorPanel";
import SystemModelPanel from "../pages/SystemModelPanel";
import SystemBillingPanel from "../pages/SystemBillingPanel";
import SystemMemberBillingPanel from "../pages/SystemMemberBillingPanel";
import SystemCurrencyPanel from "../pages/SystemCurrencyPanel";
import SystemExchangeRatePanel from "../pages/SystemExchangeRatePanel";
import SystemModelBillingPanel from "../pages/SystemModelBillingPanel";
import ServiceUserPanel from "../pages/ServiceUserPanel";
import ServiceAppPanel from "../pages/ServiceAppPanel";
import ServiceUsagePanel from "../pages/ServiceUsagePanel";
import ServiceIntegralPanel from "../pages/ServiceIntegralPanel";
import ServiceMemberPanel from "../pages/ServiceMemberPanel";
import SystemOperationLogPanel from "../pages/SystemOperationLogPanel";
import ServiceIntegralRechargeRecordPanel from "../pages/ServiceIntegralRechargeRecordPanel";
import ServiceMemberRechargeRecordPanel from "../pages/ServiceMemberRechargeRecordPanel";
import ServiceModelCallRecordPanel from "../pages/ServiceModelCallRecordPanel";
import SystemDictMemberTypePanel from "../pages/SystemDictMemberTypePanel";
import SystemDictModelBillingUnitPanel from "../pages/SystemDictModelBillingUnitPanel";
import SystemDictModelTypePanel from "../pages/SystemDictModelTypePanel";
import SystemDashboardMonitorPanel from "../pages/SystemDashboardMonitorPanel";
import SystemDashboardReportPanel from "../pages/SystemDashboardReportPanel";
import SystemDashboardRevenuePanel from "../pages/SystemDashboardRevenuePanel";
import SystemDashboardCostPanel from "../pages/SystemDashboardCostPanel";
import SystemDashboardModelPanel from "../pages/SystemDashboardModelPanel";
import SystemDashboardUserPanel from "../pages/SystemDashboardUserPanel";
import SystemWorkingModelPanel from "../pages/SystemWorkingModelPanel";
export const DEFAULT_MENU_ID = "welcome";
export const MENU_COMPONENTS: Record<string, ComponentType> = {
  welcome: WelcomePanel,
  "system:user:list": SystemUserPanel,
  "system:role:list": SystemRolePanel,
  "system:menu:list": SystemMenuPanel,
  "system:permission:list": SystemPermissionPanel,
  "system:dept:list": SystemDeptPanel,
  "system:job:list": SystemJobTitlePanel,
  "system:vendor:list": SystemVendorPanel,
  "system:vendor:model:list": SystemModelPanel,
  "system:vendor:model:billing:list": SystemModelBillingPanel,
  "system:economy:billing:list": SystemBillingPanel,
  "system:economy:member-billing:list": SystemMemberBillingPanel,
  "system:economy:currency:list": SystemCurrencyPanel,
  "system:economy:exchange-rate:list": SystemExchangeRatePanel,
  "system:economy:working-model:list": SystemWorkingModelPanel,
  "system:operation-log:list": SystemOperationLogPanel,
  "system:dict:member-type:list": SystemDictMemberTypePanel,
  "system:dict:model-billing-unit:list": SystemDictModelBillingUnitPanel,
  "system:dict:model-type:list": SystemDictModelTypePanel,
  "business:user:list": ServiceUserPanel,
  "business:app:list": ServiceAppPanel,
  "business:usage:list": ServiceUsagePanel,
  "business:integral:list": ServiceIntegralPanel,
  "business:member:list": ServiceMemberPanel,
  "business:recharge:member-recharge:list": ServiceMemberRechargeRecordPanel,
  "business:recharge:integral-recharge:list":
    ServiceIntegralRechargeRecordPanel,
  "business:call-record:list": ServiceModelCallRecordPanel,
  "dashboard:monitor:list": SystemDashboardMonitorPanel,
  "dashboard:report:list": SystemDashboardReportPanel,
  "dashboard:revenue:list": SystemDashboardRevenuePanel,
  "dashboard:cost:list": SystemDashboardCostPanel,
  "dashboard:model:list": SystemDashboardModelPanel,
  "dashboard:user:list": SystemDashboardUserPanel,
};
