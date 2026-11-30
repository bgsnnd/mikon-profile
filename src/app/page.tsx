import { connection } from "next/server";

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
  const { company, products, projects, gallery, settings } = await getPublicData();

  return (
    <>
      <Header company={company} />
      <main>
        <Hero company={company} settings={settings} />
        <About company={company} workingArea={settings.working_area || ""} />
        <Products products={products} />
        <Projects projects={projects} />
        <Gallery items={gallery} />
        <Contact company={company} />
      </main>
      <Footer company={company} settings={settings} />
    </>
  );
}
