"use client";
import { useState, useEffect, useCallback, useRef } from "react";
import { X, ChevronLeft, ChevronRight } from "lucide-react";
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
    { id: DEFAULT_MENU_ID, label: isCn ? "欢迎" : "Welcome" },
  ]);
  const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
  const [showScrollButtons, setShowScrollButtons] = useState(false);
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);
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
              ? "欢迎"
              : "Welcome"
            : findMenuLabel(tab.id),
      })),
    );
  }, [isCn, findMenuLabel]);
  // Check if scroll is needed
  useEffect(() => {
    const checkScroll = () => {
      if (tabBarRef.current) {
        const { scrollWidth, clientWidth } = tabBarRef.current;
        setShowScrollButtons(scrollWidth > clientWidth);
      }
    };
    checkScroll();
    window.addEventListener("resize", checkScroll);
    // Observe tab changes
    const observer = new MutationObserver(checkScroll);
    if (tabBarRef.current) {
      observer.observe(tabBarRef.current, { childList: true, subtree: true });
    }
    return () => {
      window.removeEventListener("resize", checkScroll);
      observer.disconnect();
    };
  }, [tabs]);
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
    setTabs((prevTabs) => {
      const newTabs = prevTabs.filter((t) => t.id !== tabId);
      // If all tabs closed, go to welcome page
      if (newTabs.length === 0) {
        setActiveMenuId(DEFAULT_MENU_ID);
        return [{ id: DEFAULT_MENU_ID, label: isCn ? "欢迎" : "Welcome" }];
      }
      // If closing active tab, switch to nearest tab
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
  const handleCloseAll = () => {
    setTabs([{ id: DEFAULT_MENU_ID, label: isCn ? "欢迎" : "Welcome" }]);
    setActiveMenuId(DEFAULT_MENU_ID);
    setContextMenu(null);
  };
  const scrollToStart = () => {
    if (tabBarRef.current) {
      tabBarRef.current.scrollTo({ left: 0, behavior: "smooth" });
    }
  };
  const scrollToEnd = () => {
    if (tabBarRef.current) {
      tabBarRef.current.scrollTo({
        left: tabBarRef.current.scrollWidth,
        behavior: "smooth",
      });
    }
  };
  const ActivePanel =
    MENU_COMPONENTS[activeMenuId] ?? MENU_COMPONENTS[DEFAULT_MENU_ID];
  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-background">
      {/* Tab Bar with scroll buttons */}
      <div className="relative border-b border-border bg-muted/30">
        <div className="flex items-center">
          {/* Left scroll button */}
          {showScrollButtons && (
            <button
              onClick={scrollToStart}
              className="shrink-0 w-6 flex items-center justify-center border-r border-border bg-muted/50 hover:bg-muted transition-colors"
              style={{ height: "40px" }}
            >
              <ChevronLeft className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          )}
          {/* Tab Bar */}
          <div
            ref={tabBarRef}
            className={`flex-1 flex items-stretch overflow-x-auto tab-scrollbar ${
              showScrollButtons ? "" : "no-scrollbar"
            }`}
            style={{ height: "40px" }}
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
                <button
                  onClick={(e) => handleCloseTab(tab.id, e)}
                  className="p-0.5 rounded-full opacity-0 group-hover:opacity-100 hover:bg-muted-foreground/20 transition-all"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
          {/* Right scroll button */}
          {showScrollButtons && (
            <button
              onClick={scrollToEnd}
              className="shrink-0 w-6 flex items-center justify-center border-l border-border bg-muted/50 hover:bg-muted transition-colors"
              style={{ height: "40px" }}
            >
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
        {/* Custom horizontal scrollbar overlay */}
        {showScrollButtons && (
          <div
            className={`absolute bottom-0 h-[5px] overflow-hidden pointer-events-none ${
              showScrollButtons ? "left-6 right-6" : "left-0 right-0"
            }`}
          >
            <div className="tab-scrollbar-overlay" />
          </div>
        )}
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
          <div className="my-1 border-t border-border" />
          <button
            onClick={handleCloseAll}
            className="w-full px-3 py-1.5 text-left text-xs text-red-500 hover:bg-muted transition-colors"
          >
            {isCn ? "关闭全部" : "Close All"}
          </button>
        </div>
      )}
      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto scrollable-content">
        <ActivePanel />
      </div>
      <style jsx>{`
        .tab-scrollbar::-webkit-scrollbar {
          height: 5px;
        }
        .tab-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .tab-scrollbar::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 5px;
        }
        .tab-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--muted-foreground);
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
        .tab-scrollbar-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 5px;
          background: linear-gradient(
            to right,
            transparent,
            var(--border) 20%,
            var(--border) 80%,
            transparent
          );
          opacity: 0.5;
        }
      `}</style>
    </div>
  );
}
