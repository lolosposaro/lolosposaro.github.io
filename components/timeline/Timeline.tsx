"use client";

import { useRef, useState } from "react";
import { FilterControl } from "./FilterControl";
import { TimelineSpine } from "./TimelineSpine";
import { ExperienceSection } from "@/components/experience/ExperienceSection";
import { ProjectReel } from "@/components/reel/ProjectReel";
import { timelineEntries as defaultEntries } from "@/data/timeline";
import type { TimelineCategory, TimelineEntryData } from "./timeline-types";

type Filter = TimelineCategory | "todo";

export function Timeline({ entries = defaultEntries }: { entries?: TimelineEntryData[] }) {
  const [activeFilter, setActiveFilter] = useState<Filter>("todo");
  const containerRef = useRef<HTMLDivElement>(null);
  const careerEntries = entries.filter((entry) => entry.kind === "career");
  const projectEntries = entries.filter((entry) => entry.kind === "project");
  const dimmedId = (entry: TimelineEntryData) =>
    activeFilter !== "todo" && entry.category !== activeFilter;

  return (
    <section className="relative">
      <div className="sticky top-0 z-10 bg-background py-4">
        <FilterControl active={activeFilter} onChange={setActiveFilter} />
      </div>
      <div ref={containerRef} className="relative pl-6 sm:pl-10">
        <TimelineSpine containerRef={containerRef} />
        <ExperienceSection entries={careerEntries} dimmedId={dimmedId} />
        <div className="border-t border-foreground/10 py-8">
          <ProjectReel entries={projectEntries} dimmedId={dimmedId} />
        </div>
      </div>
    </section>
  );
}
