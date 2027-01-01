"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { motion, useScroll, useMotionValueEvent } from "motion/react";
import { PinnedSteps } from "@/components/chapters/PinnedSteps";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

const DOT_CLASS_BY_CATEGORY = {
  globant: "bg-accent-globant",
  proyecto: "bg-accent-proyecto",
  homelab: "bg-accent-homelab",
} as const;

export function ProjectReel({ entries }: { entries: TimelineEntryData[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [chapterProgress, setChapterProgress] = useState(0);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", setChapterProgress);

  return (
    <PinnedSteps trackRef={trackRef} stepCount={entries.length}>
      {(pinnedStep) => (
        <ReelBody
          entries={entries}
          trackRef={trackRef}
          pinnedStep={pinnedStep}
          chapterProgress={chapterProgress}
        />
      )}
    </PinnedSteps>
  );
}

function ReelBody({
  entries,
  trackRef,
  pinnedStep,
  chapterProgress,
}: {
  entries: TimelineEntryData[];
  trackRef: RefObject<HTMLDivElement | null>;
  pinnedStep: number;
  chapterProgress: number;
}) {
  // Defaults to the first non-placeholder entry, not entries[0] — set
  // directly, never via scrollToStep, so mounting never moves the
  // page's real scroll position.
  const [manualStep, setManualStep] = useState<number | null>(() => {
    const firstReal = entries.findIndex((entry) => !entry.bullets.some((bullet) => bullet.startsWith("TODO")));
    return firstReal > 0 ? firstReal : null;
  });
  const activeStep = manualStep ?? pinnedStep;
  const active = entries[activeStep];

  function previewStep(i: number) {
    setManualStep(i);
  }

  function scrollToStep(i: number) {
    setManualStep(i);
    const el = trackRef.current;
    if (!el) return;
    const stepPx = el.scrollHeight / entries.length;
    window.scrollTo({ top: el.offsetTop + stepPx * i, behavior: "smooth" });
  }

  // Once real scroll catches up to a clicked/hovered step, hand control back to it.
  useEffect(() => {
    if (manualStep !== null && pinnedStep === manualStep) {
      setManualStep(null);
    }
  }, [pinnedStep, manualStep]);

  // Continuous parallax tied to scroll position within the current step
  // (the image itself sits in a sticky viewport, so it never moves
  // through the page on its own — this drives the offset manually).
  const withinStep = entries.length > 0 ? (chapterProgress * entries.length) % 1 : 0;
  const imageParallaxY = `${-8 + withinStep * 16}%`;

  return (
    <div className="flex h-full flex-col gap-8 overflow-y-auto pt-16 sm:flex-row">
      <p className="label absolute top-4 left-4 text-muted">04 — Projects</p>
      <div className="flex gap-3 sm:flex-col">
        {entries.map((entry, i) => (
          <button
            key={entry.id}
            type="button"
            data-testid={`reel-dot-${entry.id}`}
            aria-label={entry.title}
            onMouseEnter={() => previewStep(i)}
            onClick={() => scrollToStep(i)}
            className="flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <span
              className={`h-3 w-3 rounded-full transition-transform ${DOT_CLASS_BY_CATEGORY[entry.category]} ${
                i === activeStep ? "scale-150" : "opacity-50"
              }`}
            />
          </button>
        ))}
      </div>
      {active && (
        <div data-testid={`reel-panel-${active.id}`} className="flex-1">
          {active.imageSrc && (
            <div className="h-56 w-full overflow-hidden rounded-xl shadow-lg">
              <motion.img
                src={active.imageSrc}
                alt={active.title}
                style={{ y: imageParallaxY }}
                className="h-full w-full scale-110 object-cover"
              />
            </div>
          )}
          <h3 className="mt-3 text-lg font-semibold">{active.title}</h3>
          <p className="text-sm text-muted">{active.context}</p>
          <ul className="mt-2 space-y-1 text-sm">
            {active.bullets.map((bullet) => (
              <li key={bullet}>{bullet}</li>
            ))}
          </ul>
          {active.repoUrl && (
            <a
              href={active.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-block text-sm underline"
            >
              repo ↗
            </a>
          )}
        </div>
      )}
    </div>
  );
}
