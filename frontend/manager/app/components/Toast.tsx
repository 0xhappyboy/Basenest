"use client";
import { useEffect, useState, useCallback } from "react";
import { CheckCircle, XCircle, AlertTriangle, Info, X } from "lucide-react";
export type ToastType = "success" | "error" | "warning" | "info";
export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  message?: string;
  duration?: number;
}
interface ToastContainerProps {
  toasts: ToastItem[];
  onRemove: (id: string) => void;
}
const ToastContainer = ({ toasts, onRemove }: ToastContainerProps) => {
  return (
    <div className="fixed top-4 right-4 z-[70] flex flex-col gap-2 w-72">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
};
interface ToastItemProps {
  toast: ToastItem;
  onRemove: (id: string) => void;
}
const ToastItem = ({ toast, onRemove }: ToastItemProps) => {
  const [isExiting, setIsExiting] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    // Trigger enter animation
    const enterTimer = setTimeout(() => setIsVisible(true), 10);
    const duration = toast.duration ?? 3000;
    const exitTimer = setTimeout(() => {
      setIsExiting(true);
      setTimeout(() => onRemove(toast.id), 500);
    }, duration);
    return () => {
      clearTimeout(enterTimer);
      clearTimeout(exitTimer);
    };
  }, [toast.id, toast.duration, onRemove]);
  const handleClose = () => {
    setIsExiting(true);
    setTimeout(() => onRemove(toast.id), 500);
  };
  const getIcon = () => {
    const iconClass = "w-4 h-4";
    switch (toast.type) {
      case "success":
        return <CheckCircle className={`${iconClass} text-green-500`} />;
      case "error":
        return <XCircle className={`${iconClass} text-red-500`} />;
      case "warning":
        return <AlertTriangle className={`${iconClass} text-yellow-500`} />;
      default:
        return <Info className={`${iconClass} text-blue-500`} />;
    }
  };
  const getBorderClass = () => {
    switch (toast.type) {
      case "success":
        return "border-l-green-500";
      case "error":
        return "border-l-red-500";
      case "warning":
        return "border-l-yellow-500";
      default:
        return "border-l-blue-500";
    }
  };
  return (
    <div
      className={`bg-background border border-border border-l-4 ${getBorderClass()} rounded-lg shadow-md p-3 flex items-start gap-2.5 transition-all duration-500 ${
        isExiting
          ? "opacity-0 translate-x-full"
          : isVisible
            ? "opacity-100 translate-x-0"
            : "opacity-0 translate-x-full"
      }`}
    >
      <div className="shrink-0 mt-0.5">{getIcon()}</div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-foreground leading-tight">
          {toast.title}
        </p>
        {toast.message && (
          <p className="text-[10px] text-muted-foreground mt-0.5 leading-tight">
            {toast.message}
          </p>
        )}
      </div>
      <button
        onClick={handleClose}
        className="shrink-0 p-0.5 rounded hover:bg-muted transition-colors"
      >
        <X className="w-3 h-3 text-muted-foreground" />
      </button>
    </div>
  );
};
// Toast manager hook
let toastId = 0;
export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  const show = useCallback(
    (type: ToastType, title: string, message?: string, duration?: number) => {
      const id = `toast-${++toastId}`;
      setToasts((prev) => [...prev, { id, type, title, message, duration }]);
    },
    [],
  );
  const success = useCallback(
    (title: string, message?: string, duration?: number) => {
      show("success", title, message, duration);
    },
    [show],
  );
  const error = useCallback(
    (title: string, message?: string, duration?: number) => {
      show("error", title, message, duration ?? 5000);
    },
    [show],
  );
  const warning = useCallback(
    (title: string, message?: string, duration?: number) => {
      show("warning", title, message, duration);
    },
    [show],
  );
  const info = useCallback(
    (title: string, message?: string, duration?: number) => {
      show("info", title, message, duration);
    },
    [show],
  );
  const toastContainer = (
    <ToastContainer toasts={toasts} onRemove={removeToast} />
  );
  return { success, error, warning, info, toastContainer };
}
// Standalone toast container for global usage
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);
  const show = useCallback(
    (type: ToastType, title: string, message?: string, duration?: number) => {
      const id = `toast-${++toastId}`;
      setToasts((prev) => [...prev, { id, type, title, message, duration }]);
    },
    [],
  );
  // Expose global toast methods
  useEffect(() => {
    (window as unknown as { __toast: unknown }).__toast = {
      success: (t: string, m?: string, d?: number) => show("success", t, m, d),
      error: (t: string, m?: string, d?: number) =>
        show("error", t, m, d ?? 5000),
      warning: (t: string, m?: string, d?: number) => show("warning", t, m, d),
      info: (t: string, m?: string, d?: number) => show("info", t, m, d),
    };
  }, [show]);
  return (
    <>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
// Global toast helper for non-React contexts
export const toast = {
  success: (title: string, message?: string, duration?: number) => {
    const w = window as unknown as {
      __toast?: { success: (t: string, m?: string, d?: number) => void };
    };
    w.__toast?.success(title, message, duration);
  },
  error: (title: string, message?: string, duration?: number) => {
    const w = window as unknown as {
      __toast?: { error: (t: string, m?: string, d?: number) => void };
    };
    w.__toast?.error(title, message, duration);
  },
  warning: (title: string, message?: string, duration?: number) => {
    const w = window as unknown as {
      __toast?: { warning: (t: string, m?: string, d?: number) => void };
    };
    w.__toast?.warning(title, message, duration);
  },
  info: (title: string, message?: string, duration?: number) => {
    const w = window as unknown as {
      __toast?: { info: (t: string, m?: string, d?: number) => void };
    };
    w.__toast?.info(title, message, duration);
  },
};
