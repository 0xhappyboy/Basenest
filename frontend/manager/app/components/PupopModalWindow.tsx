"use client";
import { useEffect, useRef, useState } from "react";
import { X, Download, Upload, FileSpreadsheet } from "lucide-react";
import { useI18n } from "../providers/I18nProvider";
import {
  TextInput,
  NumberInput,
  PasswordInput,
  DateTimeInput,
  TextareaInput,
  SelectDropdown,
  FormField,
} from "./FormComponents";
export interface FieldDef {
  key: string;
  label: string;
  labelEn: string;
  type?: "text" | "number" | "select" | "textarea" | "password" | "datetime";
  required?: boolean;
  options?: { value: string | number; label: string; labelEn: string }[];
  placeholder?: string;
  placeholderEn?: string;
  disabled?: boolean;
  hidden?: boolean;
}
interface PupopModalWindowProps {
  open: boolean;
  onClose: () => void;
  title: string;
  titleEn: string;
  fields: FieldDef[];
  initialValues?: object;
  onSubmit: (values: Record<string, unknown>) => Promise<boolean> | boolean;
  submitText?: string;
  submitTextEn?: string;
  width?: string;
  showImport?: boolean;
  importColumns?: { key: string; label: string; example: string }[];
  onImport?: (rows: Record<string, string>[]) => Promise<boolean> | boolean;
  children?: React.ReactNode;
  headerContent?: React.ReactNode;
}
export default function PupopModalWindow({
  open,
  onClose,
  title,
  titleEn,
  fields,
  initialValues,
  onSubmit,
  submitText,
  submitTextEn,
  width = "max-w-2xl",
  showImport = false,
  importColumns = [],
  onImport,
  children,
  headerContent,
}: PupopModalWindowProps) {
  const { locale } = useI18n();
  const isCn = locale === "cn";
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [importError, setImportError] = useState("");
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (open) {
      const init: Record<string, unknown> = {};
      fields.forEach((f) => {
        if (initialValues && f.key in initialValues) {
          init[f.key] = (initialValues as Record<string, unknown>)[f.key];
        } else if (f.type === "number") {
          init[f.key] = "";
        } else {
          init[f.key] = "";
        }
      });
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setValues(init);
      setErrors({});
      setImportError("");
      setIsVisible(true);
      setIsAnimating(true);
    } else {
      setIsAnimating(false);
      const timer = setTimeout(() => setIsVisible(false), 500);
      return () => clearTimeout(timer);
    }
  }, [open, fields, initialValues]);
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open && !submitting && !importing) {
        // eslint-disable-next-line react-hooks/immutability
        handleClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open, submitting, importing]);
  if (!isVisible) return null;
  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose();
    }, 500);
  };
  const handleChange = (key: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };
  const validate = (): boolean => {
    const errs: Record<string, string> = {};
    fields.forEach((f) => {
      if (f.required && !f.hidden) {
        const v = values[f.key];
        if (v === undefined || v === null || String(v).trim() === "") {
          errs[f.key] = "required";
        }
      }
    });
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };
  const handleSubmit = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const ok = await onSubmit(values);
      if (ok) {
        handleClose();
      }
    } finally {
      setSubmitting(false);
    }
  };
  const downloadTemplate = () => {
    const header = importColumns.map((c) => c.label).join(",");
    const example = importColumns.map((c) => c.example).join(",");
    const csv = "\uFEFF" + header + "\n" + example + "\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${titleEn.replace(/\s+/g, "_")}_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const parseCSV = (text: string): Record<string, string>[] => {
    const lines = text
      .replace(/^\uFEFF/, "")
      .split(/\r?\n/)
      .filter((l) => l.trim());
    if (lines.length < 2) return [];
    const headers = lines[0].split(",").map((h) => h.trim());
    return lines.slice(1).map((line) => {
      const cells = line.split(",").map((c) => c.trim());
      const row: Record<string, string> = {};
      headers.forEach((h, i) => {
        row[h] = cells[i] || "";
      });
      return row;
    });
  };
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError("");
    setImporting(true);
    try {
      const text = await file.text();
      const rows = parseCSV(text);
      if (rows.length === 0) {
        setImportError("No data rows found in file");
        return;
      }
      if (onImport) {
        const ok = await onImport(rows);
        if (ok) {
          handleClose();
        }
      }
    } catch {
      setImportError("Failed to parse file");
    } finally {
      setImporting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };
  const renderField = (f: FieldDef) => {
    if (f.hidden) return null;
    const val = values[f.key];
    const err = errors[f.key];
    const fieldContent = (() => {
      if (f.type === "select") {
        return (
          <SelectDropdown
            value={String(val ?? "")}
            onChange={(value) => handleChange(f.key, value)}
            options={f.options || []}
            placeholder="--"
            placeholderEn="--"
            disabled={f.disabled}
            width="w-full"
          />
        );
      }
      if (f.type === "textarea") {
        return (
          <TextareaInput
            value={String(val ?? "")}
            onChange={(value) => handleChange(f.key, value)}
            placeholder={f.placeholder}
            placeholderEn={f.placeholderEn}
            rows={3}
            width="w-full"
          />
        );
      }
      if (f.type === "number") {
        return (
          <NumberInput
            value={String(val ?? "")}
            onChange={(value) => handleChange(f.key, value)}
            placeholder={f.placeholder}
            placeholderEn={f.placeholderEn}
            disabled={f.disabled}
            width="w-full"
          />
        );
      }
      if (f.type === "password") {
        return (
          <PasswordInput
            value={String(val ?? "")}
            onChange={(value) => handleChange(f.key, value)}
            placeholder={f.placeholder}
            placeholderEn={f.placeholderEn}
            disabled={f.disabled}
            width="w-full"
          />
        );
      }
      if (f.type === "datetime") {
        return (
          <DateTimeInput
            value={String(val ?? "")}
            onChange={(value) => handleChange(f.key, value)}
            disabled={f.disabled}
            width="w-full"
          />
        );
      }
      return (
        <TextInput
          value={String(val ?? "")}
          onChange={(value) => handleChange(f.key, value)}
          placeholder={f.placeholder}
          placeholderEn={f.placeholderEn}
          disabled={f.disabled}
          width="w-full"
        />
      );
    })();
    return (
      <FormField
        key={f.key}
        label={f.label}
        labelEn={f.labelEn}
        required={f.required}
        error={err}
      >
        {fieldContent}
      </FormField>
    );
  };
  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center transition-opacity duration-500 ${
        isAnimating ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} />
      <div
        className={`relative bg-background border border-border rounded-xl shadow-xl w-full ${width} mx-4 max-h-[85vh] flex flex-col transition-all duration-500 ${
          isAnimating ? "opacity-100 scale-100" : "opacity-0 scale-95"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-border">
          <div>
            <h2 className="text-sm font-semibold text-foreground">{title}</h2>
            <p className="text-[10px] text-muted-foreground mt-0.5">
              {titleEn}
            </p>
          </div>
          <button
            onClick={handleClose}
            className="p-1 rounded-md hover:bg-muted transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {headerContent}
          <div className="grid grid-cols-3 gap-3">
            {fields.map((f) => renderField(f))}
          </div>
          {children}
          {showImport && importColumns.length > 0 && (
            <div className="border-t border-border pt-4 mt-4">
              <div className="flex items-center gap-2 mb-3">
                <FileSpreadsheet className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">
                  Import Data
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={downloadTemplate}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Template
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={importing}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-foreground text-background rounded-lg hover:bg-foreground/90 transition-colors disabled:opacity-50"
                >
                  <Upload className="w-3.5 h-3.5" />
                  {importing ? "Importing..." : "Choose CSV File"}
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>
              {importError && (
                <p className="text-xs text-red-500 mt-2">{importError}</p>
              )}
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      {importColumns.map((c) => (
                        <th
                          key={c.key}
                          className="text-left py-1.5 pr-4 font-medium text-muted-foreground"
                        >
                          {c.label}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {importColumns.map((c) => (
                        <td
                          key={c.key}
                          className="py-1.5 pr-4 text-muted-foreground/70"
                        >
                          {c.example}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-5 py-3 border-t border-border">
          <button
            onClick={handleClose}
            className="px-3 py-1.5 text-xs font-medium border border-border rounded-lg hover:bg-muted transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="px-3 py-1.5 text-xs font-medium bg-foreground text-background rounded-lg hover:bg-foreground/90 transition-colors disabled:opacity-50"
          >
            {submitting ? "Saving..." : submitText || "Save"}
          </button>
        </div>
      </div>
    </div>
  );
}
