"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform, useMotionValueEvent } from "motion/react";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

const SCROLL_REVEAL_THRESHOLD = 0.5;

function formatRange(dateStart: string, dateEnd: string) {
  if (dateStart === dateEnd) return dateStart;
  return `${dateStart}–${dateEnd}`;
}

export function ExperienceEntry({
  entry,
  dimmed = false,
  nested = false,
}: {
  entry: TimelineEntryData;
  dimmed?: boolean;
  nested?: boolean;
}) {
  const [interactionRevealed, setInteractionRevealed] = useState(false);
  const [scrollRevealed, setScrollRevealed] = useState(false);
  const revealed = interactionRevealed || scrollRevealed;

  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start 0.6"] });
  const entranceOpacity = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const entranceY = useTransform(scrollYProgress, [0, 1], [24, 0]);
  useMotionValueEvent(scrollYProgress, "change", (value) => {
    setScrollRevealed(value >= SCROLL_REVEAL_THRESHOLD);
  });

  function toggleInteractionRevealed() {
    setInteractionRevealed((r) => !r);
  }

  function handleKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleInteractionRevealed();
    }
  }

  return (
    <motion.div
      ref={ref}
      style={{ opacity: entranceOpacity, y: entranceY }}
      data-testid={`experience-${entry.id}`}
      role="button"
      tabIndex={0}
      aria-expanded={revealed}
      onMouseEnter={() => setInteractionRevealed(true)}
      onMouseLeave={() => setInteractionRevealed(false)}
      onClick={toggleInteractionRevealed}
      onKeyDown={handleKeyDown}
      className={`cursor-pointer border-t border-foreground/10 py-6 transition-opacity duration-300 ${
        dimmed ? "opacity-30" : ""
      } ${nested ? "ml-4 border-l pl-4" : ""}`}
    >
      <div className="flex flex-wrap items-center gap-4 sm:flex-nowrap sm:gap-6">
        <div className="flex w-16 shrink-0 flex-col items-center gap-1 font-mono text-xs text-muted">
          {entry.logoSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={entry.logoSrc} alt={`${entry.title} logo`} className="h-8 w-8 object-contain" />
          )}
          <span>{formatRange(entry.dateStart, entry.dateEnd)}</span>
        </div>
        <div className="min-w-0 flex-1">
          <h3 className="text-lg font-semibold">{entry.title}</h3>
          <p className="text-sm text-muted">{entry.context}</p>
        </div>
        <div
          data-testid={`stack-${entry.id}`}
          style={{ opacity: revealed ? 1 : 0 }}
          className="flex w-full flex-wrap gap-1.5 font-mono text-xs text-muted transition-opacity duration-200 sm:w-56 sm:shrink-0 sm:justify-end"
        >
          {entry.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
      {entry.bullets.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-sm">
          {entry.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}
      {entry.children?.map((child) => (
        <ExperienceEntry key={child.id} entry={child} dimmed={dimmed} nested />
      ))}
    </motion.div>
  );
}
