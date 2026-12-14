"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { isPending, type Capability, type CaseStudy, type Role, type Stat } from "@/content";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import { ArrowRight, ButtonLink } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { TagList } from "@/components/ui/TagList";
import { VerifiedText } from "@/components/ui/Pending";
import { cn } from "@/lib/cn";

/** Seconds a case study or capability stays open before the next one, scaled by its length. */
function readingMs(text: string) {
  return Math.min(16000, Math.max(7000, text.split(/\s+/).length * 230));
}

/**
 * Cycles through items by itself while on screen. Pointing at the block holds it; choosing an item
 * jumps there and the loop carries on. Returns the current index, a progress key for the bar, and handlers.
 */
function useAutoCycle(count: number, durationOf: (i: number) => number) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || held || !seen) return;
    const t = window.setTimeout(() => {
      setI((v) => (v + 1) % count);
      setRound((r) => r + 1);
    }, durationOf(i));
    return () => window.clearTimeout(t);
  }, [i, held, seen, reduce, count, durationOf, round]);

  const pick = (j: number) => {
    setI(j);
    setRound((r) => r + 1);
  };
  const hold = {
    onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && setHeld(true),
    onPointerLeave: () => setHeld(false),
    onFocusCapture: () => setHeld(true),
    onBlurCapture: (e: React.FocusEvent) => {
      if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false);
    },
  };
  return { ref, i, pick, hold, running: !reduce && !held && seen, round, reduce };
}

function Bar({ ms, running, k }: { ms: number; running: boolean; k: string }) {
  return (
    <span className="cyc-bar" aria-hidden="true">
      <b key={k} style={{ "--ms": `${ms}ms`, animationPlayState: running ? "running" : "paused" } as CSSProperties} />
    </span>
  );
}

/** Figures and the featured case studies, on one screen. */
export function WorkSection({ stats, studies }: { stats: Stat[]; studies: CaseStudy[] }) {
  const dur = (j: number) => readingMs(studies[j].summary + " " + (isPending(studies[j].headline) ? "" : studies[j].headline));
  const { ref, i, pick, hold, running, round } = useAutoCycle(studies.length, dur);
  const study = studies[i];

  return (
    <section aria-labelledby="work-title" className="py-20 sm:py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="work-title" className="max-w-3xl font-display text-headline font-bold text-paper-50">
            Engineering decisions, <span className="grad">explained.</span>
          </h2>
          <ButtonLink href="/case-studies" variant="secondary">
            All case studies <ArrowRight />
          </ButtonLink>
        </div>

        <h3 id="scale-title" className="sr-only">
          Scale of work
        </h3>
        <Reveal>
          <dl aria-labelledby="scale-title" className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 border-y border-paper-100/[0.08] py-8 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <dt className="order-2 mt-1 text-[0.95rem] text-paper-100">{stat.label}</dt>
                <dd className="order-1 font-display text-[2.6rem] leading-none font-bold tracking-tight sm:text-5xl">
                  <CountUp value={stat.value} className="grad" />
                </dd>
                <dd className="order-3 mt-1.5 text-[0.8rem] leading-snug text-mist-400">{stat.context}</dd>
              </div>
            ))}
          </dl>
        </Reveal>

        <div ref={ref} {...hold} className="mt-10 grid gap-6 lg:grid-cols-[0.85fr_1.15fr] lg:gap-10">
          <ol className="space-y-2" aria-label="Featured case studies">
            {studies.map((s, j) => (
              <li key={s.slug}>
                <button
                  type="button"
                  aria-pressed={j === i}
                  aria-controls="work-pane"
                  onClick={() => pick(j)}
                  className={cn(
                    "group relative w-full overflow-hidden rounded-2xl border px-5 py-4 text-left transition-[border-color,background-color] duration-300",
                    j === i ? "border-paper-100/20 bg-navy-900" : "border-paper-100/[0.07] hover:border-paper-100/15",
                  )}
                >
                  <span className="flex items-center justify-between font-mono text-[0.64rem] tracking-[0.18em] text-mist-500 uppercase">
                    <span>Case study {String(j + 1).padStart(2, "0")}</span>
                    <span>{s.organisation}</span>
                  </span>
                  <span className={cn("mt-2 block font-display text-[1.15rem] leading-snug font-semibold transition-colors", j === i ? "text-paper-50" : "text-mist-300 group-hover:text-paper-100")}>
                    {s.title}
                  </span>
                  {j === i ? <Bar ms={dur(j)} running={running} k={`${j}-${round}`} /> : null}
                </button>
              </li>
            ))}
          </ol>

          <article id="work-pane" aria-live="polite" className="work-pane relative rounded-[1.6rem] p-px" data-testid="case-study-card">
            <div key={study.slug} className="cs3-in flex h-full flex-col rounded-[calc(1.6rem-1px)] bg-black p-7 sm:p-9">
              <p className="font-mono text-[0.66rem] tracking-[0.18em] text-mist-500 uppercase">
                {study.organisation}
                {isPending(study.period) ? "" : ` · ${study.period}`}
              </p>
              <h3 className="mt-4 font-display text-[1.7rem] leading-[1.08] font-bold text-paper-50 sm:text-[2.1rem]">
                <Link href={`/case-studies/${study.slug}`} className="after:absolute after:inset-0 after:content-['']">
                  {study.title}
                </Link>
              </h3>
              <p className="mt-4 leading-relaxed text-mist-300">{study.summary}</p>
              {!isPending(study.headline) ? (
                <p className="mt-5 border-l-2 border-rose-400/70 pl-4 text-sm text-rose-200">{study.headline}</p>
              ) : null}
              <div className="mt-auto flex flex-wrap items-end justify-between gap-5 pt-8">
                <TagList items={study.stack.slice(0, 5)} label="Technologies" />
                <span className="inline-flex items-center gap-2 text-sm text-rose-300" aria-hidden="true">
                  Read case study <ArrowRight />
                </span>
              </div>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
}

