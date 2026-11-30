"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { MapPin } from "lucide-react";

import mapData from "@/lib/indonesia-map.json";
import { isOnMap, projectToMap } from "@/lib/work-area-config";
import type { WorkArea } from "@/lib/types";

type Point = WorkArea & { x: number; y: number };

export function WorkAreaMap({ areas }: { areas: WorkArea[] }) {
  const [active, setActive] = useState<string | null>(null);
  const reduceMotion = useReducedMotion();

  const points: Point[] = areas.map((area) => ({ ...area, ...projectToMap(area.lat, area.lng) })).filter(isOnMap);
  const hq = points.find((point) => point.city === "Mojokerto") || points[0];

  function arcPath(city: Point) {
    if (!hq) return "";
    const midX = (hq.x + city.x) / 2;
    const midY = (hq.y + city.y) / 2;
    const lift = Math.min(90, Math.abs(city.x - hq.x) * 0.28 + 18);
    return `M ${hq.x} ${hq.y} Q ${midX} ${midY - lift} ${city.x} ${city.y}`;
  }

  return (
    <div className="border border-slate-200 bg-slate-50">
      <div className="grid gap-0 lg:grid-cols-[1fr_300px]">
        <div className="relative border-b border-slate-200 p-4 lg:border-b-0 lg:border-r">
          <svg
            viewBox={`0 0 ${mapData.width} ${mapData.height}`}
            className="h-auto w-full"
            role="img"
            aria-label="Peta wilayah kerja CV. Srity Mitra Konstruksi di Indonesia"
          >
            <path d={mapData.path} fill="#dce6f4" stroke="#1c3a72" strokeWidth={1.6} />

            {hq && points.filter((city) => city.city !== hq.city).map((city, index) => (
              <motion.path
                key={`line-${city.id}`}
                d={arcPath(city)}
                fill="none"
                stroke={active === city.city ? "#a56800" : "#ffbd58"}
                strokeWidth={1.6}
                strokeDasharray="4 5"
                initial={reduceMotion ? false : { pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: active && active !== city.city ? 0.25 : 0.85 }}
                transition={{ duration: reduceMotion ? 0 : 1.4, delay: reduceMotion ? 0 : index * 0.09, ease: "easeOut" }}
              />
            ))}

            {points.map((city, index) => (
              <g
                key={`point-${city.id}`}
                onMouseEnter={() => setActive(city.city)}
                onMouseLeave={() => setActive(null)}
                className="cursor-pointer"
              >
                {!reduceMotion && (
                  <motion.circle
                    cx={city.x}
                    cy={city.y}
                    r={5}
                    fill="none"
                    stroke="#a56800"
                    strokeWidth={1.5}
                    initial={{ scale: 0.5, opacity: 0.8 }}
                    animate={{ scale: 2.6, opacity: 0 }}
                    transition={{ duration: 2.4, repeat: Infinity, delay: index * 0.18, ease: "easeOut" }}
                    style={{ transformOrigin: `${city.x}px ${city.y}px` }}
                  />
                )}
                <circle
                  cx={city.x}
                  cy={city.y}
                  r={active === city.city ? 8 : 5.5}
                  fill={city.city === hq?.city ? "#1c3a72" : "#a56800"}
                  stroke="#ffffff"
                  strokeWidth={2}
                />
                {active === city.city && (
                  <g>
                    <rect
                      x={city.x - 48}
                      y={city.y - 31}
                      width={96}
                      height={20}
                      fill="#1c3a72"
                    />
                    <text
                      x={city.x}
                      y={city.y - 17}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize={12}
                      fontFamily="var(--font-data)"
                    >
                      {city.city}
                    </text>
                  </g>
                )}
              </g>
            ))}
          </svg>

          <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-[10px] uppercase tracking-wider text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 bg-navy" /> Pusat workshop — {hq?.city || "Mojokerto"}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2 w-2 bg-amber-dark" /> Lokasi proyek
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-px w-5 border-t border-dashed border-amber-dark" /> Jangkauan layanan
            </span>
          </div>
        </div>

        <div className="p-5">
          <p className="border-b border-slate-200 pb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Daftar Wilayah — {String(points.length).padStart(2, "0")} Kota
          </p>
          <div className="mt-2 grid grid-cols-2 gap-px bg-slate-200">
            {points.map((city) => (
              <button
                key={city.id}
                type="button"
                onMouseEnter={() => setActive(city.city)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(city.city)}
                onBlur={() => setActive(null)}
                className={`flex items-center gap-1.5 bg-white px-2.5 py-2 text-left text-[11px] font-medium transition-colors ${
                  active === city.city ? "bg-navy text-white" : "text-slate-700 hover:bg-slate-50"
                }`}
              >
                <MapPin size={11} className={active === city.city ? "text-amber" : "text-amber-dark"} />
                <span className="truncate">{city.city}</span>
              </button>
            ))}
          </div>
          <p className="mt-4 font-mono text-[10px] leading-5 text-slate-500">
            Titik menunjukkan kota lokasi proyek yang telah dikerjakan. Arahkan kursor ke titik
            atau nama kota untuk melihat detail.
          </p>
        </div>
      </div>
    </div>
  );
}
