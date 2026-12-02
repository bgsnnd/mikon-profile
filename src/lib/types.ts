export type SettingMap = Record<string, string>;

export interface Company {
  id: number;
  name: string;
  tagline: string;
  about: string;
  address: string;
  phone1: string;
  phone2: string;
  email: string;
  business_field: string;
  notary: string;
  npwp: string;
  nib: string;
  logo: string;
  hero_image: string;
  vision: string;
  mission: string[];
  updated_at: string;
}

export interface Category {
  id: number;
  kind: "product" | "gallery";
  name: string;
  sort_order: number;
  is_active: number;
}

export interface Product {
  id: number;
  category: string;
  code: string;
  name: string;
  description: string;
  image: string;
  sort_order: number;
  is_active: number;
}

export interface Project {
  id: number;
  name: string;
  location: string;
  year: number;
  scope: string;
  partner: string;
  image: string;
  sort_order: number;
  is_active: number;
}

export interface GalleryItem {
  id: number;
  title: string;
  caption: string;
  image: string;
  category: string;
  sort_order: number;
  is_active: number;
}

export interface WorkArea {
  id: number;
  city: string;
  lat: number;
  lng: number;
  sort_order: number;
  is_active: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  company: string;
  phone: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
}

export interface Client {
  id: number;
  name: string;
  logo: string;
  sort_order: number;
  is_active: number;
}

export interface HeroSlide {
  image: string;
  eyebrow: string;
  title: string;
  badge: string;
}

export type VideoSource = "youtube" | "file";

export interface Video {
  id: number;
  title: string;
  description: string;
  source: VideoSource;
  video_url: string;
  thumbnail: string;
  sort_order: number;
  is_active: number;
}

export type PublicCompany = Omit<Company, "business_field" | "notary" | "npwp">;

export interface PublicData {
  company: PublicCompany;
  products: Product[];
  projects: Project[];
  gallery: GalleryItem[];
  clients: Client[];
  videos: Video[];
  categories: Category[];
  workAreas: WorkArea[];
  settings: SettingMap;
}

export type AdminSection =
  | "dashboard"
  | "company"
  | "products"
  | "categories"
  | "projects"
  | "gallery"
  | "clients"
  | "videos"
  | "workAreas"
  | "inbox"
  | "account";