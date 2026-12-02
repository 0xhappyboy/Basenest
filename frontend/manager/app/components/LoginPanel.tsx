"use client";
import { useState, useRef, useEffect } from "react";
import { useI18n } from "../providers/I18nProvider";
import { useTheme } from "../providers/ThemeProvider";
import {
  Eye,
  EyeOff,
  User,
  Lock,
  Mail,
  ArrowRight,
  Moon,
  Sun,
  Globe,
  ChevronDown,
} from "lucide-react";
import { post } from "../api/client";
import { API_PATHS } from "../api/paths";
interface LoginPanelProps {
  onLogin: (token: string, username: string) => void;
}
type TabType = "login" | "register";
interface AuthResponse {
  code: number;
  message: string;
  token?: string;
  userId?: number;
  username?: string;
}
export default function LoginPanel({ onLogin }: LoginPanelProps) {
  const { locale, setLocale } = useI18n();
  const { theme, toggleTheme } = useTheme();
  const isCn = locale === "cn";
  const [activeTab, setActiveTab] = useState<TabType>("login");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  // Language dropdown state
  const [showLangDropdown, setShowLangDropdown] = useState(false);
  const dropdownTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  // Login form state
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  // Register form state
  const [registerUsername, setRegisterUsername] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerConfirmPassword, setRegisterConfirmPassword] = useState("");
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
  const handleLogin = async () => {
    if (!loginUsername || !loginPassword) return;
    setIsLoading(true);
    setErrorMessage("");
    try {
      const result = await post<AuthResponse>(API_PATHS.auth.login, {
        username: loginUsername,
        password: loginPassword,
      });
      if (result && result.code === 200 && result.token) {
        // Save token to localStorage for persistent login
        localStorage.setItem("auth_token", result.token);
        localStorage.setItem("auth_username", result.username || loginUsername);
        onLogin(result.token, result.username || loginUsername);
      } else {
        setErrorMessage(
          result?.message || (isCn ? "登录失败" : "Login failed"),
        );
      }
    } catch (error) {
      setErrorMessage(
        isCn ? "网络错误，请稍后重试" : "Network error, please try again",
      );
    } finally {
      setIsLoading(false);
    }
  };
  const handleRegister = async () => {
    if (
      !registerUsername ||
      !registerEmail ||
      !registerPassword ||
      !registerConfirmPassword
    )
      return;
    if (registerPassword !== registerConfirmPassword) return;
    setIsLoading(true);
    setErrorMessage("");
    try {
      const result = await post<AuthResponse>(API_PATHS.auth.register, {
        username: registerUsername,
        password: registerPassword,
        email: registerEmail,
      });
      if (result && result.code === 200 && result.token) {
        // Save token to localStorage for persistent login
        localStorage.setItem("auth_token", result.token);
        localStorage.setItem(
          "auth_username",
          result.username || registerUsername,
        );
        onLogin(result.token, result.username || registerUsername);
      } else {
        setErrorMessage(
          result?.message || (isCn ? "注册失败" : "Register failed"),
        );
      }
    } catch (error) {
      setErrorMessage(
        isCn ? "网络错误，请稍后重试" : "Network error, please try again",
      );
    } finally {
      setIsLoading(false);
    }
  };
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      if (activeTab === "login") {
        handleLogin();
      } else {
        handleRegister();
      }
    }
  };
  const isLoginValid =
    loginUsername.trim() !== "" && loginPassword.trim() !== "";
  const isRegisterValid =
    registerUsername.trim() !== "" &&
    registerEmail.trim() !== "" &&
    registerPassword.trim() !== "" &&
    registerConfirmPassword.trim() !== "" &&
    registerPassword === registerConfirmPassword;
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 relative">
      {/* Top-right controls: theme toggle & language switcher */}
      <div className="absolute top-4 right-4 flex items-center gap-2.5 z-50">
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
            {isCn ? "CN" : "EN"}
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
      </div>
      <div className="w-full max-w-md">
        {/* Logo & Title */}
        <div className="flex flex-col items-center mb-8">
          <img
            src="/logo.jpeg"
            alt="Logo"
            className="w-14 h-14 rounded-xl object-cover mb-4 shadow-lg"
          />
          <h1 className="text-xl font-bold text-foreground">
            {isCn
              ? "Basenest Saas 管理系统"
              : "Basenest SaaS Management System"}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {isCn
              ? "欢迎回来，请登录您的账号"
              : "Welcome back, please sign in to your account"}
          </p>
        </div>
        {/* Card */}
        <div className="bg-card border border-border rounded-xl shadow-lg overflow-hidden">
          {/* Tab Buttons */}
          <div className="flex border-b border-border">
            <button
              type="button"
              onClick={() => {
                setActiveTab("login");
                setErrorMessage("");
              }}
              className={`flex-1 py-3 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === "login"
                  ? "text-foreground border-b-2 border-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {isCn ? "登录" : "Sign In"}
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab("register");
                setErrorMessage("");
              }}
              className={`flex-1 py-3 text-sm font-medium transition-colors cursor-pointer ${
                activeTab === "register"
                  ? "text-foreground border-b-2 border-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {isCn ? "注册" : "Sign Up"}
            </button>
          </div>
          {/* Form Content */}
          <div className="p-6 space-y-4">
            {/* Error Message */}
            {errorMessage && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 text-xs text-center">
                {errorMessage}
              </div>
            )}
            {activeTab === "login" ? (
              <>
                {/* Username */}
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    {isCn ? "用户名" : "Username"}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={isCn ? "请输入用户名" : "Enter username"}
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-muted/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 focus:border-foreground/30 transition-colors"
                    />
                  </div>
                </div>
                {/* Password */}
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    {isCn ? "密码" : "Password"}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={isCn ? "请输入密码" : "Enter password"}
                      className="w-full pl-9 pr-10 py-2.5 text-sm bg-muted/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 focus:border-foreground/30 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                {/* Submit */}
                <button
                  type="button"
                  onClick={handleLogin}
                  disabled={!isLoginValid || isLoading}
                  className={`w-full py-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                    isLoginValid && !isLoading
                      ? "bg-foreground text-background hover:bg-foreground/90 cursor-pointer"
                      : "bg-muted text-muted-foreground cursor-not-allowed"
                  }`}
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
                  ) : (
                    <>
                      {isCn ? "登录" : "Sign In"}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </>
            ) : (
              <>
                {/* Username */}
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    {isCn ? "用户名" : "Username"}
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={registerUsername}
                      onChange={(e) => setRegisterUsername(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={isCn ? "请输入用户名" : "Enter username"}
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-muted/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 focus:border-foreground/30 transition-colors"
                    />
                  </div>
                </div>
                {/* Email */}
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    {isCn ? "邮箱" : "Email"}
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="email"
                      value={registerEmail}
                      onChange={(e) => setRegisterEmail(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={isCn ? "请输入邮箱" : "Enter email"}
                      className="w-full pl-9 pr-3 py-2.5 text-sm bg-muted/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 focus:border-foreground/30 transition-colors"
                    />
                  </div>
                </div>
                {/* Password */}
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    {isCn ? "密码" : "Password"}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={registerPassword}
                      onChange={(e) => setRegisterPassword(e.target.value)}
                      onKeyDown={handleKeyDown}
                      placeholder={isCn ? "请输入密码" : "Enter password"}
                      className="w-full pl-9 pr-10 py-2.5 text-sm bg-muted/50 border border-border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 focus:ring-foreground/20 focus:border-foreground/30 transition-colors"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                {/* Confirm Password */}
                <div>
                  <label className="block text-xs font-medium text-muted-foreground mb-1.5">
                    {isCn ? "确认密码" : "Confirm Password"}
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={registerConfirmPassword}
                      onChange={(e) =>
                        setRegisterConfirmPassword(e.target.value)
                      }
                      onKeyDown={handleKeyDown}
                      placeholder={isCn ? "请再次输入密码" : "Confirm password"}
                      className={`w-full pl-9 pr-3 py-2.5 text-sm bg-muted/50 border rounded-lg text-foreground placeholder:text-muted-foreground/50 focus:outline-none focus:ring-1 transition-colors ${
                        registerConfirmPassword &&
                        registerPassword !== registerConfirmPassword
                          ? "border-red-400 focus:ring-red-400/20 focus:border-red-400/30"
                          : "border-border focus:ring-foreground/20 focus:border-foreground/30"
                      }`}
                    />
                  </div>
                  {registerConfirmPassword &&
                    registerPassword !== registerConfirmPassword && (
                      <p className="text-xs text-red-400 mt-1">
                        {isCn ? "密码不匹配" : "Passwords do not match"}
                      </p>
                    )}
                </div>
                {/* Submit */}
                <button
                  type="button"
                  onClick={handleRegister}
                  disabled={!isRegisterValid || isLoading}
                  className={`w-full py-2.5 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 ${
                    isRegisterValid && !isLoading
                      ? "bg-foreground text-background hover:bg-foreground/90 cursor-pointer"
                      : "bg-muted text-muted-foreground cursor-not-allowed"
                  }`}
                >
                  {isLoading ? (
                    <div className="w-4 h-4 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
                  ) : (
                    <>
                      {isCn ? "注册" : "Sign Up"}
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </>
            )}
            {/* Switch Tab Hint */}
            <div className="text-center pt-2">
              <span className="text-xs text-muted-foreground">
                {activeTab === "login"
                  ? isCn
                    ? "还没有账号？"
                    : "Don't have an account?"
                  : isCn
                    ? "已有账号？"
                    : "Already have an account?"}
              </span>
              <button
                type="button"
                onClick={() => {
                  setActiveTab(activeTab === "login" ? "register" : "login");
                  setErrorMessage("");
                }}
                className="ml-1 text-xs text-foreground font-medium hover:underline cursor-pointer"
              >
                {activeTab === "login"
                  ? isCn
                    ? "立即注册"
                    : "Sign up"
                  : isCn
                    ? "立即登录"
                    : "Sign in"}
              </button>
            </div>
          </div>
        </div>
        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-[10px] text-muted-foreground">
            © {new Date().getFullYear()} Basenest SaaS Management System ·
            Apache-2.0
          </p>
        </div>
      </div>
    </div>
  );
}
