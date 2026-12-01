"use client";

import { useState } from "react";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { Trash2 } from "lucide-react";

import type { Client } from "@/lib/types";

export function ClientManager({ initialClients }: { initialClients: Client[] }) {
  const [clients, setClients] = useState(initialClients);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {clients.map((c) => (
          <div key={c.id} className="rounded-lg border border-slate-200 p-4 bg-white">
            <img src={c.logo} alt={c.name} className="h-20 w-full object-contain" />
            <p className="mt-2 text-center text-xs font-semibold truncate">{c.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
}