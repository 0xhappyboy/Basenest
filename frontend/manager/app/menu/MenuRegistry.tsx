import { ComponentType } from "react";
import DashboardPanel from "../pages/DashboardPanel";
import SystemUserPanel from "../pages/SystemUserPanel";
import SystemRolePanel from "../pages/SystemRolePanel";
import SystemMenuPanel from "../pages/SystemMenuPanel";
import SystemPermissionPanel from "../pages/SystemPermissionPanel";
import SystemModelPanel from "../pages/SystemModelPanel";
import SystemBillingPanel from "../pages/SystemBillingPanel";
export const DEFAULT_MENU_ID = "dashboard";
export const MENU_COMPONENTS: Record<string, ComponentType> = {
  dashboard: DashboardPanel,
  "system:user:list": SystemUserPanel,
  "system:role:list": SystemRolePanel,
  "system:menu:list": SystemMenuPanel,
  "system:permission:list": SystemPermissionPanel,
  "system:model:list": SystemModelPanel,
  "system:billing:list": SystemBillingPanel,
};
