import { ComponentType } from "react";
import DashboardPanel from "../pages/DashboardPanel";
import SystemUserPanel from "../pages/SystemUserPanel";
import SystemRolePanel from "../pages/SystemRolePanel";
import SystemMenuPanel from "../pages/SystemMenuPanel";
import SettingsPanel from "../pages/SettingsPanel";
export const DEFAULT_MENU_ID = "dashboard";
export const MENU_COMPONENTS: Record<string, ComponentType> = {
  dashboard: DashboardPanel,
  "system:user": SystemUserPanel,
  "system:role": SystemRolePanel,
  "system:menu": SystemMenuPanel,
  settings: SettingsPanel,
};
