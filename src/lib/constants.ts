export const PRODUCT_CATEGORIES = [
  "Batching Plant",
  "Stone Crusher",
  "Semen Transfer",
  "Silo Concrete",
  "Mobile Plant",
  "Smart System",
  "Konveyor",
  "Crusher Part",
];

export const GALLERY_CATEGORIES = [
  "Dokumentasi",
  "Fabrikasi",
  "Instalasi",
  "Commissioning",
  "Desain",
  "Workshop",
];

export const DEFAULT_CATEGORIES: Array<{ kind: "product" | "gallery"; name: string }> = [
  ...PRODUCT_CATEGORIES.map((name) => ({ kind: "product" as const, name })),
  ...GALLERY_CATEGORIES.map((name) => ({ kind: "gallery" as const, name })),
];

export const NAV_SECTIONS = [
  { key: "dashboard", label: "Dashboard", href: "/admin" },
  { key: "company", label: "Profil Perusahaan", href: "/admin/company" },
  { key: "products", label: "Produk", href: "/admin/products" },
  { key: "categories", label: "Kategori", href: "/admin/categories" },
  { key: "projects", label: "Proyek", href: "/admin/projects" },
  { key: "gallery", label: "Galeri", href: "/admin/gallery" },
  { key: "clients", label: "Klien & Mitra", href: "/admin/clients" },
  { key: "videos", label: "Video", href: "/admin/videos" },
  { key: "workAreas", label: "Wilayah Kerja", href: "/admin/work-areas" },
  { key: "inbox", label: "Pesan Masuk", href: "/admin/inbox" },
  { key: "account", label: "Pengaturan Admin", href: "/admin/account" },
] as const;
