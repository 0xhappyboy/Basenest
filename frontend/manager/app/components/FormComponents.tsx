"use client";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronLeft, ChevronRight, X, Check } from "lucide-react";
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
/* ----- Calendar Picker ----- */
interface CalendarPickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  placeholderEn?: string;
  disabled?: boolean;
  width?: string;
}
export function CalendarPicker({
  value,
  onChange,
  placeholder,
  placeholderEn,
  disabled = false,
  width = "w-40",
}: CalendarPickerProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(() => {
    if (value) return new Date(value);
    return new Date();
  });
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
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
  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
        width: 260,
      });
      if (value) setViewDate(new Date(value));
    }
    setIsOpen(!isOpen);
  };
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  };
  const handleSelectDay = (day: number) => {
    const year = viewDate.getFullYear();
    const month = viewDate.getMonth();
    const selected = new Date(year, month, day);
    const formatted = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    onChange(formatted);
    setIsOpen(false);
  };
  const prevMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };
  const nextMonth = () => {
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };
  const monthNames = isCn
    ? [
        "1月",
        "2月",
        "3月",
        "4月",
        "5月",
        "6月",
        "7月",
        "8月",
        "9月",
        "10月",
        "11月",
        "12月",
      ]
    : [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ];
  const weekDays = isCn
    ? ["日", "一", "二", "三", "四", "五", "六"]
    : ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
  const days = getDaysInMonth(viewDate);
  const selectedDate = value ? new Date(value) : null;
  const displayPlaceholder = isCn
    ? placeholder || "选择日期"
    : placeholderEn || placeholder || "Select date";
  const calendarContent = isOpen && (
    <div
      ref={dropdownRef}
      className="fixed z-[9999] bg-background border border-border rounded-md shadow-lg p-3"
      style={{
        top: `${dropdownPos.top}px`,
        left: `${dropdownPos.left}px`,
        width: `${dropdownPos.width}px`,
      }}
    >
      <div className="flex items-center justify-between mb-2">
        <button
          type="button"
          onClick={prevMonth}
          className="p-1 rounded hover:bg-muted transition-colors"
        >
          <ChevronLeft className="w-4 h-4 text-muted-foreground" />
        </button>
        <span className="text-sm font-medium text-foreground">
          {viewDate.getFullYear()} {monthNames[viewDate.getMonth()]}
        </span>
        <button
          type="button"
          onClick={nextMonth}
          className="p-1 rounded hover:bg-muted transition-colors"
        >
          <ChevronRight className="w-4 h-4 text-muted-foreground" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 mb-1">
        {weekDays.map((day, i) => (
          <div
            key={i}
            className="text-center text-[10px] text-muted-foreground py-1"
          >
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, i) => (
          <button
            key={i}
            type="button"
            disabled={day === null}
            onClick={() => day !== null && handleSelectDay(day)}
            className={`h-7 text-xs rounded transition-colors ${
              day === null
                ? "cursor-default"
                : selectedDate &&
                    selectedDate.getDate() === day &&
                    selectedDate.getMonth() === viewDate.getMonth() &&
                    selectedDate.getFullYear() === viewDate.getFullYear()
                  ? "bg-foreground text-background font-medium"
                  : "hover:bg-muted text-foreground"
            }`}
          >
            {day}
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
        <span className={value ? "text-foreground" : "text-muted-foreground"}>
          {value || displayPlaceholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-muted-foreground transition-transform flex-shrink-0 ml-1 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {typeof document !== "undefined" &&
        createPortal(calendarContent, document.body)}
    </div>
  );
}
/* ----- Time Picker ----- */
interface TimePickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  placeholderEn?: string;
  disabled?: boolean;
  width?: string;
}
export function TimePicker({
  value,
  onChange,
  placeholder,
  placeholderEn,
  disabled = false,
  width = "w-32",
}: TimePickerProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const [dropdownPos, setDropdownPos] = useState({ top: 0, left: 0, width: 0 });
  const [tempHour, setTempHour] = useState("00");
  const [tempMinute, setTempMinute] = useState("00");
  useEffect(() => {
    if (value) {
      const parts = value.split(":");
      if (parts.length >= 2) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setTempHour(parts[0]);
        setTempMinute(parts[1]);
      }
    }
  }, [value]);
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
  const handleToggle = () => {
    if (disabled) return;
    if (!isOpen && containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      setDropdownPos({
        top: rect.bottom + window.scrollY + 4,
        left: rect.left + window.scrollX,
        width: 200,
      });
    }
    setIsOpen(!isOpen);
  };
  const handleConfirm = () => {
    onChange(`${tempHour}:${tempMinute}`);
    setIsOpen(false);
  };
  const hours = Array.from({ length: 24 }, (_, i) =>
    String(i).padStart(2, "0"),
  );
  const minutes = Array.from({ length: 60 }, (_, i) =>
    String(i).padStart(2, "0"),
  );
  const displayPlaceholder = isCn
    ? placeholder || "选择时间"
    : placeholderEn || placeholder || "Select time";
  const timeContent = isOpen && (
    <div
      ref={dropdownRef}
      className="fixed z-[9999] bg-background border border-border rounded-md shadow-lg p-3"
      style={{
        top: `${dropdownPos.top}px`,
        left: `${dropdownPos.left}px`,
        width: `${dropdownPos.width}px`,
      }}
    >
      <div className="flex gap-2 mb-3">
        <div className="flex-1">
          <label className="block text-[10px] text-muted-foreground mb-1">
            {isCn ? "时" : "Hour"}
          </label>
          <select
            value={tempHour}
            onChange={(e) => setTempHour(e.target.value)}
            className="w-full px-2 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none"
          >
            {hours.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
        <div className="flex-1">
          <label className="block text-[10px] text-muted-foreground mb-1">
            {isCn ? "分" : "Min"}
          </label>
          <select
            value={tempMinute}
            onChange={(e) => setTempMinute(e.target.value)}
            className="w-full px-2 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none"
          >
            {minutes.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </div>
      <button
        type="button"
        onClick={handleConfirm}
        className="w-full py-1.5 text-xs bg-foreground text-background rounded-md hover:opacity-90 transition-opacity"
      >
        {isCn ? "确定" : "OK"}
      </button>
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
        <span className={value ? "text-foreground" : "text-muted-foreground"}>
          {value || displayPlaceholder}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-muted-foreground transition-transform flex-shrink-0 ml-1 ${isOpen ? "rotate-180" : ""}`}
        />
      </button>
      {typeof document !== "undefined" &&
        createPortal(timeContent, document.body)}
    </div>
  );
}
/* ----- Date Range Picker ----- */
interface DateRangePickerProps {
  startValue: string;
  endValue: string;
  onStartChange: (value: string) => void;
  onEndChange: (value: string) => void;
  disabled?: boolean;
  width?: string;
}
export function DateRangePicker({
  startValue,
  endValue,
  onStartChange,
  onEndChange,
  disabled = false,
  width = "w-64",
}: DateRangePickerProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  return (
    <div className={`flex items-center gap-1.5 ${width}`}>
      <CalendarPicker
        value={startValue}
        onChange={onStartChange}
        placeholder={isCn ? "开始日期" : "Start"}
        placeholderEn="Start date"
        disabled={disabled}
        width="flex-1"
      />
      <span className="text-muted-foreground text-xs">-</span>
      <CalendarPicker
        value={endValue}
        onChange={onEndChange}
        placeholder={isCn ? "结束日期" : "End"}
        placeholderEn="End date"
        disabled={disabled}
        width="flex-1"
      />
    </div>
  );
}
/* ----- Switch Toggle ----- */
interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  size?: "sm" | "md";
}
export function Switch({
  checked,
  onChange,
  disabled = false,
  size = "md",
}: SwitchProps) {
  const sizeClasses = {
    sm: "w-8 h-4",
    md: "w-10 h-5",
  };
  const thumbSize = {
    sm: "w-3 h-3",
    md: "w-4 h-4",
  };
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => !disabled && onChange(!checked)}
      disabled={disabled}
      className={`relative inline-flex items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed ${sizeClasses[size]} ${checked ? "bg-foreground" : "bg-muted"}`}
    >
      <span
        className={`inline-block rounded-full bg-background transition-transform ${thumbSize[size]} ${checked ? (size === "sm" ? "translate-x-4" : "translate-x-5") : "translate-x-0.5"}`}
      />
    </button>
  );
}
/* ----- Checkbox ----- */
interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  labelEn?: string;
  disabled?: boolean;
}
export function Checkbox({
  checked,
  onChange,
  label,
  labelEn,
  disabled = false,
}: CheckboxProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const displayLabel = isCn ? label : labelEn || label;
  return (
    <label
      className={`flex items-center gap-2 cursor-pointer select-none ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
    >
      <button
        type="button"
        role="checkbox"
        aria-checked={checked}
        onClick={() => !disabled && onChange(!checked)}
        disabled={disabled}
        className={`w-4 h-4 rounded border flex items-center justify-center transition-colors focus:outline-none focus:ring-1 focus:ring-foreground/20 ${checked ? "bg-foreground border-foreground" : "bg-muted/50 border-border"}`}
      >
        {checked && <Check className="w-3 h-3 text-background" />}
      </button>
      {displayLabel && (
        <span className="text-xs text-foreground">{displayLabel}</span>
      )}
    </label>
  );
}
/* ----- Radio Group ----- */
interface RadioOption {
  value: string | number;
  label: string;
  labelEn?: string;
}
interface RadioGroupProps {
  value: string | number;
  onChange: (value: string) => void;
  options: RadioOption[];
  disabled?: boolean;
  direction?: "horizontal" | "vertical";
}
export function RadioGroup({
  value,
  onChange,
  options,
  disabled = false,
  direction = "horizontal",
}: RadioGroupProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  return (
    <div
      className={`flex gap-3 ${direction === "vertical" ? "flex-col" : "flex-wrap"}`}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className={`flex items-center gap-2 cursor-pointer select-none ${disabled ? "opacity-50 cursor-not-allowed" : ""}`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={String(value) === String(option.value)}
            onClick={() => !disabled && onChange(String(option.value))}
            disabled={disabled}
            className={`w-4 h-4 rounded-full border flex items-center justify-center transition-colors focus:outline-none focus:ring-1 focus:ring-foreground/20 ${String(value) === String(option.value) ? "border-foreground" : "border-border"}`}
          >
            {String(value) === String(option.value) && (
              <span className="w-2 h-2 rounded-full bg-foreground" />
            )}
          </button>
          <span className="text-xs text-foreground">
            {isCn ? option.label : option.labelEn || option.label}
          </span>
        </label>
      ))}
    </div>
  );
}
/* ----- Slider ----- */
interface SliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  disabled?: boolean;
  width?: string;
}
export function Slider({
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  disabled = false,
  width = "w-full",
}: SliderProps) {
  const percentage = ((value - min) / (max - min)) * 100;
  return (
    <div className={`flex items-center gap-2 ${width}`}>
      <input
        type="range"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        min={min}
        max={max}
        step={step}
        disabled={disabled}
        className="flex-1 h-1.5 bg-muted rounded-full appearance-none cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed slider-thumb"
        style={{
          background: `linear-gradient(to right, var(--foreground) 0%, var(--foreground) ${percentage}%, var(--muted) ${percentage}%, var(--muted) 100%)`,
        }}
      />
      <span className="text-xs text-foreground w-8 text-right">{value}</span>
      <style jsx>{`
        .slider-thumb::-webkit-slider-thumb {
          appearance: none;
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--background);
          border: 2px solid var(--foreground);
          cursor: pointer;
        }
        .slider-thumb::-moz-range-thumb {
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: var(--background);
          border: 2px solid var(--foreground);
          cursor: pointer;
        }
      `}</style>
    </div>
  );
}
/* ----- Tag Input ----- */
interface TagInputProps {
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  placeholderEn?: string;
  disabled?: boolean;
  width?: string;
}
export function TagInput({
  value,
  onChange,
  placeholder,
  placeholderEn,
  disabled = false,
  width = "w-full",
}: TagInputProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [inputValue, setInputValue] = useState("");
  const displayPlaceholder = isCn
    ? placeholder || "输入后按回车添加"
    : placeholderEn || placeholder || "Press enter to add";
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && inputValue.trim()) {
      e.preventDefault();
      if (!value.includes(inputValue.trim())) {
        onChange([...value, inputValue.trim()]);
      }
      setInputValue("");
    } else if (e.key === "Backspace" && !inputValue && value.length > 0) {
      onChange(value.slice(0, -1));
    }
  };
  const removeTag = (index: number) => {
    onChange(value.filter((_, i) => i !== index));
  };
  return (
    <div
      className={`flex flex-wrap items-center gap-1.5 px-2.5 py-1.5 bg-muted/50 border border-border rounded-md focus-within:ring-1 focus-within:ring-foreground/20 ${disabled ? "opacity-50 cursor-not-allowed" : ""} ${width}`}
    >
      {value.map((tag, index) => (
        <span
          key={index}
          className="flex items-center gap-1 px-2 py-0.5 text-xs bg-muted text-foreground rounded"
        >
          {tag}
          {!disabled && (
            <button
              type="button"
              onClick={() => removeTag(index)}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </span>
      ))}
      <input
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={value.length === 0 ? displayPlaceholder : ""}
        disabled={disabled}
        className="flex-1 min-w-20 px-1 py-0.5 text-xs bg-transparent border-0 focus:outline-none focus:ring-0 disabled:cursor-not-allowed"
      />
    </div>
  );
}
/* ----- Color Picker ----- */
interface ColorPickerProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  width?: string;
}
export function ColorPicker({
  value,
  onChange,
  disabled = false,
  width = "w-32",
}: ColorPickerProps) {
  return (
    <div className={`flex items-center gap-2 ${width}`}>
      <input
        type="color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-8 h-8 rounded border border-border cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed color-input"
      />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="flex-1 px-2 py-1.5 text-xs bg-muted/50 border border-border rounded-md focus:outline-none focus:ring-1 focus:ring-foreground/20 disabled:opacity-50 disabled:cursor-not-allowed"
      />
      <style jsx>{`
        .color-input::-webkit-color-swatch-wrapper {
          padding: 2px;
        }
        .color-input::-webkit-color-swatch {
          border: none;
          border-radius: 4px;
        }
        .color-input::-moz-color-swatch {
          border: none;
          border-radius: 4px;
        }
      `}</style>
    </div>
  );
}
/* ----- File Upload ----- */
interface FileUploadProps {
  onChange: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  width?: string;
}
export function FileUpload({
  onChange,
  accept,
  multiple = false,
  disabled = false,
  width = "w-full",
}: FileUploadProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const handleFiles = (files: FileList | null) => {
    if (!files) return;
    onChange(Array.from(files));
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (!disabled) handleFiles(e.dataTransfer.files);
  };
  return (
    <div
      className={`border-2 border-dashed rounded-md p-4 text-center transition-colors ${isDragging ? "border-foreground bg-muted/50" : "border-border"} ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:border-muted-foreground"} ${width}`}
      onClick={() => !disabled && inputRef.current?.click()}
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={(e) => handleFiles(e.target.files)}
        disabled={disabled}
        className="hidden"
      />
      <p className="text-xs text-muted-foreground">
        {isCn ? "点击或拖拽文件到此处" : "Click or drag files here"}
      </p>
      {accept && (
        <p className="text-[10px] text-muted-foreground/70 mt-1">{accept}</p>
      )}
    </div>
  );
}
/* ----- Rating Stars ----- */
interface RatingProps {
  value: number;
  onChange: (value: number) => void;
  max?: number;
  disabled?: boolean;
  size?: "sm" | "md";
}
export function Rating({
  value,
  onChange,
  max = 5,
  disabled = false,
  size = "md",
}: RatingProps) {
  const [hoverValue, setHoverValue] = useState(0);
  const starSize = size === "sm" ? "w-4 h-4" : "w-5 h-5";
  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: max }, (_, i) => i + 1).map((star) => (
        <button
          key={star}
          type="button"
          disabled={disabled}
          onClick={() => !disabled && onChange(star)}
          onMouseEnter={() => !disabled && setHoverValue(star)}
          onMouseLeave={() => !disabled && setHoverValue(0)}
          className={`transition-colors ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        >
          <svg
            className={`${starSize} ${(hoverValue || value) >= star ? "fill-yellow-400" : "fill-muted"}`}
            viewBox="0 0 24 24"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        </button>
      ))}
    </div>
  );
}
/* ----- Progress Bar ----- */
interface ProgressProps {
  value: number;
  max?: number;
  showPercentage?: boolean;
  color?: string;
  width?: string;
}
export function Progress({
  value,
  max = 100,
  showPercentage = false,
  color,
  width = "w-full",
}: ProgressProps) {
  const percentage = Math.min((value / max) * 100, 100);
  return (
    <div className={`flex items-center gap-2 ${width}`}>
      <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${percentage}%`,
            backgroundColor: color || "var(--foreground)",
          }}
        />
      </div>
      {showPercentage && (
        <span className="text-xs text-muted-foreground w-10 text-right">
          {percentage.toFixed(0)}%
        </span>
      )}
    </div>
  );
}
/* ----- Badge ----- */
interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "success" | "warning" | "error" | "info";
  size?: "sm" | "md";
}
export function Badge({
  children,
  variant = "default",
  size = "sm",
}: BadgeProps) {
  const variantClasses = {
    default: "bg-muted text-muted-foreground",
    success: "bg-green-500/10 text-green-500",
    warning: "bg-yellow-500/10 text-yellow-500",
    error: "bg-red-500/10 text-red-500",
    info: "bg-blue-500/10 text-blue-500",
  };
  const sizeClasses = {
    sm: "px-1.5 py-0.5 text-[10px]",
    md: "px-2 py-1 text-xs",
  };
  return (
    <span
      className={`inline-flex items-center font-medium rounded-full ${variantClasses[variant]} ${sizeClasses[size]}`}
    >
      {children}
    </span>
  );
}
/* ----- Avatar ----- */
interface AvatarProps {
  src?: string;
  name?: string;
  size?: "sm" | "md" | "lg";
}
export function Avatar({ src, name, size = "md" }: AvatarProps) {
  const sizeClasses = {
    sm: "w-6 h-6 text-xs",
    md: "w-8 h-8 text-sm",
    lg: "w-12 h-12 text-lg",
  };
  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
  };
  if (src) {
    return (
      <img
        src={src}
        alt={name || "avatar"}
        className={`rounded-full object-cover ${sizeClasses[size]}`}
      />
    );
  }
  return (
    <div
      className={`rounded-full bg-muted flex items-center justify-center font-medium text-muted-foreground ${sizeClasses[size]}`}
    >
      {name ? getInitials(name) : "?"}
    </div>
  );
}
/* ----- Tooltip ----- */
interface TooltipProps {
  content: string;
  children: React.ReactNode;
  position?: "top" | "bottom" | "left" | "right";
}
export function Tooltip({ content, children, position = "top" }: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const positionClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-2",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-2",
    left: "right-full top-1/2 -translate-y-1/2 mr-2",
    right: "left-full top-1/2 -translate-y-1/2 ml-2",
  };
  return (
    <div
      className="relative inline-block"
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <div
          className={`absolute z-50 px-2 py-1 text-xs text-background bg-foreground rounded whitespace-nowrap pointer-events-none ${positionClasses[position]}`}
        >
          {content}
        </div>
      )}
    </div>
  );
}
/* ----- Divider ----- */
interface DividerProps {
  text?: string;
  textEn?: string;
  direction?: "horizontal" | "vertical";
}
export function Divider({
  text,
  textEn,
  direction = "horizontal",
}: DividerProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const displayText = isCn ? text : textEn || text;
  if (direction === "vertical") {
    return <div className="inline-block h-full w-px bg-border mx-2" />;
  }
  if (!displayText) {
    return <hr className="border-border" />;
  }
  return (
    <div className="flex items-center gap-3 my-4">
      <div className="flex-1 h-px bg-border" />
      <span className="text-xs text-muted-foreground">{displayText}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
}
/* ----- Alert ----- */
interface AlertProps {
  children: React.ReactNode;
  variant?: "info" | "success" | "warning" | "error";
  onClose?: () => void;
}
export function Alert({ children, variant = "info", onClose }: AlertProps) {
  const variantClasses = {
    info: "bg-blue-500/10 border-blue-500/20 text-blue-600 dark:text-blue-400",
    success:
      "bg-green-500/10 border-green-500/20 text-green-600 dark:text-green-400",
    warning:
      "bg-yellow-500/10 border-yellow-500/20 text-yellow-600 dark:text-yellow-400",
    error: "bg-red-500/10 border-red-500/20 text-red-600 dark:text-red-400",
  };
  return (
    <div
      className={`flex items-start gap-2 p-3 rounded-lg border ${variantClasses[variant]}`}
    >
      <div className="flex-1 text-xs">{children}</div>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}
/* ----- Skeleton Loader ----- */
interface SkeletonProps {
  width?: string;
  height?: string;
  className?: string;
}
export function Skeleton({
  width = "w-full",
  height = "h-4",
  className = "",
}: SkeletonProps) {
  return (
    <div
      className={`animate-pulse bg-muted rounded ${width} ${height} ${className}`}
    />
  );
}
/* ----- Spinner ----- */
interface SpinnerProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}
export function Spinner({ size = "md", className = "" }: SpinnerProps) {
  const sizeClasses = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-8 h-8",
  };
  return (
    <div
      className={`border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin ${sizeClasses[size]} ${className}`}
    />
  );
}
/* ----- Empty State ----- */
interface EmptyStateProps {
  title?: string;
  titleEn?: string;
  description?: string;
  descriptionEn?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}
export function EmptyState({
  title,
  titleEn,
  description,
  descriptionEn,
  icon,
  action,
}: EmptyStateProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const displayTitle = isCn ? title : titleEn || title;
  const displayDescription = isCn ? description : descriptionEn || description;
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
      {icon && <div className="mb-4 text-muted-foreground/50">{icon}</div>}
      {displayTitle && (
        <h3 className="text-sm font-medium text-foreground mb-1">
          {displayTitle}
        </h3>
      )}
      {displayDescription && (
        <p className="text-xs text-muted-foreground mb-4">
          {displayDescription}
        </p>
      )}
      {action}
    </div>
  );
}
