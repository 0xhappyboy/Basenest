"use client";
import { useEffect, useState } from "react";
import { AlertTriangle, HelpCircle, XCircle } from "lucide-react";
export type ConfirmType = "info" | "warning" | "danger";
interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  titleEn?: string;
  message: string;
  messageEn?: string;
  type?: ConfirmType;
  confirmText?: string;
  confirmTextEn?: string;
  cancelText?: string;
  cancelTextEn?: string;
  loading?: boolean;
}
type ConfirmDialogOptions = Omit<
  ConfirmDialogProps,
  "open" | "onClose" | "onConfirm"
>;
export default function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  titleEn,
  message,
  messageEn,
  type = "info",
  confirmText,
  confirmTextEn,
  cancelText,
  cancelTextEn,
  loading = false,
}: ConfirmDialogProps) {
  const [confirming, setConfirming] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setConfirming(false);
      setIsVisible(true);
      setIsAnimating(true);
    } else {
      setIsAnimating(false);
      const timer = setTimeout(() => setIsVisible(false), 500);
      return () => clearTimeout(timer);
    }
  }, [open]);
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open && !confirming && !loading) {
        // eslint-disable-next-line react-hooks/immutability
        handleClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open, confirming, loading]);
  if (!isVisible) return null;
  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose();
    }, 500);
  };
  const handleConfirm = async () => {
    setConfirming(true);
    try {
      await onConfirm();
      handleClose();
    } finally {
      setConfirming(false);
    }
  };
  const getIcon = () => {
    const iconClass = "w-5 h-5";
    switch (type) {
      case "danger":
        return <XCircle className={`${iconClass} text-red-500`} />;
      case "warning":
        return <AlertTriangle className={`${iconClass} text-yellow-500`} />;
      default:
        return <HelpCircle className={`${iconClass} text-blue-500`} />;
    }
  };
  const getConfirmButtonClass = () => {
    const base =
      "px-3 py-1.5 text-xs font-medium rounded-lg transition-colors disabled:opacity-50";
    switch (type) {
      case "danger":
        return `${base} bg-red-500 text-white hover:bg-red-600`;
      case "warning":
        return `${base} bg-yellow-500 text-white hover:bg-yellow-600`;
      default:
        return `${base} bg-foreground text-background hover:bg-foreground/90`;
    }
  };
  const isLoading = confirming || loading;
  return (
    <div
      className={`fixed inset-0 z-[60] flex items-center justify-center transition-opacity duration-500 ${
        isAnimating ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className="absolute inset-0 bg-black/40"
        onClick={() => !isLoading && handleClose()}
      />
      <div
        className={`relative bg-background border border-border rounded-xl shadow-xl w-full max-w-xs mx-4 transition-all duration-500 ${
          isAnimating ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
      >
        <div className="p-5">
          <div className="flex items-start gap-3">
            <div className="shrink-0 mt-0.5">{getIcon()}</div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-semibold text-foreground">{title}</h3>
              {titleEn && (
                <p className="text-[10px] text-muted-foreground mt-0.5">
                  {titleEn}
                </p>
              )}
              <p className="text-xs text-muted-foreground mt-1.5 leading-relaxed">
                {message}
              </p>
              {messageEn && (
                <p className="text-[10px] text-muted-foreground/70 mt-1">
                  {messageEn}
                </p>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-border">
          <button
            onClick={handleClose}
            disabled={isLoading}
            className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors disabled:opacity-50"
          >
            {cancelText || "Cancel"}
          </button>
          <button
            onClick={handleConfirm}
            disabled={isLoading}
            className={getConfirmButtonClass()}
          >
            {isLoading ? "Processing..." : confirmText || "Confirm"}
          </button>
        </div>
      </div>
    </div>
  );
}
interface ConfirmDialogState {
  open: boolean;
  props: ConfirmDialogOptions | null;
  resolve: ((value: boolean) => void) | null;
}
// Hook for easy usage
export function useConfirmDialog() {
  const [state, setState] = useState<ConfirmDialogState>({
    open: false,
    props: null,
    resolve: null,
  });
  const confirm = (props: ConfirmDialogOptions): Promise<boolean> => {
    return new Promise((resolve) => {
      setState({ open: true, props, resolve });
    });
  };
  const handleConfirm = async () => {
    state.resolve?.(true);
  };
  const handleClose = () => {
    state.resolve?.(false);
    setState({ open: false, props: null, resolve: null });
  };
  const dialog = state.props ? (
    <ConfirmDialog
      open={state.open}
      onClose={handleClose}
      onConfirm={handleConfirm}
      {...state.props}
    />
  ) : null;
  return { confirm, dialog };
}
