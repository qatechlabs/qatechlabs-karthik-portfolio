import { capabilities, featuredCaseStudies, roles, site, stats } from "@/content";
import { walkthrough } from "@/content/walkthrough";

// The first screen already builds the confidence stack, so the walkthrough starts at the next scene.
const scenes = walkthrough.filter((scene) => scene.id !== "stack");
import { Hero } from "@/components/home/Hero";
import { CapabilitiesSection, CareerSnapshot, WorkSection } from "@/components/home/Sections";
import { Walkthrough } from "@/components/walkthrough/Walkthrough";
import { Guide } from "@/components/guide/Guide";

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  jobTitle: site.role,
  url: site.url,
  address: { "@type": "PostalAddress", addressLocality: "Hyderabad", addressCountry: "IN" },
  sameAs: [site.links.github.href],
  knowsAbout: ["Test automation", "Playwright", "TypeScript", "Quality engineering", "CI/CD", "Kafka", "Workday"],
};

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <Hero />
      <Walkthrough scenes={scenes} />
      <WorkSection stats={stats} studies={featuredCaseStudies} />
      <CapabilitiesSection capabilities={capabilities} />
      <CareerSnapshot roles={roles.filter((r) => r.slug !== "qatechlabs")} />
      <Guide />
    </>
  );
}
