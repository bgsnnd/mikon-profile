import type { HeroSlide } from "@/lib/types";

export const DEFAULT_HERO_INTERVAL = 5;

export function getDefaultHeroSlides(fallbackImage?: string): HeroSlide[] {
  const primary = fallbackImage?.trim() || "/uploads/hero-plant.jpg";
  const defaults: HeroSlide[] = [
    {
      image: primary,
      eyebrow: "Dokumentasi Lapangan",
      title: "Batching Plant & Silo 60 Ton — Ponorogo",
      badge: "2026",
    },
    {
      image: "/uploads/seed/batching-plant-twin-silo.jpg",
      eyebrow: "Fabrikasi & Instalasi",
      title: "Unit Batching Plant Twin Silo",
      badge: "Plant",
    },
    {
      image: "/uploads/seed/stone-crusher-plant.jpg",
      eyebrow: "Agregate Processing",
      title: "Instalasi Stone Crusher Plant",
      badge: "Crusher",
    },
    {
      image: "/uploads/seed/mobile-plant.jpg",
      eyebrow: "Mobilitas Proyek",
      title: "Mobile Batching Plant Siap Operasi",
      badge: "Mobile",
    },
  ];

  // Hindari duplikasi jika hero_image sama dengan salah satu gambar seed.
  const seen = new Set<string>();
  return defaults.filter((slide) => {
    if (!slide.image || seen.has(slide.image)) return false;
    seen.add(slide.image);
    return true;
  });
}

export function isValidImageUrl(url: string) {
  return url.startsWith("/") || url.startsWith("https://") || url.startsWith("http://");
}

export function parseHeroSlides(raw: string | undefined, fallbackImage?: string): HeroSlide[] {
  if (raw === undefined || raw.trim() === "") {
    return getDefaultHeroSlides(fallbackImage);
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return getDefaultHeroSlides(fallbackImage);
    const cleaned = parsed
      .filter((item): item is Record<string, unknown> => Boolean(item && typeof item === "object"))
      .map((item) => ({
        image: String(item.image ?? "").trim(),
        eyebrow: String(item.eyebrow ?? "").trim(),
        title: String(item.title ?? "").trim(),
        badge: String(item.badge ?? "").trim(),
      }))
      .filter((item) => item.image && isValidImageUrl(item.image));

    if (cleaned.length > 0) return cleaned;
  } catch {
    // Fallback ke default jika JSON rusak.
  }

  return [
    {
      image: fallbackImage?.trim() || "/uploads/hero-plant.jpg",
      eyebrow: "Dokumentasi Lapangan",
      title: "Batching Plant & Silo 60 Ton — Ponorogo",
      badge: "2026",
    },
  ];
}

export function parseHeroInterval(raw: string | undefined): number {
  const num = Number(raw);
  if (!Number.isFinite(num)) return DEFAULT_HERO_INTERVAL;
  return Math.min(30, Math.max(2, Math.round(num)));
}
