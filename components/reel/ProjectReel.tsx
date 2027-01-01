"use client";

import { useState } from "react";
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
  const [activeId, setActiveId] = useState(entries[0]?.id);
  const active = entries.find((entry) => entry.id === activeId);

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
            className={`h-3 w-3 rounded-full transition-transform ${DOT_CLASS_BY_CATEGORY[entry.category]} ${
              entry.id === activeId ? "scale-150" : "opacity-50"
            } ${dimmedId?.(entry) ? "opacity-20" : ""}`}
          />
        ))}
      </div>
      {active && (
        <div className="flex-1">
          {active.imageSrc && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={active.imageSrc}
              alt={active.title}
              className="h-56 w-full rounded object-cover"
            />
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
