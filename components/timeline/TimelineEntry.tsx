"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { TimelineEntryData } from "./timeline-types";

const DOT_CLASS_BY_CATEGORY = {
  globant: "bg-accent-globant",
  proyecto: "bg-accent-proyecto",
  homelab: "bg-accent-homelab",
} as const;

function formatRange(dateStart: string, dateEnd: string) {
  if (dateStart === dateEnd) return dateStart;
  return `${dateStart}–${dateEnd}`;
}

export function TimelineEntry({
  entry,
  dimmed,
  nested = false,
}: {
  entry: TimelineEntryData;
  dimmed: boolean;
  nested?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "start 0.6"],
  });
  const revealOpacity = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const revealY = useTransform(scrollYProgress, [0, 1], [32, 0]);
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <motion.div
      ref={ref}
      style={{ opacity: revealOpacity, y: revealY }}
      data-testid={`entry-${entry.id}`}
      className={`border-t border-foreground/10 py-8 transition-opacity duration-300 ${
        dimmed ? "opacity-30" : ""
      } ${nested ? "ml-4 border-l border-foreground/10 pl-4" : ""}`}
    >
      <div className="flex items-center gap-2 font-mono text-xs text-muted">
        <span className={`h-1.5 w-1.5 rounded-full ${DOT_CLASS_BY_CATEGORY[entry.category]}`} />
        {formatRange(entry.dateStart, entry.dateEnd)}
        {entry.logoSrc && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={entry.logoSrc} alt={`${entry.title} logo`} className="h-5 w-auto" />
        )}
      </div>
      <h3 className="mt-1 text-xl font-semibold">{entry.title}</h3>
      <p className="text-sm text-muted">{entry.context}</p>
      {entry.bullets.length > 0 && (
        <ul className="mt-4 space-y-1.5 text-base">
          {entry.bullets.map((bullet) => (
            <li key={bullet}>{bullet}</li>
          ))}
        </ul>
      )}
      {entry.tags.length > 0 && (
        <p className="mt-4 font-mono text-xs text-muted">{entry.tags.join(" │ ")}</p>
      )}
      {entry.imageSrc && (
        <div className="mt-4 overflow-hidden rounded">
          <motion.img
            src={entry.imageSrc}
            alt={entry.title}
            style={{ y: imageParallaxY }}
            className="h-56 w-full scale-110 object-cover"
          />
        </div>
      )}
      {entry.repoUrl && (
        <a
          href={entry.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-2 inline-block text-sm underline"
        >
          repo ↗
        </a>
      )}
      {entry.children?.map((child) => (
        <TimelineEntry key={child.id} entry={child} dimmed={dimmed} nested />
      ))}
    </motion.div>
  );
}
