import { AdminShell } from "@/components/admin/AdminShell";
import { VideoManager } from "@/components/admin/VideoManager";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";

export default async function VideosAdminPage() {
  const user = await requireAdmin();
  const { videos } = await getAdminData();

  return (
    <AdminShell
      active="videos"
      title="Video Dokumentasi"
      subtitle="Kelola video YouTube proyek, instalasi, dan commissioning"
      user={user}
    >
      <VideoManager initialVideos={videos} />
    </AdminShell>
  );
}
