/* eslint-disable @next/next/no-img-element */
"use client";
import { useI18n } from "../providers/I18nProvider";
import { useTheme } from "../providers/ThemeProvider";
import { useState, useRef, useEffect } from "react";
import {
  Moon,
  Sun,
  Send,
  Globe,
  ChevronDown,
  QrCode,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  User,
} from "lucide-react";
import { DiscordIcon } from "../icons/DiscordIcon";
import { MediumIcon } from "../icons/MediumIcon";
import { BlueskyIcon } from "../icons/BlueskyIcon";
import { WeChatIcon } from "../icons/WeChatIcon";
import { QQIcon } from "../icons/QQIcon";
import { GitHubIcon } from "../icons/GitHubIcon";
import { XIcon } from "../icons/XIcon";
import { FacebookIcon } from "../icons/FacebookIcon";
import { YouTubeIcon } from "../icons/YouTubeIcon";
import HuggingFaceIcon from "../icons/HuggingfaceIcon";
import { RedditIcon } from "../icons/RedditIcon";
import { siteConfig } from "../config";
interface HeaderProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  username?: string;
  onLogout?: () => void;
}
export default function Header({
  sidebarOpen,
  onToggleSidebar,
  username,
  onLogout,
}: HeaderProps) {
  const { locale, setLocale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const isZh = locale === "cn";
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showWechatPopup, setShowWechatPopup] = useState(false);
  const [showQQPopup, setShowQQPopup] = useState(false);
  const wechatTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const qqTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const userDropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [windowWidth, setWindowWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 1200,
  );
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);
  const handleLangMouseEnter = () => {
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
    setShowLangDropdown(true);
  };
  const handleLangMouseLeave = () => {
    dropdownTimeoutRef.current = setTimeout(() => {
      setShowLangDropdown(false);
    }, 150);
  };
  const handleUserMouseEnter = () => {
    if (userDropdownTimeoutRef.current) {
      clearTimeout(userDropdownTimeoutRef.current);
      userDropdownTimeoutRef.current = null;
    }
    setShowUserDropdown(true);
  };
  const handleUserMouseLeave = () => {
    userDropdownTimeoutRef.current = setTimeout(() => {
      setShowUserDropdown(false);
    }, 150);
  };
  const handleGithubClick = () => {
    window.open("/", "_blank");
  };
  const handleHuggingFaceClick = () => {
    window.open("/", "_blank");
  };
  const handleXClick = () => {
    window.open("/", "_blank");
  };
  const handleYouTubeClick = () => {
    window.open("/", "_blank");
  };
  const handleBlueskyClick = () => {
    window.open("/", "_blank");
  };
  const handleMediumClick = () => {
    window.open("/", "_blank");
  };
  const handleDiscordClick = () => {
    window.open("/", "_blank");
  };
  const handleTelegramClick = () => {
    window.open("/", "_blank");
  };
  const handleFacebookClick = () => {
    window.open("/", "_blank");
  };
  const handleRedditClick = () => {
    window.open("/", "_blank");
  };
  const handleWechatMouseEnter = () => {
    if (wechatTimeoutRef.current) {
      clearTimeout(wechatTimeoutRef.current);
      wechatTimeoutRef.current = null;
    }
    setShowWechatPopup(true);
  };
  const handleWechatMouseLeave = () => {
    wechatTimeoutRef.current = setTimeout(() => {
      setShowWechatPopup(false);
    }, 200);
  };
  const handleQQMouseEnter = () => {
    if (qqTimeoutRef.current) {
      clearTimeout(qqTimeoutRef.current);
      qqTimeoutRef.current = null;
    }
    setShowQQPopup(true);
  };
  const handleQQMouseLeave = () => {
    qqTimeoutRef.current = setTimeout(() => {
      setShowQQPopup(false);
    }, 200);
  };
  const handleLogout = () => {
    setShowUserDropdown(false);
    if (onLogout) {
      onLogout();
    }
  };
  return (
    <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-md border-b border-border">
      <div className="flex items-center justify-between px-6 h-14">
        <div className="flex items-center gap-2">
          {/* Sidebar collapse / expand button, left of the logo */}
          <button
            type="button"
            onClick={onToggleSidebar}
            className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            title={
              sidebarOpen
                ? isZh
                  ? "收起侧边栏"
                  : "Collapse sidebar"
                : isZh
                  ? "展开侧边栏"
                  : "Expand sidebar"
            }
          >
            {sidebarOpen ? (
              <PanelLeftClose className="w-4 h-4" />
            ) : (
              <PanelLeftOpen className="w-4 h-4" />
            )}
          </button>
          <div
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => (window.location.href = "/")}
          >
            <img src="/logo.jpeg" className="w-7 h-7 rounded object-cover" />
            <span className="font-bold text-foreground text-base">
              {siteConfig.name}
            </span>
          </div>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2.5">
          {windowWidth >= 900 && (
            <button
              type="button"
              onClick={handleXClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="X (Twitter)"
              title={isZh ? "访问 X 账号" : "Visit X account"}
            >
              <XIcon className="w-4 h-4" />
            </button>
          )}
          {windowWidth >= 1000 && (
            <button
              type="button"
              onClick={handleYouTubeClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="YouTube"
              title={isZh ? "访问 YouTube 频道" : "Visit YouTube channel"}
            >
              <YouTubeIcon className="w-4 h-4" />
            </button>
          )}
          {windowWidth >= 700 && (
            <button
              type="button"
              onClick={handleHuggingFaceClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="Hugging Face"
              title={isZh ? "访问 Hugging Face" : "Visit Hugging Face"}
            >
              <HuggingFaceIcon className="w-4 h-4" />
            </button>
          )}
          {windowWidth >= 700 && (
            <button
              type="button"
              onClick={handleFacebookClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="Facebook"
              title={isZh ? "加入 Facebook 群组" : "Join Facebook group"}
            >
              <FacebookIcon className="w-4 h-4" />
            </button>
          )}
          {windowWidth >= 700 && (
            <button
              type="button"
              onClick={handleRedditClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="Reddit"
              title={isZh ? "加入 Reddit 社区" : "Join Reddit community"}
            >
              <RedditIcon className="w-4 h-4" />
            </button>
          )}
          {windowWidth >= 700 && (
            <div
              className="relative"
              onMouseEnter={handleWechatMouseEnter}
              onMouseLeave={handleWechatMouseLeave}
            >
              <button
                type="button"
                className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
                aria-label="WeChat"
                title={isZh ? "微信" : "WeChat"}
              >
                <WeChatIcon className="w-4 h-4" />
              </button>
              {showWechatPopup && (
                <div
                  className="absolute right-0 mt-1 w-48 bg-card border border-border rounded-lg shadow-lg z-50 p-4 text-center"
                  onMouseEnter={handleWechatMouseEnter}
                  onMouseLeave={handleWechatMouseLeave}
                >
                  <div className="aspect-square w-full max-w-[160px] mx-auto bg-muted rounded flex items-center justify-center">
                    <div className="text-xs text-muted-foreground flex flex-col items-center gap-1">
                      <QrCode className="w-12 h-12 opacity-50" />
                      <span>{isZh ? "微信二维码" : "WeChat QR Code"}</span>
                      <span className="text-[10px] opacity-60">
                        {isZh ? "（预留）" : "(Placeholder)"}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {isZh ? "扫码关注公众号" : "Scan to follow"}
                  </div>
                </div>
              )}
            </div>
          )}
          {windowWidth >= 700 && (
            <div
              className="relative"
              onMouseEnter={handleQQMouseEnter}
              onMouseLeave={handleQQMouseLeave}
            >
              <button
                type="button"
                className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
                aria-label="QQ"
                title={isZh ? "QQ" : "QQ"}
              >
                <QQIcon className="w-4 h-4" />
              </button>
              {showQQPopup && (
                <div
                  className="absolute right-0 mt-1 w-48 bg-card border border-border rounded-lg shadow-lg z-50 p-4 text-center"
                  onMouseEnter={handleQQMouseEnter}
                  onMouseLeave={handleQQMouseLeave}
                >
                  <div className="aspect-square w-full max-w-[160px] mx-auto bg-muted rounded flex items-center justify-center">
                    <div className="text-xs text-muted-foreground flex flex-col items-center gap-1">
                      <QrCode className="w-12 h-12 opacity-50" />
                      <span>{isZh ? "QQ 二维码" : "QQ QR Code"}</span>
                      <span className="text-[10px] opacity-60">
                        {isZh ? "（预留）" : "(Placeholder)"}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-muted-foreground">
                    {isZh ? "扫码加群" : "Scan to join group"}
                  </div>
                </div>
              )}
            </div>
          )}
          {windowWidth >= 550 && (
            <button
              type="button"
              onClick={handleGithubClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="GitHub"
              title={isZh ? "访问 GitHub 组织" : "Visit GitHub organization"}
            >
              <GitHubIcon className="w-4 h-4" />
            </button>
          )}
          {windowWidth >= 900 && (
            <button
              type="button"
              onClick={handleBlueskyClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="Bluesky"
              title={isZh ? "访问 Bluesky 账号" : "Visit Bluesky account"}
            >
              <BlueskyIcon className="w-4 h-4" />
            </button>
          )}
          {windowWidth >= 900 && (
            <button
              type="button"
              onClick={handleMediumClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="Medium"
              title={isZh ? "访问 Medium 博客" : "Visit Medium blog"}
            >
              <MediumIcon size={16} />
            </button>
          )}
          {windowWidth >= 1000 && (
            <button
              type="button"
              onClick={handleDiscordClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="Discord"
              title={isZh ? "加入 Discord 社区" : "Join Discord community"}
            >
              <DiscordIcon size={16} />
            </button>
          )}
          {windowWidth >= 1000 && (
            <button
              type="button"
              onClick={handleTelegramClick}
              className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
              aria-label="Telegram"
              title={isZh ? "加入 Telegram 群组" : "Join Telegram group"}
            >
              <Send className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={toggleTheme}
            className="p-1.5 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
          <div
            className="relative"
            onMouseEnter={handleLangMouseEnter}
            onMouseLeave={handleLangMouseLeave}
          >
            <button
              type="button"
              className="px-3 py-1 rounded-lg border border-border hover:border-muted-foreground transition-colors cursor-pointer text-sm font-medium text-muted-foreground flex items-center gap-1"
            >
              <Globe className="w-3.5 h-3.5" />
              {isZh ? "CN" : "EN"}
              <ChevronDown className="w-3 h-3" />
            </button>
            {showLangDropdown && (
              <div
                className="absolute right-0 mt-1 w-24 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden"
                onMouseEnter={handleLangMouseEnter}
                onMouseLeave={handleLangMouseLeave}
              >
                <button
                  type="button"
                  onClick={() => {
                    setLocale("cn");
                    setShowLangDropdown(false);
                  }}
                  className="block w-full text-left px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  中文
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLocale("en");
                    setShowLangDropdown(false);
                  }}
                  className="block w-full text-left px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                >
                  English
                </button>
              </div>
            )}
          </div>
          {/* User avatar with dropdown menu */}
          {username && (
            <div
              className="relative"
              onMouseEnter={handleUserMouseEnter}
              onMouseLeave={handleUserMouseLeave}
            >
              <button
                type="button"
                className="w-8 h-8 rounded-full bg-muted border border-border hover:border-muted-foreground transition-colors cursor-pointer flex items-center justify-center overflow-hidden"
                aria-label="User menu"
                title={username}
              >
                <User className="w-4 h-4 text-muted-foreground" />
              </button>
              {showUserDropdown && (
                <div
                  className="absolute right-0 mt-1 w-40 bg-card border border-border rounded-lg shadow-lg z-50 overflow-hidden"
                  onMouseEnter={handleUserMouseEnter}
                  onMouseLeave={handleUserMouseLeave}
                >
                  <div className="px-3 py-2 border-b border-border">
                    <p className="text-xs font-medium text-foreground truncate">
                      {username}
                    </p>
                    <p className="text-[10px] text-muted-foreground">
                      {isZh ? "已登录" : "Logged in"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    {isZh ? "退出登录" : "Sign out"}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
