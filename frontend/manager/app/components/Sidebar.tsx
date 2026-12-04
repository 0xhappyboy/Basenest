"use client";
import { useCallback, useSyncExternalStore, useEffect, useState } from "react";
import { useI18n } from "../providers/I18nProvider";
import { ChevronDown, ChevronRight } from "lucide-react";
import { get } from "../api/client";
import { API_PATHS } from "../api/paths";
import {
  getServerSnapshot,
  readSnapshot,
  subscribe,
  toggleExpanded,
} from "../menu/MenuStorage";
import { dispatchSelectMenu } from "./TabPanel";
import { getMenuIcon } from "../pages/SystemMenuPanel/menuIcons";
interface MenuNode {
  id: number;
  parentId: number;
  level: number;
  name: string;
  nameEn: string;
  code: string;
  type: string;
  icon?: string;
  permission?: string;
  sortOrder: number;
  children?: MenuNode[];
}
interface AuthResponse {
  code: number;
  message: string;
  userId?: number;
  username?: string;
}
interface SystemUser {
  id: number;
  username: string;
  nickname?: string;
  isSuper?: number;
}
interface SystemRole {
  id: number;
  name: string;
  code: string;
}
interface SidebarProps {
  activeId: string;
  onSelect: (id: string) => void;
  onMenuTreeLoaded?: (
    tree: { id: string; name: string; nameEn: string; code: string }[],
  ) => void;
}
export default function Sidebar({
  activeId,
  onSelect,
  onMenuTreeLoaded,
}: SidebarProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const uiState = useSyncExternalStore(
    subscribe,
    readSnapshot,
    getServerSnapshot,
  );
  const [menuTree, setMenuTree] = useState<MenuNode[]>([]);
  const [loading, setLoading] = useState(true);
  const buildMenuTree = (menus: MenuNode[]): MenuNode[] => {
    const map = new Map<number, MenuNode>();
    const roots: MenuNode[] = [];
    menus.forEach((menu) => {
      map.set(menu.id, { ...menu, children: [] });
    });
    menus.forEach((menu) => {
      const node = map.get(menu.id)!;
      if (menu.parentId === 0) {
        roots.push(node);
      } else {
        const parent = map.get(menu.parentId);
        if (parent) {
          parent.children!.push(node);
        }
      }
    });
    const sortTree = (nodes: MenuNode[]) => {
      nodes.sort((a, b) => a.sortOrder - b.sortOrder);
      nodes.forEach((node) => {
        if (node.children && node.children.length > 0) {
          sortTree(node.children);
        }
      });
    };
    sortTree(roots);
    return roots;
  };
  const filterMenusByPermission = (
    menus: MenuNode[],
    permissions: string[],
  ): MenuNode[] => {
    // Collect all menu IDs that should be visible
    const visibleIds = new Set<number>();
    // Leaf menus (level 3 or level 2 without children) need permission check
    const leafMenus = menus.filter((m) => {
      if (m.level === 1) return false;
      const hasChildren = menus.some((child) => child.parentId === m.id);
      return !hasChildren;
    });
    // Check which leaf menus are visible
    const visibleLeafIds = new Set<number>();
    leafMenus.forEach((menu) => {
      if (!menu.permission || permissions.includes(menu.permission)) {
        visibleLeafIds.add(menu.id);
      }
    });
    // Build parent chain visibility
    const parentMap = new Map<number, number>();
    menus.forEach((m) => {
      if (m.parentId !== 0) {
        parentMap.set(m.id, m.parentId);
      }
    });
    // Add all ancestors of visible leaves
    visibleLeafIds.forEach((leafId) => {
      visibleIds.add(leafId);
      let currentId = leafId;
      while (parentMap.has(currentId)) {
        const parentId = parentMap.get(currentId)!;
        visibleIds.add(parentId);
        currentId = parentId;
      }
    });
    // Also add level-2 menus that have visible children
    menus.forEach((m) => {
      if (m.level === 2) {
        const hasVisibleChildren = menus.some(
          (child) => child.parentId === m.id && visibleIds.has(child.id),
        );
        if (hasVisibleChildren) {
          visibleIds.add(m.id);
          // Add ancestors
          let currentId = m.id;
          while (parentMap.has(currentId)) {
            const parentId = parentMap.get(currentId)!;
            visibleIds.add(parentId);
            currentId = parentId;
          }
        }
      }
    });
    const filteredMenus = menus.filter((m) => visibleIds.has(m.id));
    return buildMenuTree(filteredMenus);
  };
  useEffect(() => {
    const fetchMenus = async () => {
      try {
        const token = localStorage.getItem("auth_token");
        if (!token) {
          setLoading(false);
          return;
        }
        const verifyResult = await get<AuthResponse>(API_PATHS.auth.verify);
        if (
          !verifyResult ||
          verifyResult.code !== 200 ||
          !verifyResult.userId
        ) {
          setLoading(false);
          return;
        }
        const userId = verifyResult.userId;
        const userResult = await get<SystemUser>(
          API_PATHS.systemUser.byId(userId),
        );
        if (!userResult) {
          setLoading(false);
          return;
        }
        const isSuper = userResult.isSuper === 1;
        let permissions: string[] = [];
        if (!isSuper) {
          const rolesResult = await get<SystemRole[]>(
            API_PATHS.systemUser.roleDetails(userId),
          );
          if (rolesResult && rolesResult.length > 0) {
            for (const role of rolesResult) {
              const rolePermissions = await get<string[]>(
                API_PATHS.systemRole.permissions(role.id),
              );
              if (rolePermissions) {
                permissions = [...permissions, ...rolePermissions];
              }
            }
          }
        }
        const menusResult = await get<MenuNode[]>(API_PATHS.systemMenu.list);
        if (menusResult) {
          let filteredMenus = menusResult;
          if (!isSuper) {
            filteredMenus = filterMenusByPermission(menusResult, permissions);
          } else {
            filteredMenus = buildMenuTree(menusResult);
          }
          setMenuTree(filteredMenus);
          const flattenTree = (
            nodes: MenuNode[],
          ): {
            id: string;
            name: string;
            nameEn: string;
            code: string;
          }[] => {
            return nodes.flatMap((node) => [
              {
                id: String(node.id),
                name: node.name,
                nameEn: node.nameEn,
                code: node.code,
              },
              ...(node.children ? flattenTree(node.children) : []),
            ]);
          };
          if (onMenuTreeLoaded) {
            onMenuTreeLoaded(flattenTree(filteredMenus));
          }
        }
      } catch (error) {
        console.error("Failed to load menus:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchMenus();
  }, []);
  const isExpanded = useCallback(
    (nodeId: string) => {
      if (nodeId in uiState.expanded) return uiState.expanded[nodeId];
      return menuTree.some(
        (n) =>
          n.code === nodeId && n.children?.some((c) => c.code === activeId),
      );
    },
    [uiState.expanded, activeId, menuTree],
  );
  const handleToggle = (id: string) => {
    toggleExpanded(id, isExpanded(id));
  };
  const getLabel = (node: MenuNode) => {
    return isCn ? node.name : node.nameEn || node.name;
  };
  const handleMenuClick = (code: string, hasChildren: boolean) => {
    if (hasChildren) {
      handleToggle(code);
    } else {
      dispatchSelectMenu(code);
      onSelect(code);
    }
  };
  const renderNode = (node: MenuNode, depth: number) => {
    const hasChildren = !!node.children?.length;
    const isActive = activeId === node.code;
    const isParentActive =
      hasChildren && node.children!.some((c) => c.code === activeId);
    const open = isExpanded(node.code);
    const IconComponent = getMenuIcon(node.icon);
    const baseClass =
      "w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm cursor-pointer";
    const stateClass = isActive
      ? "bg-foreground text-background font-medium"
      : isParentActive
        ? "text-foreground"
        : "text-muted-foreground hover:bg-muted hover:text-foreground";
    return (
      <div key={node.id}>
        <button
          type="button"
          onClick={() => handleMenuClick(node.code, hasChildren)}
          className={`${baseClass} ${stateClass}`}
          style={{ paddingLeft: 8 + depth * 12 }}
        >
          {IconComponent && <IconComponent className="w-4 h-4 shrink-0" />}
          <span className="truncate flex-1 text-left">{getLabel(node)}</span>
          {hasChildren &&
            (open ? (
              <ChevronDown className="w-3.5 h-3.5 shrink-0" />
            ) : (
              <ChevronRight className="w-3.5 h-3.5 shrink-0" />
            ))}
        </button>
        {hasChildren && open && (
          <div className="mt-0.5 space-y-0.5">
            {node.children!.map((child) => renderNode(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };
  if (loading) {
    return (
      <aside className="h-full w-48 shrink-0 border-r border-border bg-background flex flex-col">
        <div className="px-2.5 py-2 border-b border-border">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
            {isCn ? "菜单" : "Menu"}
          </span>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <span className="text-sm text-muted-foreground">
            {isCn ? "加载中..." : "Loading..."}
          </span>
        </div>
      </aside>
    );
  }
  return (
    <aside className="h-full w-48 shrink-0 border-r border-border bg-background flex flex-col">
      <div className="px-2.5 py-2 border-b border-border">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {isCn ? "菜单" : "Menu"}
        </span>
      </div>
      <nav className="flex-1 overflow-y-auto p-1.5 space-y-0.5 sidebar-scrollbar">
        {menuTree.map((node) => renderNode(node, 0))}
      </nav>
      <style jsx>{`
        .sidebar-scrollbar::-webkit-scrollbar {
          width: 5px;
        }
        .sidebar-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .sidebar-scrollbar::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 5px;
        }
        .sidebar-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--muted-foreground);
        }
      `}</style>
    </aside>
  );
}