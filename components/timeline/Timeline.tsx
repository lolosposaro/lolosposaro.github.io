"use client";

import { useRef, useState } from "react";
import { FilterControl } from "./FilterControl";
import { TimelineEntry } from "./TimelineEntry";
import { TimelineSpine } from "./TimelineSpine";
import { useScrollProgress } from "./useScrollProgress";
import { timelineEntries as defaultEntries } from "@/data/timeline";
import type { TimelineCategory, TimelineEntryData } from "./timeline-types";

type Filter = TimelineCategory | "todo";

export function Timeline({ entries = defaultEntries }: { entries?: TimelineEntryData[] }) {
  const [activeFilter, setActiveFilter] = useState<Filter>("todo");
  const containerRef = useRef<HTMLDivElement>(null);
  const progress = useScrollProgress(containerRef);

  return (
    <section className="relative">
      <div className="sticky top-0 z-10 bg-background py-4">
        <FilterControl active={activeFilter} onChange={setActiveFilter} />
      </div>
      <div ref={containerRef} className="relative pl-6 sm:pl-10">
        <TimelineSpine progress={progress} />
        {entries.map((entry) => (
          <TimelineEntry
            key={entry.id}
            entry={entry}
            dimmed={activeFilter !== "todo" && entry.category !== activeFilter}
          />
        ))}
      </div>
    </section>
  );
}
