"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";

import type { ActionState } from "@/app/actions";
import { useToast } from "@/components/admin/AdminToast";

export function FormStatus({ state }: { state: ActionState }) {
  const { push } = useToast();
  const last = useRef<string | null>(null);

  useEffect(() => {
    if (!state) return;
    const signature = `${state.ok}:${state.message}`;
    if (last.current === signature) return;
    last.current = signature;
    push(state.ok ? "success" : "error", state.message);
  }, [state, push]);

  if (!state) return null;

  return (
    <div className={`mt-4 flex items-start gap-2 border-l-2 px-3 py-2.5 text-xs font-medium ${
      state.ok ? "border-emerald-600 bg-emerald-50 text-emerald-800" : "border-red-600 bg-red-50 text-red-800"
    }`}>
      {state.ok ? <CheckCircle2 size={15} className="mt-0.5 shrink-0" /> : <AlertCircle size={15} className="mt-0.5 shrink-0" />}
      <span>{state.message}</span>
    </div>
  );
}
