"use client";

import Link from "next/link";
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, type MotionValue } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentType } from "react";
import type { WalkthroughScene } from "@/content/walkthrough";
import { ArrowRight } from "@/components/ui/ButtonLink";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/cn";
import type { SceneProps } from "./scene-utils";
import { AiScene } from "./scenes/AiScene";
import { BeneathScene } from "./scenes/BeneathScene";
import { FrameworkScene } from "./scenes/FrameworkScene";
import { GatesScene } from "./scenes/GatesScene";
import { RiskScene } from "./scenes/RiskScene";
import { StackScene } from "./scenes/StackScene";
import { guide } from "@/content/guide";
import { setNarrating, speak, useGuide } from "@/components/guide/guide-store";

const diagrams: Record<WalkthroughScene["id"], ComponentType<SceneProps>> = {
  stack: StackScene,
  risk: RiskScene,
  framework: FrameworkScene,
  beneath: BeneathScene,
  gates: GatesScene,
  ai: AiScene,
};

/** Seconds per scene while the walkthrough plays by itself. */
const PLAY_SECONDS = 11;
/** Seconds per scene when the guide is also narrating. */
const PLAY_SECONDS_NARRATED = 15;

/**
 * A guided, narrated walkthrough on one screen. It plays by itself in a loop, scene after scene,
 * with each diagram building over the scene's reading time. Pointing at it or focusing it holds
 * the current scene; the scene bar and arrow keys jump between scenes and the loop carries on
 * from there. Pause stops it for good until Play is pressed.
 */
export function Walkthrough({ scenes }: { scenes: WalkthroughScene[] }) {
  const reduce = useReducedMotion();
  if (reduce) return <StaticWalkthrough scenes={scenes} />;
  return <TimedWalkthrough scenes={scenes} />;
}

function TimedWalkthrough({ scenes }: { scenes: WalkthroughScene[] }) {
  const ref = useRef<HTMLElement>(null);
  const count = scenes.length;
  const progress = useMotionValue(0); // 0 → 1 across all scenes
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [held, setHeld] = useState(false);
  const [seen, setSeen] = useState(false);
  const { narrating } = useGuide();

  useEffect(() => {
    if (!narrating) return;
    void speak(scenes[index].spoken);
  }, [index, narrating, scenes]);

  useMotionValueEvent(progress, "change", (p) => {
    setIndex(Math.min(count - 1, Math.max(0, Math.floor(p * count + 0.0001))));
  });

  // Runs only while on screen and in a visible tab.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || held || !seen) return;
    const seconds = narrating ? PLAY_SECONDS_NARRATED : PLAY_SECONDS;
    let last = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (!document.hidden) {
        let p = progress.get() + dt / (seconds * count);
        if (p >= 1) p = 0;
        progress.set(p);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, held, seen, narrating, count, progress]);

  const goTo = useCallback(
    (i: number) => {
      const j = (i + count) % count;
      // Land a little into the scene so its diagram has started building.
      progress.set((j + 0.18) / count);
    },
    [count, progress],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      goTo(index + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      goTo(index - 1);
    }
  };

  return (
    <section
      ref={ref}
      aria-labelledby="walkthrough-title"
      data-testid="walkthrough"
      data-scene={scenes[index].id}
      data-playing={playing && !held ? "true" : undefined}
      className="relative border-y border-paper-100/[0.07] bg-black"
      onPointerEnter={(e) => e.pointerType === "mouse" && setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocusCapture={() => setHeld(true)}
      onBlurCapture={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node)) setHeld(false);
      }}
    >
      <Container className="relative flex flex-col py-14 sm:py-16 lg:min-h-[44rem] lg:justify-center">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 id="walkthrough-title" className="font-display text-headline font-bold text-paper-50">
            How I build <span className="grad">release confidence.</span>
          </h2>
          <div className="flex items-center gap-2">
            <VoiceButton narrating={narrating} onClick={() => setNarrating(!narrating)} />
            <PlayButton playing={playing} onClick={() => setPlaying((v) => !v)} />
          </div>
        </div>

        <div
          className="mt-8 grid min-h-0 gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14"
          tabIndex={0}
          role="group"
          aria-roledescription="walkthrough"
          aria-label={`Scene ${index + 1} of ${count}: ${scenes[index].title}`}
          onKeyDown={onKeyDown}
        >
          <div className="relative order-1 min-h-0 lg:order-2">
            <Stage scenes={scenes} progress={progress} index={index} />
          </div>
          <div className="order-2 lg:order-1">
            <Narration scene={scenes[index]} index={index} count={count} progress={progress} />
          </div>
        </div>

        <Dots scenes={scenes} index={index} onSelect={goTo} progress={progress} />
      </Container>
    </section>
  );
}

