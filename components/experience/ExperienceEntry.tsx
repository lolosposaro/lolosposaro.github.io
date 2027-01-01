"use client";

import { useState } from "react";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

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
  const [revealed, setRevealed] = useState(false);

  return (
    <div
      data-testid={`experience-${entry.id}`}
      onMouseEnter={() => setRevealed(true)}
      onMouseLeave={() => setRevealed(false)}
      onClick={() => setRevealed((r) => !r)}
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
          style={{ opacity: revealed ? 1 : 0 }}
          className="flex w-full flex-wrap gap-1.5 font-mono text-xs text-muted transition-opacity duration-200 sm:w-56 sm:shrink-0 sm:justify-end"
        >
          {entry.tags.map((tag) => (
            <span key={tag}>{tag}</span>
          ))}
        </div>
      </div>
      {entry.children?.map((child) => (
        <ExperienceEntry key={child.id} entry={child} dimmed={dimmed} nested />
      ))}
    </div>
  );
}
