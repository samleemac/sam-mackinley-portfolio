import type { Metadata } from "next";
import { SiteFooter } from "@/components/SiteFooter";
import { TemplateLibrary } from "@/components/TemplateLibrary";
import { site } from "@/content";
import { getTemplates, toTemplateCard } from "@/lib/templates";

export const metadata: Metadata = {
  title: `Nav bars - ${site.name}`,
  description:
    "A real, working nav bar. Type your business name, pick a look and watch it turn into yours.",
};

export default function NavBarsPage() {
  const templates = getTemplates()
    .filter((template) => template.kind === "nav")
    .map(toTemplateCard);

  return (
    <>
      <main id="main">
        <TemplateLibrary templates={templates} />
      </main>
      <SiteFooter />
    </>
  );
}
