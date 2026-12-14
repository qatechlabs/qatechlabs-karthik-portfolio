import type { CSSProperties } from "react";
import { confidenceStack, site } from "@/content";
import { Magnetic } from "@/components/motion/Magnetic";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRight, ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { resumeLink } from "@/lib/links";
import { ConfidenceStack } from "./ConfidenceStack";
import { IntroButton } from "@/components/guide/IntroButton";

const lead = ["I", "architect", "the", "systems", "that", "let", "teams"];
const accent = ["release", "with", "confidence."];

export function Hero() {
  const resume = resumeLink();
  return (
    <section aria-labelledby="hero-title" className="relative overflow-hidden">
      <Container className="relative grid items-center gap-12 pt-10 pb-16 sm:pt-16 lg:min-h-[calc(100dvh-4.5rem)] lg:grid-cols-[1.08fr_0.92fr] lg:gap-14 lg:py-10">
        <div>
          <Reveal>
            <p className="inline-flex items-center gap-2.5 rounded-full border border-paper-100/12 px-3.5 py-1.5 font-mono text-[0.66rem] tracking-[0.2em] text-mist-300 uppercase">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-rose-400" />
              {site.name} · {site.brand}
            </p>
          </Reveal>
          <h1 id="hero-title" className="rise mt-6 font-display text-[clamp(2.6rem,1.3rem+3.9vw,4.7rem)] leading-[0.98] font-bold text-paper-50" aria-label={[...lead, ...accent].join(" ")}>
            {lead.map((w, i) => (
              <span key={w + i} aria-hidden="true" style={{ "--i": i } as CSSProperties}>
                {w}{" "}
              </span>
            ))}
            {accent.map((w, i) => (
              <span key={w} aria-hidden="true" className="grad" style={{ "--i": lead.length + i } as CSSProperties}>
                {w}
                {i < accent.length - 1 ? " " : ""}
              </span>
            ))}
          </h1>
          <Reveal delay={0.35}>
            <p className="mt-6 max-w-xl text-[1.05rem] leading-relaxed text-mist-300 sm:text-lg">
              {site.role} and Senior SDET with {site.yearsOfExperience} years in enterprise test automation:
              Playwright and TypeScript frameworks for global Workday, Kafka event validation for financial systems,
              CI/CD quality gates, and mobile. Now combining deterministic automation with responsible AI.
            </p>
          </Reveal>

          <Reveal delay={0.45}>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Magnetic>
                <ButtonLink href="/case-studies" testId="cta-explore">
                  Explore my work <ArrowRight />
                </ButtonLink>
              </Magnetic>
              <IntroButton />
              <ButtonLink href="/contact" variant="secondary" testId="cta-contact">
                Get in touch
              </ButtonLink>
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
              <ButtonLink href={site.links.github.href} variant="ghost" testId="cta-github">
                View GitHub
              </ButtonLink>
              <ButtonLink href={resume.href} download={resume.download} variant="ghost" testId="cta-resume">
                Download résumé
              </ButtonLink>
              <span className="text-mist-400">
                <span className="font-mono text-[0.64rem] tracking-[0.18em] text-mist-500 uppercase">Based in </span>
                {site.location}
              </span>
              <span className="text-mist-400">
                <span className="font-mono text-[0.64rem] tracking-[0.18em] text-mist-500 uppercase">Open to </span>
                Senior SDET, Lead SDET, QE Architect
              </span>
            </div>
          </Reveal>
        </div>

        <Reveal delay={0.2}>
          <ConfidenceStack layers={confidenceStack} />
        </Reveal>
      </Container>
    </section>
  );
}
