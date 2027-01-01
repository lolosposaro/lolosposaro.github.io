"use client";

import { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

const DOT_CLASS_BY_CATEGORY = {
  globant: "bg-accent-globant",
  proyecto: "bg-accent-proyecto",
  homelab: "bg-accent-homelab",
} as const;

export function ProjectReel({
  entries,
  dimmedId,
}: {
  entries: TimelineEntryData[];
  dimmedId?: (entry: TimelineEntryData) => boolean;
}) {
  const [activeId, setActiveId] = useState(
    () => entries.find((entry) => !entry.bullets.some((bullet) => bullet.startsWith("TODO")))?.id ?? entries[0]?.id,
  );
  const active = entries.find((entry) => entry.id === activeId);

  const imageRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: active ? imageRef : undefined,
    offset: ["start end", "start 0.6"],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);

  return (
    <div className="flex flex-col gap-8 sm:flex-row">
      <div className="flex gap-3 sm:flex-col">
        {entries.map((entry) => (
          <button
            key={entry.id}
            type="button"
            data-testid={`reel-dot-${entry.id}`}
            aria-label={entry.title}
            onMouseEnter={() => setActiveId(entry.id)}
            onClick={() => setActiveId(entry.id)}
            className="flex h-11 w-11 shrink-0 items-center justify-center"
          >
            <span
              className={`h-3 w-3 rounded-full transition-transform ${DOT_CLASS_BY_CATEGORY[entry.category]} ${
                entry.id === activeId ? "scale-150" : "opacity-50"
              } ${dimmedId?.(entry) ? "opacity-20" : ""}`}
            />
          </button>
        ))}
      </div>
      {active && (
        <div
          ref={imageRef}
          data-testid={`reel-panel-${active.id}`}
          className={`flex-1 transition-opacity duration-300 ${dimmedId?.(active) ? "opacity-30" : ""}`}
        >
          {active.imageSrc && (
            <div className="h-56 w-full overflow-hidden rounded">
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