function Stage({ scenes, progress, index }: { scenes: WalkthroughScene[]; progress: MotionValue<number>; index: number }) {
  const count = scenes.length;
  return (
    <div className="relative mx-auto aspect-[61/50] w-full max-w-[34rem]">
      {scenes.map((scene, i) => (
        <ScenePane key={scene.id} scene={scene} i={i} count={count} progress={progress} active={i === index} />
      ))}
    </div>
  );
}

function ScenePane({ scene, i, count, progress, active }: { scene: WalkthroughScene; i: number; count: number; progress: MotionValue<number>; active: boolean }) {
  const local = useTransform(progress, [i / count, (i + 1) / count], [0, 1], { clamp: true });
  const Diagram = diagrams[scene.id];
  return (
    <motion.div
      className="absolute inset-0"
      data-scene-pane={scene.id}
      aria-hidden={!active}
      initial={false}
      animate={{ opacity: active ? 1 : 0, scale: active ? 1 : 0.985 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      style={{ pointerEvents: active ? "auto" : "none" }}
    >
      <Diagram progress={local} />
    </motion.div>
  );
}

function Narration({ scene, index, count, progress }: { scene: WalkthroughScene; index: number; count: number; progress: MotionValue<number> }) {
  const local = useTransform(progress, [index / count, (index + 1) / count], [0, 1], { clamp: true });
  const [beat, setBeat] = useState(0);
  useMotionValueEvent(local, "change", (p) => setBeat(Math.min(scene.beats.length, Math.floor(p * (scene.beats.length + 0.6)))));

  return (
    <div className="relative">
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={scene.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          data-testid="walkthrough-narration"
        >
          <p className="font-mono text-[0.7rem] tracking-[0.18em] text-mist-400 uppercase">
            {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")} · {scene.kicker}
          </p>
          <h3 className="mt-3 font-display text-[1.55rem] leading-[1.08] font-semibold text-paper-50 sm:text-[1.9rem] lg:text-[2.1rem]">{scene.title}</h3>
          <div className="mt-4 hidden space-y-3 text-[0.95rem] leading-relaxed text-mist-300 sm:block lg:text-base">
            {scene.narration.map((paragraph) => (
              <p key={paragraph.slice(0, 20)}>{paragraph}</p>
            ))}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-mist-300 sm:hidden">{scene.narration[0]}</p>
        </motion.div>
      </AnimatePresence>

      <ol className="mt-5 flex flex-wrap gap-x-5 gap-y-2" aria-label="Steps in this scene">
        {scene.beats.map((label, i) => {
          const done = i < beat;
          return (
            <li key={label} className={cn("flex items-center gap-2 font-mono text-[0.7rem] tracking-[0.08em] transition-colors duration-500", done ? "text-rose-300" : "text-mist-400")}>
              <span className={cn("size-1.5 rounded-full transition-colors duration-500", done ? "bg-rose-400" : "bg-mist-500/50")} aria-hidden="true" />
              {label}
            </li>
          );
        })}
      </ol>

      {scene.link ? (
        <Link href={scene.link.href} className="mt-5 inline-flex items-center gap-2 text-sm text-rose-300 hover:text-rose-200" data-testid="walkthrough-link">
          {scene.link.label} <ArrowRight />
        </Link>
      ) : null}
    </div>
  );
}

function Dots({ scenes, index, onSelect, progress }: { scenes: WalkthroughScene[]; index: number; onSelect: (i: number) => void; progress: MotionValue<number> }) {
  const count = scenes.length;
  return (
    <nav aria-label="Walkthrough scenes" className="mt-5 flex items-center gap-3">
      <ol className="flex flex-1 items-center gap-2">
        {scenes.map((scene, i) => (
          <li key={scene.id} className="flex-1">
            <button
              type="button"
              onClick={() => onSelect(i)}
              aria-current={i === index ? "step" : undefined}
              aria-label={`Scene ${i + 1}: ${scene.kicker}`}
              className="group relative block h-6 w-full"
            >
              <span className="absolute inset-x-0 top-1/2 h-px -translate-y-1/2 bg-paper-100/15" />
              <SegmentFill i={i} count={count} progress={progress} />
            </button>
          </li>
        ))}
      </ol>
      <span className="font-mono text-[0.7rem] tracking-[0.18em] text-mist-400 uppercase">
        {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
      </span>
    </nav>
  );
}

function SegmentFill({ i, count, progress }: { i: number; count: number; progress: MotionValue<number> }) {
  const scaleX = useTransform(progress, [i / count, (i + 1) / count], [0, 1], { clamp: true });
  return <motion.span className="absolute inset-x-0 top-1/2 h-[2px] origin-left -translate-y-1/2 rounded-full bg-gradient-to-r from-rose-400 to-violet-400" style={{ scaleX }} />;
}

function PlayButton({ playing, onClick }: { playing: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid="walkthrough-play"
      aria-pressed={playing}
      className="inline-flex min-h-10 items-center gap-2 rounded-full border border-paper-100/15 px-4 text-sm text-paper-50 transition-colors hover:border-rose-400/60"
    >
      <svg aria-hidden="true" viewBox="0 0 12 12" className="size-3 fill-current">
        {playing ? <path d="M2 1h3v10H2zM7 1h3v10H7z" /> : <path d="M2.5 1.5v9l7.5-4.5z" />}
      </svg>
      {playing ? "Pause" : "Play"}
    </button>
  );
}

function VoiceButton({ narrating, onClick }: { narrating: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-testid="walkthrough-voice"
      aria-pressed={narrating}
      className={cn(
        "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 text-sm transition-colors",
        narrating ? "border-rose-400 text-rose-200" : "border-paper-100/15 text-paper-50 hover:border-rose-400/60",
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M2 6v4h3l4 3V3L5 6H2z" strokeLinejoin="round" />
        {narrating ? <path d="M11 5.5a3.5 3.5 0 0 1 0 5M13 3.5a6 6 0 0 1 0 9" strokeLinecap="round" /> : <path d="M11 6l3 4M14 6l-3 4" strokeLinecap="round" />}
      </svg>
      <span className="hidden sm:inline">{narrating ? guide.prompts.narrateOff : guide.prompts.narrateOn}</span>
      <span className="sm:hidden">{narrating ? "Voice on" : "Voice off"}</span>
    </button>
  );
}

/** Reduced motion: every scene laid out in sequence, diagrams in their final state. */
function StaticWalkthrough({ scenes }: { scenes: WalkthroughScene[] }) {
  const done = useMotionValue(1);
  const list = useMemo(() => scenes, [scenes]);
  return (
    <section aria-labelledby="walkthrough-title" data-testid="walkthrough" className="border-y border-paper-100/[0.07] bg-black py-20">
      <Container>
        <h2 id="walkthrough-title" className="font-display text-headline font-bold text-paper-50">
          How I build <span className="grad">release confidence.</span>
        </h2>
        <ol className="mt-10 space-y-20">
          {list.map((scene, index) => {
            const Diagram = diagrams[scene.id];
            return (
              <li key={scene.id} className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14">
                <div>
                  <p className="font-mono text-[0.7rem] tracking-[0.18em] text-mist-400 uppercase">
                    {String(index + 1).padStart(2, "0")} / {String(list.length).padStart(2, "0")} · {scene.kicker}
                  </p>
                  <h3 className="mt-3 font-display text-[2rem] leading-[1.08] font-semibold text-paper-50">{scene.title}</h3>
                  <div className="mt-4 space-y-3 leading-relaxed text-mist-300">
                    {scene.narration.map((paragraph) => (
                      <p key={paragraph.slice(0, 20)}>{paragraph}</p>
                    ))}
                  </div>
                  {scene.link ? (
                    <Link href={scene.link.href} className="mt-5 inline-flex items-center gap-2 text-sm text-rose-300 hover:text-rose-200">
                      {scene.link.label} <ArrowRight />
                    </Link>
                  ) : null}
                </div>
                <div className="mx-auto aspect-[61/50] w-full max-w-[36rem]">
                  <Diagram progress={done} />
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
