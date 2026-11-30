"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";

type ToastType = "success" | "error" | "info";
type Toast = { id: number; type: ToastType; message: string };
type ToastApi = { push: (type: ToastType, message: string) => void };

const ToastContext = createContext<ToastApi | null>(null);

export function useToast(): ToastApi {
  const context = useContext(ToastContext);
  return context ?? { push: () => {} };
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const nextId = useRef(0);

  const push = useCallback((type: ToastType, message: string) => {
    const id = ++nextId.current;
    setToasts((current) => [...current.slice(-3), { id, type, message }]);
  }, []);

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const value = useMemo(() => ({ push }), [push]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed right-4 top-20 z-[100] flex w-[min(360px,calc(100vw-2rem))] flex-col gap-2"
      >
        {toasts.map((toast) => (
          <ToastItem key={toast.id} toast={toast} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: number) => void }) {
  useEffect(() => {
    const timer = window.setTimeout(() => onDismiss(toast.id), 4500);
    return () => window.clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const Icon = toast.type === "success" ? CheckCircle2 : toast.type === "error" ? AlertCircle : Info;
  const color = toast.type === "success" ? "text-emerald-600" : toast.type === "error" ? "text-red-600" : "text-navy";

  return (
    <div className="pointer-events-auto flex items-start gap-3 border border-slate-200 border-l-2 border-l-navy bg-white px-4 py-3 shadow-lg" style={{ borderLeftColor: toast.type === "error" ? "#b91c1c" : toast.type === "success" ? "#059669" : "#1c3a72" }}>
      <Icon size={17} className={`mt-0.5 shrink-0 ${color}`} />
      <p className="flex-1 text-xs leading-5 text-slate-700">{toast.message}</p>
      <button
        type="button"
        aria-label="Tutup notifikasi"
        onClick={() => onDismiss(toast.id)}
        className="shrink-0 text-slate-400 hover:text-navy"
      >
        <X size={14} />
      </button>
    </div>
  );
}
