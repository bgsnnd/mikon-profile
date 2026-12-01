import { AdminShell } from "@/components/admin/AdminShell";
import { CompanyForm } from "@/components/admin/CompanyForm";
import { HeroSlidesManager } from "@/components/admin/HeroSlidesManager";
import { requireAdmin } from "@/lib/auth";
import { getAdminData } from "@/lib/data";
import { parseHeroInterval, parseHeroSlides } from "@/lib/hero-slides";

export default async function CompanyPage() {
  const user = await requireAdmin();
  const { company, settings } = await getAdminData();
  const initialSlides = parseHeroSlides(settings.hero_slides, company.hero_image);
  const initialInterval = parseHeroInterval(settings.hero_slide_interval);

  return (
    <AdminShell active="company" title="Profil Perusahaan" subtitle="Kelola identitas, visi misi, slideshow hero, dan data kontak" user={user}>
      <CompanyForm company={company} settings={settings} />
      <HeroSlidesManager initialSlides={initialSlides} initialInterval={initialInterval} />
    </AdminShell>
  );
}
