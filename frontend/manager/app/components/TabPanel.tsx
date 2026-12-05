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
interface TabState {
  activeMenuId: string;
  tabs: Tab[];
}
const STORAGE_KEY = "tabpanel.state";
// Load state from localStorage
function loadTabState(): TabState {
  if (typeof window === "undefined") {
    return {
      activeMenuId: DEFAULT_MENU_ID,
      tabs: [{ id: DEFAULT_MENU_ID, label: "Welcome" }],
    };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        const activeMenuId =
          typeof parsed.activeMenuId === "string"
            ? parsed.activeMenuId
            : DEFAULT_MENU_ID;
        const tabs = Array.isArray(parsed.tabs)
          ? parsed.tabs.filter(
              (t: unknown): t is Tab =>
                t !== null &&
                typeof t === "object" &&
                typeof (t as Tab).id === "string" &&
                typeof (t as Tab).label === "string",
            )
          : [];
        // Ensure at least welcome tab exists
        if (tabs.length === 0) {
          tabs.push({ id: DEFAULT_MENU_ID, label: "Welcome" });
        }
        // Ensure activeMenuId is in tabs
        if (!tabs.find((t: Tab) => t.id === activeMenuId)) {
          return {
            activeMenuId: tabs[0].id,
            tabs,
          };
        }
        return { activeMenuId, tabs };
      }
    }
  } catch {
    // Ignore parse errors
  }
  return {
    activeMenuId: DEFAULT_MENU_ID,
    tabs: [{ id: DEFAULT_MENU_ID, label: "Welcome" }],
  };
}
// Save state to localStorage
function saveTabState(state: TabState) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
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
  // Initialize state from localStorage
  const [initialState] = useState<TabState>(loadTabState);
  const [activeMenuId, setActiveMenuId] = useState<string>(
    initialState.activeMenuId,
  );
  const [tabs, setTabs] = useState<Tab[]>(initialState.tabs);
  const [contextMenu, setContextMenu] = useState<ContextMenu | null>(null);
  const [showScrollButtons, setShowScrollButtons] = useState(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [scrollbarThumbWidth, setScrollbarThumbWidth] = useState(0);
  const [scrollbarThumbLeft, setScrollbarThumbLeft] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const contextMenuRef = useRef<HTMLDivElement>(null);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const scrollbarTrackRef = useRef<HTMLDivElement>(null);
  const dragStartRef = useRef<{ x: number; scrollLeft: number } | null>(null);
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
  // Save state to localStorage whenever tabs or activeMenuId changes
  useEffect(() => {
    if (!isInitialized) return;
    saveTabState({ activeMenuId, tabs });
  }, [activeMenuId, tabs, isInitialized]);
  // Mark as initialized after first render
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsInitialized(true);
  }, []);
  // Update tab labels when menuTree loads or locale changes
  useEffect(() => {
    if (menuTree.length === 0) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTabs((prevTabs) => {
      const updatedTabs = prevTabs.map((tab) => ({
        ...tab,
        label:
          tab.id === DEFAULT_MENU_ID
            ? isCn
              ? "欢迎"
              : "Welcome"
            : findMenuLabel(tab.id),
      }));
      // Only update if labels actually changed
      const hasChanged = updatedTabs.some(
        (t, i) => t.label !== prevTabs[i]?.label,
      );
      return hasChanged ? updatedTabs : prevTabs;
    });
  }, [menuTree, isCn, findMenuLabel]);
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
  // Update scrollbar thumb position and size
  const updateScrollbar = useCallback(() => {
    if (!tabBarRef.current) return;
    const { scrollWidth, clientWidth, scrollLeft } = tabBarRef.current;
    if (scrollWidth <= clientWidth) {
      setScrollbarThumbWidth(0);
      setScrollbarThumbLeft(0);
      return;
    }
    const thumbWidth = Math.max((clientWidth / scrollWidth) * clientWidth, 30);
    const maxScrollLeft = scrollWidth - clientWidth;
    const maxThumbLeft = clientWidth - thumbWidth;
    const thumbLeft =
      maxScrollLeft > 0 ? (scrollLeft / maxScrollLeft) * maxThumbLeft : 0;
    setScrollbarThumbWidth(thumbWidth);
    setScrollbarThumbLeft(thumbLeft);
  }, []);
  // Check if scroll is needed
  useEffect(() => {
    const checkScroll = () => {
      if (tabBarRef.current) {
        const { scrollWidth, clientWidth } = tabBarRef.current;
        setShowScrollButtons(scrollWidth > clientWidth);
        updateScrollbar();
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
  }, [tabs, updateScrollbar]);
  // Handle tab bar scroll event
  const handleTabBarScroll = useCallback(() => {
    updateScrollbar();
  }, [updateScrollbar]);
  // Handle scrollbar thumb drag start
  const handleScrollbarMouseDown = useCallback((e: React.MouseEvent) => {
    if (!tabBarRef.current) return;
    e.preventDefault();
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      scrollLeft: tabBarRef.current.scrollLeft,
    };
  }, []);
  // Handle scrollbar thumb drag move
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging || !dragStartRef.current || !tabBarRef.current) return;
      const { scrollWidth, clientWidth } = tabBarRef.current;
      const maxScrollLeft = scrollWidth - clientWidth;
      const thumbWidth = Math.max(
        (clientWidth / scrollWidth) * clientWidth,
        30,
      );
      const maxThumbLeft = clientWidth - thumbWidth;
      const deltaX = e.clientX - dragStartRef.current.x;
      const scrollDelta = (deltaX / maxThumbLeft) * maxScrollLeft;
      tabBarRef.current.scrollLeft =
        dragStartRef.current.scrollLeft + scrollDelta;
    };
    const handleMouseUp = () => {
      setIsDragging(false);
      dragStartRef.current = null;
    };
    if (isDragging) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);
      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isDragging]);
  // Handle scrollbar track click
  const handleScrollbarTrackClick = useCallback((e: React.MouseEvent) => {
    if (!scrollbarTrackRef.current || !tabBarRef.current) return;
    // Ignore clicks on the thumb itself
    if ((e.target as HTMLElement).classList.contains("scrollbar-thumb")) return;
    const rect = scrollbarTrackRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const { scrollWidth, clientWidth } = tabBarRef.current;
    const scrollRatio = clickX / clientWidth;
    tabBarRef.current.scrollLeft = scrollRatio * (scrollWidth - clientWidth);
  }, []);
  // Handle wheel event for horizontal scrolling
  useEffect(() => {
    const tabBar = tabBarRef.current;
    if (!tabBar) return;
    const handleWheel = (e: WheelEvent) => {
      if (e.deltaY !== 0) {
        e.preventDefault();
        tabBar.scrollLeft += e.deltaY;
      }
    };
    tabBar.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      tabBar.removeEventListener("wheel", handleWheel);
    };
  }, []);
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
              className="shrink-0 w-6 flex items-center justify-center border-r border-border bg-muted/50 hover:bg-muted"
              style={{ height: "40px" }}
            >
              <ChevronLeft className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          )}
          {/* Tab Bar */}
          <div
            ref={tabBarRef}
            onScroll={handleTabBarScroll}
            className="flex-1 flex items-stretch overflow-x-auto no-scrollbar"
            style={{ height: "40px" }}
          >
            {tabs.map((tab) => (
              <div
                key={tab.id}
                onClick={() => handleTabClick(tab.id)}
                onContextMenu={(e) => handleContextMenu(e, tab.id)}
                className={`group flex items-center gap-1 px-4 text-xs font-medium cursor-pointer border-r border-border select-none whitespace-nowrap ${
                  tab.id === activeMenuId
                    ? "bg-background text-foreground border-t-2 border-t-foreground"
                    : "bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                <span>{tab.label}</span>
                <button
                  onClick={(e) => handleCloseTab(tab.id, e)}
                  className="p-0.5 rounded-full opacity-0 group-hover:opacity-100 hover:bg-muted-foreground/20 transition-opacity"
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
              className="shrink-0 w-6 flex items-center justify-center border-l border-border bg-muted/50 hover:bg-muted"
              style={{ height: "40px" }}
            >
              <ChevronRight className="w-3.5 h-3.5 text-muted-foreground" />
            </button>
          )}
        </div>
        {/* Custom scrollbar overlay */}
        {showScrollButtons && scrollbarThumbWidth > 0 && (
          <div
            ref={scrollbarTrackRef}
            onClick={handleScrollbarTrackClick}
            className="absolute bottom-0 left-0 right-0 h-[5px] cursor-pointer z-10"
            style={{
              marginLeft: showScrollButtons ? "24px" : "0",
              marginRight: showScrollButtons ? "24px" : "0",
            }}
          >
            <div
              className={`scrollbar-thumb absolute h-[5px] rounded-full bg-muted-foreground/30 hover:bg-muted-foreground/50 transition-colors ${
                isDragging ? "bg-muted-foreground/50" : ""
              }`}
              style={{
                width: `${scrollbarThumbWidth}px`,
                left: `${scrollbarThumbLeft}px`,
                cursor: isDragging ? "grabbing" : "grab",
              }}
              onMouseDown={handleScrollbarMouseDown}
            />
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
            className="w-full px-3 py-1.5 text-left text-xs text-foreground hover:bg-muted"
          >
            {isCn ? "关闭当前" : "Close Current"}
          </button>
          <button
            onClick={handleCloseOthers}
            className="w-full px-3 py-1.5 text-left text-xs text-foreground hover:bg-muted"
          >
            {isCn ? "关闭其他" : "Close Others"}
          </button>
          <button
            onClick={handleCloseRight}
            className="w-full px-3 py-1.5 text-left text-xs text-foreground hover:bg-muted"
          >
            {isCn ? "关闭右侧" : "Close Right"}
          </button>
          <div className="my-1 border-t border-border" />
          <button
            onClick={handleCloseAll}
            className="w-full px-3 py-1.5 text-left text-xs text-red-500 hover:bg-muted"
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
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
}
