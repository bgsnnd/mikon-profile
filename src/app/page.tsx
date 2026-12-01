import { connection } from "next/server";

import { VisitorTracker } from "@/components/public/VisitorTracker";
import { About } from "@/components/public/About";
import { Contact } from "@/components/public/Contact";
import { Footer } from "@/components/public/Footer";
import { Gallery } from "@/components/public/Gallery";
import { Header } from "@/components/public/Header";
import { Hero } from "@/components/public/Hero";
import { Products } from "@/components/public/Products";
import { Projects } from "@/components/public/Projects";
import { getPublicData } from "@/lib/data";

export default async function HomePage() {
  // Jangan query database saat build — hosting mungkin belum punya DB/env saat deploy.
  await connection();
  const { company, products, projects, gallery, categories, workAreas, settings } = await getPublicData();

  return (
    <>
      <VisitorTracker />
      <Header company={company} />
      <main>
        <Hero company={company} settings={settings} />
        <About company={company} workAreas={workAreas} />
        <Products products={products} categories={categories.filter((item) => item.kind === "product")} />
        <Projects projects={projects} />
        <Gallery items={gallery} categories={categories.filter((item) => item.kind === "gallery")} />
        <Contact company={company} />
      </main>
      <Footer company={company} settings={settings} />
    </>
  );
}
