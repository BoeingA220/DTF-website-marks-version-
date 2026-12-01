import type { Metadata } from "next";
import { PageHero } from "@/components/ui/PageHero";
import { ServicePageContent, type ServicePageData } from "@/components/services/ServicePageContent";

export const metadata: Metadata = {
  title: "Sublimation Printing | All-Over Apparel & SEG Fabric Graphics",
  description:
    "Custom sublimation printing in Boise, Idaho for all-over apparel prints and SEG (silicone edge graphics) tension-fabric displays on polyester. Vivid, permanent color that won't peel or crack.",
  alternates: { canonical: "/sublimation" },
};

const data: ServicePageData = {
  category: "Sublimation Printing",
  eyebrow: "Sublimation",
  title: "Sublimation Printing",
  heroDescription:
    "Full-color, edge-to-edge dye-sublimation on polyester — all-over apparel prints and SEG tension-fabric graphics for trade shows, retail, and signage.",
  intro:
    "Sublimation bonds dye directly into polyester fibers, so the design becomes part of the fabric instead of sitting on top of it — no cracking, peeling, or fading, even after repeated washing or stretching. We specialize in all-over apparel prints and custom graphics on polyester, including SEG (silicone edge graphics) fabric for tension-mounted display systems.",
  highlights: [
    "All-over sublimated apparel — jerseys, leggings, activewear",
    "Custom full-color graphics on polyester fabric",
    "SEG (Silicone Edge Graphics) for tension-fabric frames",
    "Full-color, edge-to-edge printing with no white halo",
    "Soft hand-feel, breathable, and washable results",
  ],
  turnaround:
    "Most sublimation orders ship within 3-5 business days; SEG and bulk apparel runs may take longer depending on size.",
  useCases: [
    "All-over tees",
    "Custom jerseys",
    "Leggings & activewear",
    "SEG light boxes",
    "Trade show displays",
    "Tension fabric signage",
  ],
};

export default function SublimationPage() {
  return (
    <>
      <PageHero eyebrow={data.eyebrow} title={data.title} description={data.heroDescription} />
      <ServicePageContent data={data} />
    </>
  );
}
