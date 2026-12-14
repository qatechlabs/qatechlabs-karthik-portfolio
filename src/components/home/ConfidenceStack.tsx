"use client";

import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import type { StackLayer } from "@/content/types";
import { ArrowRight } from "@/components/ui/ButtonLink";
import { cn } from "@/lib/cn";

/** Milliseconds between two layers landing while the stack builds. */
const STEP_MS = 850;
/** How long the finished stack rests before it is rebuilt. */
const REST_MS = 6500;
/** How long a layer the visitor picked stays selected before the loop takes over again. */
const HOLD_MS = 12000;

type Phase = "idle" | "build" | "release" | "clear";

/**
 * The confidence stack in 3D. Six plates, one per layer, land from the foundation (L01, UI and
 * mobile) up to L06 (AI-augmented workflows). Each plate is scanned as it lands; when all six
 * have passed, a release beam runs up through the stack and it opens out. Then it rebuilds, in
 * a loop. Hovering or choosing a layer lifts its plate and shows its tools and case study.
 * The list beside the plates is the accessible control; the plates are decoration.
 */
export function ConfidenceStack({ layers }: { layers: StackLayer[] }) {
  const reduce = useReducedMotion();
  const count = layers.length;
  // Data is ordered top (L06) to foundation (L01).
  const levelOf = (i: number) => count - i;

  const [landed, setLanded] = useState(count); // how many plates have landed, from L01 up
  const [phase, setPhase] = useState<Phase>("idle");
  const [user, setUser] = useState<number | null>(null);
  const [hover, setHover] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  const holdTimer = useRef<number | null>(null);
  const figRef = useRef<HTMLElement>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
  };
  const after = (ms: number, fn: () => void) => timers.current.push(window.setTimeout(fn, ms));

  // The loop: build L01 → L06, release, rest, clear, again.
  const runRef = useRef<() => void>(() => undefined);
  useEffect(() => {
    runRef.current = () => {
      clear();
      setLanded(0);
      setPhase("build");
      for (let k = 1; k <= count; k++) after(350 + (k - 1) * STEP_MS, () => setLanded(k));
      const built = 350 + (count - 1) * STEP_MS + 650;
      after(built, () => setPhase("release"));
      after(built + REST_MS, () => setPhase("clear"));
      after(built + REST_MS + 900, () => runRef.current());
    };
  }, [count]);

  // Start when the stack is first seen. With reduced motion it simply stays complete.
  useEffect(() => {
    if (reduce) return;
    const el = figRef.current;
    if (!el) return;
    let started = false;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !started) {
          started = true;
          runRef.current();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      clear();
    };
  }, [reduce]);

  useEffect(() => () => {
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
  }, []);

  // The layer shown: what the visitor points at or chose, otherwise the layer that just landed.
  const autoIndex = phase === "build" && landed > 0 ? count - landed : phase === "release" || phase === "idle" ? 0 : null;
  const shown = hover ?? user ?? autoIndex;
  const shownLayer = shown === null ? null : layers[shown];

  const choose = (i: number) => {
    setUser(i);
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(() => setUser(null), HOLD_MS);
  };

  const onKeyDown = (event: KeyboardEvent, i: number) => {
    const next = event.key === "ArrowDown" || event.key === "ArrowRight" ? i + 1 : event.key === "ArrowUp" || event.key === "ArrowLeft" ? i - 1 : null;
    if (next === null) return;
    event.preventDefault();
    const j = (next + count) % count;
    buttons.current[j]?.focus();
    choose(j);
  };

  // Pointer tilt for the plates.
  const onPointerMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    const fx = (e.clientX - r.left) / r.width - 0.5;
    const fy = (e.clientY - r.top) / r.height - 0.5;
    e.currentTarget.setAttribute("style", `--tx:${(fx * 14).toFixed(2)};--ty:${(-fy * 10).toFixed(2)}`);
  };

  const sequencing = phase === "build";
  // Before the loop starts (and always with reduced motion) the stack shows complete.
  const released = phase === "release" || phase === "idle";
  const replay = () => {
    setUser(null);
    if (reduce) return;
    runRef.current();
  };

  return (
    <figure
      ref={figRef}
      aria-labelledby="stack-caption"
      data-sequencing={sequencing ? "true" : undefined}
      data-phase={phase}
      className="cs3 relative"
      onPointerMove={onPointerMove}
      onPointerLeave={(e) => e.currentTarget.removeAttribute("style")}
    >
      <div className="relative z-10 mb-2 flex items-center justify-between gap-4 font-mono text-[0.66rem] tracking-[0.2em] uppercase">
        <figcaption id="stack-caption" className="flex items-center gap-2 text-mist-300">
          <span aria-hidden="true" className={cn("size-1.5 rounded-full", released ? "bg-rose-400" : "bg-violet-400 cs3-blink")} />
          Release confidence
        </figcaption>
        <span className="text-mist-400" aria-live="off">
          {released ? (
            <button type="button" onClick={replay} data-testid="stack-replay" className="uppercase tracking-[0.2em] text-mist-300 hover:text-paper-50">
              ↻ Replay L01 → L06
            </button>
          ) : (
            <>Executing L01 → L06</>
          )}
        </span>
      </div>

      <div className="grid items-center gap-4 sm:grid-cols-[1.1fr_0.9fr]">
        {/* The plates. */}
        <div className="cs3-scene" aria-hidden="true">
          <div className={cn("cs3-badge", released && "on")}>
            <svg viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3.5 8.5l3 3 6-7" />
            </svg>
            Release ready · {count} of {count} passed
          </div>
          <div className={cn("cs3-beam", released && "on")} />
          <div className={cn("cs3-rig", released && "open")}>
            {layers.map((layer, i) => {
              const level = levelOf(i);
              const on = level <= landed && phase !== "clear";
              return (
                <div
                  key={layer.id}
                  className={cn("cs3-plate", on && "on", shown === i && "sel", on && level === landed && sequencing && "scan")}
                  style={{ "--i": level - 1 } as CSSProperties}
                >
                  <span className="cs3-tag">L0{level}</span>
                  <span className="cs3-glyph">{glyphs[layer.id] ?? null}</span>
                  <span className="cs3-name">{layer.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* The list: the real control. */}
        <ol className="space-y-1" data-testid="confidence-stack">
          {layers.map((layer, i) => {
            const level = levelOf(i);
            const passed = level <= landed && phase !== "clear";
            const active = shown === i;
            return (
              <li key={layer.id} style={{ opacity: 1 }}>
                <button
                  ref={(el) => {
                    buttons.current[i] = el;
                  }}
                  type="button"
                  aria-pressed={active}
                  aria-controls="stack-detail"
                  onClick={() => choose(i)}
                  onKeyDown={(e) => onKeyDown(e, i)}
                  onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
                  onPointerLeave={() => setHover(null)}
                  className={cn(
                    "cs3-row flex w-full items-center gap-3 rounded-xl border px-3 py-2 text-left transition-[border-color,background-color] duration-300",
                    active ? "border-rose-400/60 bg-rose-400/[0.07]" : "border-transparent hover:border-paper-100/15",
                  )}
                >
                  <span className={cn("cs3-tick", passed && "on")} aria-hidden="true">
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3.5 8.5l3 3 6-7" />
                    </svg>
                  </span>
                  <span className="min-w-0 flex-1 truncate text-[0.9rem] text-paper-100">{layer.name}</span>
                  <span className="font-mono text-[0.62rem] text-mist-500" aria-hidden="true">
                    L0{level}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <section id="stack-detail" aria-live="polite" aria-label="Selected layer" className="cs3-detail mt-4 min-h-[5.5rem] rounded-2xl border border-paper-100/10 bg-navy-900/70 p-4">
        {shownLayer ? (
          <div key={shownLayer.id} className="cs3-in">
            <p className="text-sm text-mist-300">{shownLayer.detail}</p>
            <ul className="mt-2.5 flex flex-wrap gap-1.5" aria-label={`${shownLayer.name} tools`}>
              {shownLayer.tools.map((tool) => (
                <li key={tool} className="rounded-full border border-paper-100/12 px-2.5 py-0.5 font-mono text-[0.68rem] text-mist-300">
                  {tool}
                </li>
              ))}
            </ul>
            {shownLayer.caseStudy ? (
              <Link href={`/case-studies/${shownLayer.caseStudy}`} className="mt-2.5 inline-flex items-center gap-2 text-sm text-rose-300 hover:text-rose-200">
                See it in a case study <ArrowRight />
              </Link>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-mist-400">Rebuilding the stack from the foundation…</p>
        )}
      </section>
    </figure>
  );
}

/** A small line drawing per layer, laid on its plate. */
const glyphs: Record<string, ReactNode> = {
  ui: (
    <svg viewBox="0 0 48 32">
      <rect x="2" y="3" width="30" height="26" rx="3" />
      <path d="M2 9h30" />
      <rect x="36" y="7" width="10" height="22" rx="2.5" />
    </svg>
  ),
  api: (
    <svg viewBox="0 0 48 32">
      <path d="M14 4c-5 0-5 3-5 7s-3 5-6 5c3 0 6 1 6 5s0 7 5 7M34 4c5 0 5 3 5 7s3 5 6 5c-3 0-6 1-6 5s0 7-5 7" />
      <path d="M20 16h8" />
    </svg>
  ),
  events: (
    <svg viewBox="0 0 48 32">
      <path d="M2 16h44" />
      <circle cx="10" cy="16" r="3.5" />
      <circle cx="24" cy="16" r="3.5" />
      <circle cx="38" cy="16" r="3.5" />
    </svg>
  ),
  observability: (
    <svg viewBox="0 0 48 32">
      <path d="M2 22h8l4-12 6 18 5-14 4 8h17" />
    </svg>
  ),
  gates: (
    <svg viewBox="0 0 48 32">
      <rect x="6" y="4" width="36" height="24" rx="5" />
      <path d="M16 16l5 5 11-11" />
    </svg>
  ),
  ai: (
    <svg viewBox="0 0 48 32">
      <path d="M24 3l3 9 9 4-9 4-3 9-3-9-9-4 9-4z" />
      <path d="M39 4l1 3 3 1-3 1-1 3-1-3-3-1 3-1z" />
    </svg>
  ),
};
