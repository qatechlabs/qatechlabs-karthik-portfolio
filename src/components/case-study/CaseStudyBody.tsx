import type { ReactNode } from "react";
import { isPending, type CaseStudy, type MediaSlot, type Verified } from "@/content";
import { PendingNote, VerifiedText, showPending, visible } from "@/components/ui/Pending";
import { Reveal } from "@/components/motion/Reveal";
import { TagList } from "@/components/ui/TagList";
import { PipelineFlow } from "./PipelineFlow";

export const caseStudySections = [
  { id: "problem", label: "Business problem" },
  { id: "constraints", label: "Constraints" },
  { id: "approach", label: "Architectural approach" },
  { id: "architecture", label: "Architecture" },
  { id: "components", label: "Framework components" },
  { id: "decisions", label: "Key decisions" },
  { id: "integrations", label: "Integrations" },
  { id: "evidence", label: "Evidence" },
  { id: "outcomes", label: "Outcomes" },
  { id: "lessons", label: "Lessons learned" },
] as const;

type SectionId = (typeof caseStudySections)[number]["id"];

/** Which sections have content for this study (empty sections are skipped). */
export function sectionsFor(study: CaseStudy) {
  const media = study.media.filter((m) => showPending || m.src);
  const has: Record<SectionId, boolean> = {
    problem: visible(study.problem).length > 0,
    constraints: visible(study.constraints).length > 0,
    approach: visible(study.approach).length > 0,
    architecture: study.architecture.length > 0,
    components: study.components.length > 0,
    decisions: study.decisions.length > 0,
    integrations: study.integrations.length > 0,
    evidence: media.length > 0 || Boolean(study.code),
    outcomes: visible(study.outcomes).length > 0,
    lessons: visible(study.lessons).length > 0,
  };
  return caseStudySections.filter((section) => has[section.id]);
}

function Section({ id, label, index, children }: { id: string; label: string; index: number; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-28 border-t border-paper-100/[0.08] py-12 first:border-t-0 first:pt-0">
      <p className="font-mono text-[0.7rem] tracking-[0.18em] text-rose-400/80" aria-hidden="true">
        {String(index + 1).padStart(2, "0")}
      </p>
      <h2 id={`${id}-title`} className="mt-3 font-display text-[2rem] leading-tight text-paper-50">
        {label}
      </h2>
      <Reveal className="mt-6">{children}</Reveal>
    </section>
  );
}

function Paragraphs({ items }: { items: Verified<string>[] }) {
  return (
    <div className="space-y-5 text-lg leading-relaxed text-mist-300">
      {items.map((item, i) => (
        <p key={i}>
          <VerifiedText value={item} />
        </p>
      ))}
    </div>
  );
}

function Bullets({ items }: { items: Verified<string>[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item, i) => (
        <li key={i} className="flex gap-4 leading-relaxed text-mist-300">
          <span aria-hidden="true" className="mt-[0.7rem] h-px w-4 shrink-0 bg-rose-500" />
          <span>
            <VerifiedText value={item} />
          </span>
        </li>
      ))}
    </ul>
  );
}

const mediaKindLabel: Record<MediaSlot["kind"], string> = {
  diagram: "Architecture diagram",
  screenshot: "Screenshot",
  pipeline: "CI/CD pipeline",
  metrics: "Performance metrics",
};

function MediaFrame({ slot }: { slot: MediaSlot }) {
  return (
    <figure data-testid="media-slot" className="overflow-hidden rounded-xl border border-paper-100/10 bg-navy-900/60">
      {slot.src ? (
        // eslint-disable-next-line @next/next/no-img-element -- sanitized SVG/PNG assets of unknown dimensions
        <img src={slot.src} alt={slot.alt} className="w-full" loading="lazy" />
      ) : (
        <div className="bg-blueprint flex aspect-[16/9] items-center justify-center p-6 text-center">
          <PendingNote note={slot.note} />
        </div>
      )}
      <figcaption className="flex items-center justify-between gap-3 border-t border-paper-100/[0.07] px-4 py-3 text-sm">
        <span className="text-paper-100">{slot.title}</span>
        <span className="font-mono text-[0.65rem] tracking-[0.14em] text-mist-500 uppercase">{mediaKindLabel[slot.kind]}</span>
      </figcaption>
    </figure>
  );
}

export function CaseStudyBody({ study }: { study: CaseStudy }) {
  const sections = sectionsFor(study);
  const render: Record<SectionId, () => ReactNode> = {
    problem: () => <Paragraphs items={visible(study.problem)} />,
    constraints: () => <Bullets items={visible(study.constraints)} />,
    approach: () => <Bullets items={visible(study.approach)} />,
    architecture: () => <PipelineFlow stages={study.architecture} />,
    components: () => (
      <dl className="grid gap-px overflow-hidden rounded-xl border border-paper-100/[0.08] bg-paper-100/[0.08] sm:grid-cols-2">
        {study.components.map((component) => (
          <div key={component.name} className="bg-navy-900 p-5">
            <dt className="font-medium text-paper-50">{component.name}</dt>
            <dd className="mt-1.5 text-sm leading-relaxed text-mist-400">{component.description}</dd>
          </div>
        ))}
      </dl>
    ),
    decisions: () => (
      <dl className="space-y-6">
        {study.decisions.map((item) => (
          <div key={item.decision} className="border-l border-rose-500/50 pl-5">
            <dt className="font-medium text-paper-50">{item.decision}</dt>
            <dd className="mt-1.5 leading-relaxed text-mist-300">{item.rationale}</dd>
          </div>
        ))}
      </dl>
    ),
    integrations: () => <TagList items={study.integrations} label="Integrations" className="text-[0.85rem] text-paper-100" />,
    evidence: () => (
      <div className="space-y-6">
        {study.code ? (
          <figure className="overflow-hidden rounded-xl border border-paper-100/10 bg-ink">
            <figcaption className="flex flex-wrap items-center justify-between gap-2 border-b border-paper-100/[0.07] px-4 py-3">
              <span className="text-sm text-paper-100">{study.code.title}</span>
              <span className="font-mono text-[0.65rem] tracking-[0.14em] text-rose-300 uppercase">Illustrative</span>
            </figcaption>
            <pre className="max-w-full overflow-x-auto p-5 font-mono text-[0.8rem] leading-relaxed text-paper-100" tabIndex={0} aria-label={`${study.code.title} code sample`}>
              <code>{study.code.code}</code>
            </pre>
            <p className="border-t border-paper-100/[0.07] px-4 py-3 text-xs text-mist-500">{study.code.caption}</p>
          </figure>
        ) : null}
        <div className="grid gap-4 sm:grid-cols-2">
          {study.media.filter((m) => showPending || m.src).map((slot) => (
            <MediaFrame key={slot.title} slot={slot} />
          ))}
        </div>
      </div>
    ),
    outcomes: () => <Bullets items={visible(study.outcomes)} />,
    lessons: () => <Bullets items={visible(study.lessons)} />,
  };

  return (
    <div>
      {sections.map((section, index) => (
        <Section key={section.id} id={section.id} label={section.label} index={index}>
          {render[section.id]()}
        </Section>
      ))}
    </div>
  );
}

export function hasPendingHeadline(study: CaseStudy) {
  return isPending(study.headline);
}
