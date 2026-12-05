"use client";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronDown } from "lucide-react";
import { useI18n } from "../providers/I18nProvider";
/* ----- Shared option type ----- */
export interface SelectOption {
  value: string | number;
  label: string;
  labelEn?: string;
}
/* ----- Text Input ----- */
interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  placeholderEn?: string;
  disabled?: boolean;
  width?: string;
  onKeyDown?: (e: React.KeyboardEvent) => void;
}
export function TextInput({
  value,
  onChange,
  placeholder,
  placeholderEn,
  disabled = false,
  width = "w-40",
  onKeyDown,
}: TextInputProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const displayPlaceholder = isCn
    ? placeholder || ""
    : placeholderEn || placeholder || "";
  return (
    <input
      type="text"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      placeholder={displayPlaceholder}
      disabled={disabled}
      className={`px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed ${width}`}
    />
  );
}
/* ----- Number Input ----- */
interface NumberInputProps {
  value: string | number;
  onChange: (value: string) => void;
  placeholder?: string;
  placeholderEn?: string;
  disabled?: boolean;
  width?: string;
}
export function NumberInput({
  value,
  onChange,
  placeholder,
  placeholderEn,
  disabled = false,
  width = "w-full",
}: NumberInputProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const displayPlaceholder = isCn
    ? placeholder || ""
    : placeholderEn || placeholder || "";
  return (
    <input
      type="number"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={displayPlaceholder}
      disabled={disabled}
      className={`px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed ${width}`}
    />
  );
}
/* ----- Password Input ----- */
interface PasswordInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  placeholderEn?: string;
  disabled?: boolean;
  width?: string;
}
export function PasswordInput({
  value,
  onChange,
  placeholder,
  placeholderEn,
  disabled = false,
  width = "w-full",
}: PasswordInputProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const displayPlaceholder = isCn
    ? placeholder || ""
    : placeholderEn || placeholder || "";
  return (
    <input
      type="password"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={displayPlaceholder}
      disabled={disabled}
      className={`px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed ${width}`}
    />
  );
}
/* ----- DateTime Input ----- */
interface DateTimeInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  width?: string;
}
export function DateTimeInput({
  value,
  onChange,
  disabled = false,
  width = "w-full",
}: DateTimeInputProps) {
  return (
    <input
      type="datetime-local"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed ${width}`}
    />
  );
}
/* ----- Textarea ----- */
interface TextareaInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  placeholderEn?: string;
  rows?: number;
  disabled?: boolean;
  width?: string;
}
export function TextareaInput({
  value,
  onChange,
  placeholder,
  placeholderEn,
  rows = 3,
  disabled = false,
  width = "w-full",
}: TextareaInputProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const displayPlaceholder = isCn
    ? placeholder || ""
    : placeholderEn || placeholder || "";
  return (
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={displayPlaceholder}
      rows={rows}
      disabled={disabled}
      className={`px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed resize-none ${width}`}
    />
  );
}
/* ----- Select Dropdown ----- */
interface SelectDropdownProps {
  value: string | number;
  onChange: (value: string) => void;
  options: SelectOption[];
  placeholder: string;
  placeholderEn?: string;
  disabled?: boolean;
  width?: string;
}
export function SelectDropdown({
  value,
  onChange,
  options,
  placeholder,
  placeholderEn,
  disabled = false,
  width = "w-32",
}: SelectDropdownProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [isOpen, setIsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);
  useEffect(() => {
    if (isOpen) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setIsVisible(true);
    } else {
      const timer = setTimeout(() => setIsVisible(false), 200);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);
  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
        width: rect.width,
      });
    }
    setIsOpen(!isOpen);
  };
  const selectedOption = options.find((o) => String(o.value) === String(value));
  const displayPlaceholder = isCn ? placeholder : placeholderEn || placeholder;
  const dropdownContent = isOpen && (
    <div
      ref={dropdownRef}
      className={`fixed z-[9999] bg-background border border-border rounded-md shadow-lg overflow-hidden transition-all duration-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-1"}`}
      style={{
        top: `${dropdownPos.top}px`,
        left: `${dropdownPos.left}px`,
        width: `${dropdownPos.width}px`,
      }}
    >
      <div className="max-h-40 overflow-y-auto custom-scrollbar">
        <button
          type="button"
          onClick={() => {
            onChange("");
            setIsOpen(false);
          }}
          className={`w-full px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted ${!value ? "bg-muted text-foreground" : "text-muted-foreground"}`}
        >
          {displayPlaceholder}
        </button>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            onClick={() => {
              onChange(String(option.value));
              setIsOpen(false);
            }}
            className={`w-full px-2.5 py-1.5 text-left text-xs transition-colors hover:bg-muted ${String(value) === String(option.value) ? "bg-muted text-foreground" : "text-muted-foreground"}`}
          >
            {isCn ? option.label : option.labelEn || option.label}
          </button>
        ))}
      </div>
    </div>
  );
  return (
    <div className={`relative ${width}`} ref={containerRef}>
      <button
        type="button"
        onClick={handleToggle}
        disabled={disabled}
        className="w-full flex items-center justify-between px-2.5 py-1.5 text-xs bg-muted/50 border border-border rounded-md hover:bg-muted transition-colors focus:outline-none focus:ring-1 focus:ring-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <span
          className={`truncate ${selectedOption ? "text-foreground" : "text-muted-foreground"}`}
        >
          {selectedOption
            ? isCn
              ? selectedOption.label
              : selectedOption.labelEn || selectedOption.label
            : displayPlaceholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-muted-foreground transition-transform flex-shrink-0 ml-1 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {typeof document !== "undefined" &&
        createPortal(dropdownContent, document.body)}
      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 5px;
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
      `}</style>
    </div>
  );
}
/* ----- Form Field Wrapper ----- */
interface FormFieldProps {
  label: string;
  labelEn: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}
export function FormField({
  label,
  labelEn,
  required = false,
  error,
  children,
}: FormFieldProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const displayLabel = isCn ? label : labelEn || label;
  return (
    <div>
      <label className="block text-xs font-medium text-muted-foreground mb-1">
        {displayLabel}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}
