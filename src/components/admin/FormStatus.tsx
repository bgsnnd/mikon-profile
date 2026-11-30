"use client";

import { CheckCircle2, AlertCircle } from "lucide-react";

import type { ActionState } from "@/app/actions";

export function FormStatus({ state }: { state: ActionState }) {
  if (!state) return null;
  return (
    <div className={`flex items-center gap-2 rounded-lg px-4 py-3 text-sm font-medium ${
      state.ok ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
    }`}>
      {state.ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
      {state.message}
    </div>
  );
}
