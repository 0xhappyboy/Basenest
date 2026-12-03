import { ComponentType } from "react";
import WelcomePanel from "../pages/WelcomePanel";
import SystemUserPanel from "../pages/SystemUserPanel";
import SystemRolePanel from "../pages/SystemRolePanel";
import SystemMenuPanel from "../pages/SystemMenuPanel";
import SystemPermissionPanel from "../pages/SystemPermissionPanel";
import SystemModelPanel from "../pages/SystemModelPanel";
import SystemBillingPanel from "../pages/SystemBillingPanel";
import SystemDeptPanel from "../pages/SystemDeptPanel";
import SystemJobTitlePanel from "../pages/SystemJobTitlePanel";
import ServiceUserPanel from "../pages/ServiceUserPanel";
import ServiceAppPanel from "../pages/ServiceAppPanel";
import ServiceTenantPanel from "../pages/ServiceTenantPanel";
import ServiceUsagePanel from "../pages/ServiceUsagePanel";
import ServiceIntegralPanel from "../pages/ServiceIntegralPanel";
import ServiceMemberPanel from "../pages/ServiceMemberPanel";
export const DEFAULT_MENU_ID = "welcome";
export const MENU_COMPONENTS: Record<string, ComponentType> = {
  welcome: WelcomePanel,
  "system:user:list": SystemUserPanel,
  "system:role:list": SystemRolePanel,
  "system:menu:list": SystemMenuPanel,
  "system:permission:list": SystemPermissionPanel,
  "system:dept:list": SystemDeptPanel,
  "system:job:list": SystemJobTitlePanel,
  "system:model:list": SystemModelPanel,
  "system:billing:list": SystemBillingPanel,
  "service:user:list": ServiceUserPanel,
  "service:app:list": ServiceAppPanel,
  "service:tenant:list": ServiceTenantPanel,
  "service:usage:list": ServiceUsagePanel,
  "service:integral:list": ServiceIntegralPanel,
  "service:member:list": ServiceMemberPanel,
};