"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { X } from "lucide-react";
import { DEFAULT_MENU_ID, MENU_COMPONENTS } from "../menu/MenuRegistry";
import { useI18n } from "../providers/I18nProvider";
interface MenuItem {
  id: string;
  name: string;
  nameEn: string;
  code: string;
  children?: MenuItem[];
}
interface Tab {
  id: string;
  label: string;
}
interface TabPanelProps {
  menuTree: MenuItem[];
}
interface ContextMenu {
  x: number;
  y: number;
  tabId: string;
}
export const WINDOW_EVENTS = {
  SELECT_MENU: "select-menu",
};
export const dispatchSelectMenu = (menuId: string) => {
  window.dispatchEvent(
    new CustomEvent(WINDOW_EVENTS.SELECT_MENU, {
      detail: { menuId },
    }),
  );
};
export default function TabPanel({ menuTree }: TabPanelProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [activeMenuId, setActiveMenuId] = useState<string>(DEFAULT_MENU_ID);
  const [tabs, setTabs] = useState<Tab[]>([
    { id: DEFAULT_MENU_ID, label: isCn ? "仪表盘" : "Dashboard" },
  ]);
  const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
  const contextMenuRef = useRef<HTMLDivElement>(null);
  // Find menu label by code
  const findMenuLabel = useCallback(
    (code: string): string => {
      const findInTree = (nodes: MenuItem[]): string | null => {
        for (const node of nodes) {
          if (node.code === code) {
            return isCn ? node.name : node.nameEn || node.name;
          }
          if (node.children) {
            const found = findInTree(node.children);
            if (found) return found;
          }
        }
        return null;
      };
      return findInTree(menuTree) || code;
    },
    [menuTree, isCn],
  );
  // Listen for menu selection events
  useEffect(() => {
    const handleSelectMenu = (event: CustomEvent<{ menuId: string }>) => {
      const menuId = event.detail.menuId;
      setActiveMenuId(menuId);
      // Add tab if not exists
      setTabs((prevTabs) => {
        if (!prevTabs.find((t) => t.id === menuId)) {
          const label = findMenuLabel(menuId);
          return [...prevTabs, { id: menuId, label }];
        }
        return prevTabs;
      });
    };
    window.addEventListener(
      WINDOW_EVENTS.SELECT_MENU,
      handleSelectMenu as EventListener,
    );
    return () =>
      window.removeEventListener(
        WINDOW_EVENTS.SELECT_MENU,
        handleSelectMenu as EventListener,
      );
  }, [findMenuLabel]);
  // Update tab labels when locale changes
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTabs((prevTabs) =>
      prevTabs.map((tab) => ({
        ...tab,
        label:
          tab.id === DEFAULT_MENU_ID
            ? isCn
              ? "仪表盘"
              : "Dashboard"
            : findMenuLabel(tab.id),
      })),
    );
  }, [isCn, findMenuLabel]);
  // Close context menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        contextMenuRef.current &&
        !contextMenuRef.current.contains(e.target as Node)
      ) {
        setContextMenu(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  const handleTabClick = (tabId: string) => {
    setActiveMenuId(tabId);
  };
  const handleCloseTab = (tabId: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    if (tabs.length === 1) return;
    setTabs((prevTabs) => {
      const newTabs = prevTabs.filter((t) => t.id !== tabId);
      if (tabId === activeMenuId) {
        const index = prevTabs.findIndex((t) => t.id === tabId);
        const nextTab = newTabs[Math.min(index, newTabs.length - 1)];
        if (nextTab) {
          setActiveMenuId(nextTab.id);
        }
      }
      return newTabs;
    });
  };
  const handleContextMenu = (e: React.MouseEvent, tabId: string) => {
    e.preventDefault();
    setContextMenu({ x: e.clientX, y: e.clientY, tabId });
  };
  const handleCloseCurrent = () => {
    if (contextMenu) {
      handleCloseTab(contextMenu.tabId);
      setContextMenu(null);
    }
  };
  const handleCloseOthers = () => {
    if (contextMenu) {
      const currentTab = tabs.find((t) => t.id === contextMenu.tabId);
      if (currentTab) {
        setTabs([currentTab]);
        setActiveMenuId(currentTab.id);
      }
      setContextMenu(null);
    }
  };
  const handleCloseRight = () => {
    if (contextMenu) {
      const index = tabs.findIndex((t) => t.id === contextMenu.tabId);
      const newTabs = tabs.slice(0, index + 1);
      setTabs(newTabs);
      if (!newTabs.find((t) => t.id === activeMenuId)) {
        setActiveMenuId(newTabs[newTabs.length - 1].id);
      }
      setContextMenu(null);
    }
  };
  const ActivePanel =
    MENU_COMPONENTS[activeMenuId] ?? MENU_COMPONENTS[DEFAULT_MENU_ID];
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Tab Bar */}
      <div
        className="flex items-stretch border-b border-border bg-muted/30 overflow-x-auto"
        style={{ height: "41px" }}
      >
        {tabs.map((tab) => (
          <div
            key={tab.id}
            onClick={() => handleTabClick(tab.id)}
            onContextMenu={(e) => handleContextMenu(e, tab.id)}
            className={`group flex items-center gap-1 px-4 text-xs font-medium cursor-pointer border-r border-border select-none whitespace-nowrap transition-colors ${
              tab.id === activeMenuId
                ? "bg-background text-foreground border-t-2 border-t-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
            }`}
          >
            <span>{tab.label}</span>
            {tabs.length > 1 && (
              <button
                onClick={(e) => handleCloseTab(tab.id, e)}
                className="p-0.5 rounded-full opacity-0 group-hover:opacity-100 hover:bg-muted-foreground/20 transition-all"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
      </div>
      {/* Context Menu */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          className="fixed z-50 bg-card border border-border rounded-lg shadow-lg py-1 min-w-[120px]"
          style={{ left: contextMenu.x, top: contextMenu.y }}
        >
          <button
            onClick={handleCloseCurrent}
            className="w-full px-3 py-1.5 text-left text-xs text-foreground hover:bg-muted transition-colors"
          >
            {isCn ? "关闭当前" : "Close Current"}
          </button>
          <button
            onClick={handleCloseOthers}
            className="w-full px-3 py-1.5 text-left text-xs text-foreground hover:bg-muted transition-colors"
          >
            {isCn ? "关闭其他" : "Close Others"}
          </button>
          <button
            onClick={handleCloseRight}
            className="w-full px-3 py-1.5 text-left text-xs text-foreground hover:bg-muted transition-colors"
          >
            {isCn ? "关闭右侧" : "Close Right"}
          </button>
        </div>
      )}
      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto scrollable-content">
        <ActivePanel />
      </div>
    </div>
  );
}
