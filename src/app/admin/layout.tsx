import { ToastProvider } from "@/components/admin/AdminToast";

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <ToastProvider>{children}</ToastProvider>;
}