const capGlyph = ["M4 6h16v12H4zM4 10h16", "M8 6c-3 0-3 2-3 4s-2 2-3 2c1 0 3 0 3 2s0 4 3 4M16 6c3 0 3 2 3 4s2 2 3 2c-1 0-3 0-3 2s0 4-3 4", "M2 12h20M6 12a2 2 0 1 0 0 .01M12 12a2 2 0 1 0 0 .01M18 12a2 2 0 1 0 0 .01", "M5 5h14v14H5zM9 12l2 2 4-4", "M8 3h8v18H8zM11 18h2", "M12 3l2 6 6 3-6 3-2 6-2-6-6-3 6-3z"];

/** Six capabilities as tiles; each lights its border in turn, and the one under the pointer takes over. */
export function CapabilitiesSection({ capabilities }: { capabilities: Capability[] }) {
  const { ref, i, pick, hold } = useAutoCycle(capabilities.length, () => 3200);
  return (
    <section aria-labelledby="capabilities-title" className="border-t border-paper-100/[0.07] py-20 sm:py-24">
      <Container>
        <div className="grid gap-4 lg:grid-cols-[1fr_1fr] lg:items-end">
          <h2 id="capabilities-title" className="font-display text-headline font-bold text-paper-50">
            Quality systems, from the first locator to the <span className="grad">release decision.</span>
          </h2>
          <p className="max-w-lg text-mist-300 lg:justify-self-end">Each layer produces evidence. Together they tell a team whether a build is ready.</p>
        </div>
        <div ref={ref} {...hold}>
          <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {capabilities.map((capability, j) => (
              <li key={capability.title} className={cn("cap", j === i && "on")} onPointerEnter={(e) => e.pointerType === "mouse" && pick(j)}>
                <div className="flex h-full flex-col rounded-[calc(1.25rem-1px)] bg-black p-6">
                  <div className="flex items-center justify-between">
                    <svg viewBox="0 0 24 24" className="cap-ico size-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={capGlyph[j % capGlyph.length]} pathLength={1} />
                    </svg>
                    <span className="font-mono text-[0.66rem] tracking-[0.18em] text-mist-500" aria-hidden="true">
                      {String(j + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-[1.2rem] font-semibold text-paper-50">{capability.title}</h3>
                  <p className="mt-2 flex-1 text-[0.92rem] leading-relaxed text-mist-300">{capability.summary}</p>
                  <TagList items={capability.tools} className="mt-5" label={`${capability.title} tools`} />
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </section>
  );
}

/** Five organisations on one line; a light runs along it from the first role to the latest. */
export function CareerSnapshot({ roles }: { roles: Role[] }) {
  const ordered = [...roles].reverse(); // earliest first, so the light travels towards the present
  return (
    <section aria-labelledby="career-title" className="border-t border-paper-100/[0.07] py-20 sm:py-24">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="career-title" className="font-display text-headline font-bold text-paper-50">
            Five organisations, <span className="grad">one through-line.</span>
          </h2>
          <ButtonLink href="/experience" variant="secondary">
            Full experience <ArrowRight />
          </ButtonLink>
        </div>
        <Reveal>
          <ol className="career mt-12 grid gap-6 lg:grid-cols-5 lg:gap-5">
            {ordered.map((role, j) => (
              <li key={role.slug} className="career-stop relative pl-8 lg:pt-9 lg:pl-0" style={{ "--j": j } as CSSProperties}>
                <span className="career-node" aria-hidden="true" />
                <p className="font-display text-[1.1rem] font-semibold text-paper-50">{role.organisation}</p>
                {role.client ? <p className="mt-0.5 text-sm text-rose-300">Client: {role.client}</p> : null}
                <p className="mt-2 font-mono text-[0.72rem] tracking-[0.08em] text-mist-400">
                  <VerifiedText value={role.period} />
                </p>
                <p className="mt-1 text-sm leading-relaxed text-mist-300">
                  <VerifiedText value={role.title} />
                </p>
              </li>
            ))}
          </ol>
        </Reveal>
      </Container>
    </section>
  );
}
