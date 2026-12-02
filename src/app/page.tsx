import { connection } from "next/server";

import { VisitorTracker } from "@/components/public/VisitorTracker";
import { About } from "@/components/public/About";
import { ClientSlider } from "@/components/public/ClientSlider";
import { Contact } from "@/components/public/Contact";
import { Footer } from "@/components/public/Footer";
import { Gallery } from "@/components/public/Gallery";
import { Header } from "@/components/public/Header";
import { Hero } from "@/components/public/Hero";
import { Products } from "@/components/public/Products";
import { Projects } from "@/components/public/Projects";
import { Videos } from "@/components/public/Videos";
import { getPublicData } from "@/lib/data";

export default async function HomePage() {
  // Jangan query database saat build — hosting mungkin belum punya DB/env saat deploy.
  await connection();
  const { company, products, projects, gallery, categories, workAreas, settings, videos, clients } = await getPublicData();

  return (
    <>
      <VisitorTracker />
      <Header company={company} hasVideos={videos.length > 0} />
      <main>
        <Hero company={company} settings={settings} />
        <ClientSlider clients={clients} />
        <About company={company} workAreas={workAreas} />
        <Products products={products} categories={categories.filter((item) => item.kind === "product")} />
        <Projects projects={projects} />
        <Gallery items={gallery} categories={categories.filter((item) => item.kind === "gallery")} />
        <Videos items={videos} />
        <Contact company={company} />
      </main>
      <Footer company={company} settings={settings} />
    </>
  );
}
