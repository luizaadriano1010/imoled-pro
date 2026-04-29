import * as React from "react";
import { ChevronDown } from "lucide-react";

interface SelectContextType {
  value: string;
  onValueChange: (v: string) => void;
  open: boolean;
  setOpen: (o: boolean) => void;
}
const SelectContext = React.createContext<SelectContextType>({} as SelectContextType);

interface SelectProps { value?: string; onValueChange?: (v: string) => void; children: React.ReactNode; defaultValue?: string; }
export function Select({ value, onValueChange, children, defaultValue }: SelectProps) {
  const [internal, setInternal] = React.useState(defaultValue ?? "");
  const [open, setOpen] = React.useState(false);
  const controlled = value !== undefined;
  const current = controlled ? value! : internal;
  const onChange = (v: string) => { if (!controlled) setInternal(v); onValueChange?.(v); setOpen(false); };
  return (
    <SelectContext.Provider value={{ value: current, onValueChange: onChange, open, setOpen }}>
      <div className="relative">{children}</div>
    </SelectContext.Provider>
  );
}

interface SelectTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> { children: React.ReactNode; }
export function SelectTrigger({ children, className = "", ...props }: SelectTriggerProps) {
  const { open, setOpen } = React.useContext(SelectContext);
  return (
    <button
      type="button"
      onClick={() => setOpen(!open)}
      className={`flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring ${className}`}
      {...props}
    >
      {children}
      <ChevronDown size={14} className="opacity-50" />
    </button>
  );
}

export function SelectValue({ placeholder }: { placeholder?: string }) {
  const { value } = React.useContext(SelectContext);
  return <span>{value || placeholder}</span>;
}

export function SelectContent({ children }: { children: React.ReactNode }) {
  const { open, setOpen } = React.useContext(SelectContext);
  const ref = React.useRef<HTMLDivElement>(null);
  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, setOpen]);
  if (!open) return null;
  return (
    <div ref={ref} className="absolute z-50 mt-1 w-full rounded-md border border-border bg-popover shadow-lg overflow-auto max-h-60">
      {children}
    </div>
  );
}

export function SelectItem({ value, children, className = "" }: { value: string; children: React.ReactNode; className?: string }) {
  const ctx = React.useContext(SelectContext);
  return (
    <div
      onClick={() => ctx.onValueChange(value)}
      className={`relative flex cursor-pointer select-none items-center px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground ${ctx.value === value ? "bg-accent/50" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
