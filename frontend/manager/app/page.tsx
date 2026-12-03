"use client";
import { useState, useEffect } from "react";
import Header from "./components/Header";
import Footer from "./components/Footer";
import Sidebar from "./components/Sidebar";
import LoginPanel from "./components/LoginPanel";
import TabPanel from "./components/TabPanel";
import { ArrowUp } from "lucide-react";
import { setTokenExpiredCallback } from "./api/client";
export default function HomePage() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [username, setUsername] = useState<string>("");
  const [menuTree, setMenuTree] = useState<
    { id: string; name: string; nameEn: string; code: string }[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  // Check auth state on mount
  useEffect(() => {
    const token = localStorage.getItem("auth_token");
    const savedUsername = localStorage.getItem("auth_username");
    if (token) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setAuthToken(token);
      setUsername(savedUsername || "");
      setIsLoggedIn(true);
    }
    setIsLoading(false);
  }, []);
  // Set up token expired callback
  useEffect(() => {
    setTokenExpiredCallback(() => {
      // eslint-disable-next-line react-hooks/immutability
      handleLogout();
    });
  }, []);
  useEffect(() => {
    const scrollContainer = document.querySelector(".scrollable-content");
    if (!scrollContainer) return;
    const handleScroll = () => {
      setShowScrollTop(scrollContainer.scrollTop > 300);
    };
    scrollContainer.addEventListener("scroll", handleScroll);
    return () => scrollContainer.removeEventListener("scroll", handleScroll);
  }, []);
  const scrollToTop = () => {
    const scrollContainer = document.querySelector(".scrollable-content");
    if (scrollContainer) {
      scrollContainer.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    }
  };
  const handleLogin = (token: string, user: string) => {
    setAuthToken(token);
    setUsername(user);
    setIsLoggedIn(true);
  };
  const handleLogout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_username");
    setAuthToken(null);
    setUsername("");
    setIsLoggedIn(false);
  };
  const handleMenuTreeLoaded = (
    tree: { id: string; name: string; nameEn: string; code: string }[],
  ) => {
    setMenuTree(tree);
  };
  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="h-screen bg-background text-foreground flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
      </div>
    );
  }
  if (!isLoggedIn) {
    return (
      <div className="h-screen bg-background text-foreground overflow-hidden custom-scrollbar">
        <LoginPanel onLogin={handleLogin} />
      </div>
    );
  }
  return (
    <div className="h-screen bg-background text-foreground flex flex-col overflow-hidden">
      <Header
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
        username={username}
        onLogout={handleLogout}
      />
      <div className="flex-1 flex overflow-hidden">
        {sidebarOpen && (
          <Sidebar
            activeId=""
            onSelect={() => {}}
            onMenuTreeLoaded={handleMenuTreeLoaded}
          />
        )}
        <TabPanel menuTree={menuTree} />
      </div>
      <Footer />
      <button
        onClick={scrollToTop}
        className={`
          fixed bottom-8 right-8 z-50
          w-12 h-12 rounded-full
          bg-black text-white
          border border-gray-300
          shadow-[0_4px_12px_rgba(0,0,0,0.15)]
          hover:bg-gray-800 hover:shadow-[0_6px_20px_rgba(0,0,0,0.25)]
          active:bg-gray-900
          flex items-center justify-center
          cursor-pointer
          ${
            showScrollTop
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-16 pointer-events-none"
          }
        `}
        aria-label="Scroll to top"
      >
        <ArrowUp className="w-5 h-5" />
      </button>
      <style jsx global>{`
        /* Custom scrollbar for all scrollable elements */
        ::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        ::-webkit-scrollbar-track {
          background: transparent;
        }
        ::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 5px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: var(--muted-foreground);
        }
        ::-webkit-scrollbar-corner {
          background: transparent;
        }
        /* Firefox scrollbar */
        * {
          scrollbar-width: thin;
          scrollbar-color: var(--border) transparent;
        }
        /* Custom scrollbar class for specific elements */
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 5px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: var(--muted-foreground);
        }
        /* Scrollable content area */
        .scrollable-content::-webkit-scrollbar {
          width: 5px;
          height: 5px;
        }
        .scrollable-content::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollable-content::-webkit-scrollbar-thumb {
          background: var(--border);
          border-radius: 5px;
        }
        .scrollable-content::-webkit-scrollbar-thumb:hover {
          background: var(--muted-foreground);
        }
      `}</style>
    </div>
  );
}
