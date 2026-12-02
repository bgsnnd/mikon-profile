import Image from "next/image";

import type { Client } from "@/lib/types";

export function ClientSlider({ clients }: { clients: Client[] }) {
  const active = clients.filter((client) => client.is_active && client.logo);
  if (active.length === 0) return null;

  // Duplikasi daftar agar animasi marquee tersambung mulus tanpa jeda.
  const loop = active.length >= 5 ? [...active, ...active] : active;

  return (
    <section className="border-b border-slate-200 bg-white py-8">
      <div className="mx-auto max-w-[1240px] px-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
          <p className="shrink-0 border-l-2 border-amber pl-3 font-mono text-[10px] font-semibold uppercase leading-4 tracking-[0.18em] text-slate-500">
            Dipercaya oleh
            <br />
            mitra &amp; instansi
          </p>

          <div className="marquee-mask group relative w-full overflow-hidden">
            <div className="marquee-track flex w-max items-center gap-12 group-hover:[animation-play-state:paused]">
              {loop.map((client, index) => (
                <div
                  key={`${client.id}-${index}`}
                  className="relative h-12 w-32 shrink-0 grayscale opacity-60 transition duration-300 hover:grayscale-0 hover:opacity-100"
                  title={client.name}
                >
                  <Image
                    src={client.logo}
                    alt={client.name}
                    fill
                    className="object-contain"
                    sizes="128px"
                    unoptimized
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
