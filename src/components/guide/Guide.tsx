"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { useEffect } from "react";
import { guide } from "@/content/guide";
import { cn } from "@/lib/cn";
import { closeGuide, openGuide, setNarrating, speak, stopSpeaking, useGuide } from "./guide-store";

/**
 * The spoken guide: an animated presenter who introduces Karthik and can
 * narrate the walkthrough. Speech is always started by the visitor.
 */
export function Guide() {
  const state = useGuide();
  const reduce = useReducedMotion();

  return (
    <div className="no-print pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-end px-4 pb-4 sm:px-6 sm:pb-6" data-testid="guide">
      <AnimatePresence initial={false} mode="wait">
        {state.open ? (
          <motion.section
            key="panel"
            aria-label="Spoken guide"
            data-testid="guide-panel"
            className="pointer-events-auto flex w-full max-w-md items-end gap-3 rounded-[1.5rem] border border-paper-100/15 bg-black/90 p-3 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.9)] backdrop-blur-md sm:gap-4 sm:p-4"
            initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? undefined : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          >
            <Character mouth={state.mouth} speaking={state.speaking} className="size-16 shrink-0 sm:size-20" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="font-mono text-[0.65rem] tracking-[0.18em] text-rose-400 uppercase">{guide.name}</p>
                <button
                  type="button"
                  onClick={closeGuide}
                  aria-label={guide.prompts.close}
                  className="inline-flex size-8 items-center justify-center rounded-full text-mist-400 hover:bg-paper-50/[0.06] hover:text-paper-50"
                >
                  <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M4 4l8 8M12 4l-8 8" strokeLinecap="round" />
                  </svg>
                </button>
              </div>
              <p aria-live="polite" data-testid="guide-caption" className="mt-1 min-h-[3.4rem] text-[0.9rem] leading-snug text-paper-100">
                {state.caption || (state.supported ? guide.prompts.idle : guide.prompts.unsupported)}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {state.speaking ? (
                  <GuideButton onClick={stopSpeaking} primary data-testid="guide-stop">
                    {guide.prompts.stop}
                  </GuideButton>
                ) : (
                  <GuideButton onClick={() => void speak(guide.intro)} primary data-testid="guide-introduce">
                    {guide.prompts.introduce}
                  </GuideButton>
                )}
                <GuideButton onClick={() => setNarrating(!state.narrating)} pressed={state.narrating} data-testid="guide-narrate">
                  {state.narrating ? guide.prompts.narrateOff : guide.prompts.narrateOn}
                </GuideButton>
              </div>
            </div>
          </motion.section>
        ) : (
          <motion.button
            key="launcher"
            type="button"
            onClick={openGuide}
            data-testid="guide-open"
            aria-label={guide.prompts.open}
            title={guide.prompts.open}
            className="pointer-events-auto group relative rounded-full"
            initial={reduce ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 12 }}
            transition={{ duration: 0.35 }}
          >
            <Character mouth={0} speaking={false} className="size-14" />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

function GuideButton({ children, onClick, primary, pressed, ...rest }: { children: React.ReactNode; onClick: () => void; primary?: boolean; pressed?: boolean; "data-testid"?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={pressed}
      className={cn(
        "inline-flex min-h-9 items-center rounded-full px-3.5 text-[0.8rem] font-medium transition-colors",
        primary ? "btn-grad" : pressed ? "border border-rose-400 text-rose-200" : "border border-paper-100/15 text-paper-100 hover:border-rose-400/60",
      )}
      {...rest}
    >
      {children}
    </button>
  );
}

/**
 * The guide's face: an orb in the logo's two colours with a ring of travelling light. While it
 * speaks, five bars inside follow the speech. No human figure, so nothing impersonates Karthik.
 */
export function Character({ mouth, speaking, className }: { mouth: number; speaking: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const raw = useMotionValue(0);
  const open = useSpring(raw, { stiffness: 500, damping: 30 });
  const bars = [0.55, 0.85, 1, 0.8, 0.5];
  const h0 = useTransform(open, [0, 1], [3, 22 * bars[0]]);
  const h1 = useTransform(open, [0, 1], [3, 22 * bars[1]]);
  const h2 = useTransform(open, [0, 1], [3, 22 * bars[2]]);
  const h3 = useTransform(open, [0, 1], [3, 22 * bars[3]]);
  const h4 = useTransform(open, [0, 1], [3, 22 * bars[4]]);
  const hs = [h0, h1, h2, h3, h4];

  useEffect(() => {
    raw.set(reduce ? (speaking ? 0.5 : 0) : mouth);
  }, [mouth, raw, reduce, speaking]);

  return (
    <span className={cn("guide-orb", speaking && "talk", className)} aria-hidden="true" data-testid="guide-character" data-speaking={speaking || undefined}>
      <span className="guide-orb-in">
        {hs.map((h, i) => (
          <motion.i key={i} style={{ height: h }} />
        ))}
      </span>
    </span>
  );
}
