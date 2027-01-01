"use client";

import { useRef, useState } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";
import { PinnedSteps } from "./PinnedSteps";
import { VoxelBust } from "@/components/bust/VoxelBust";
import { loadBustVoxelData } from "@/components/bust/voxel-data";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

function stepTags(entry: TimelineEntryData): string[] {
  const tags = entry.tags.length ? entry.tags : (entry.children?.flatMap((child) => child.tags) ?? []);
  return [...new Set(tags)];
}

function formatRange(dateStart: string, dateEnd: string): string {
  return dateStart === dateEnd ? dateStart : `${dateStart}–${dateEnd}`;
}

export function VoxelCareerChapter({ entries }: { entries: TimelineEntryData[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [bustData] = useState(() => loadBustVoxelData());
  const [rotationProgress, setRotationProgress] = useState(0);
  const [detailId, setDetailId] = useState<string | null>(null);

  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });
  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    setRotationProgress(progress);
  });

  function toggleDetail(id: string) {
    setDetailId((current) => (current === id ? null : id));
  }

  const detailEntry = entries.find((entry) => entry.id === detailId);

  return (
    <PinnedSteps trackRef={trackRef} stepCount={entries.length}>
      {(activeStep) => (
        <div className="flex h-full flex-col items-center justify-start gap-8 overflow-y-auto py-8">
          <p className="label absolute top-4 left-4 text-muted">03 — Career</p>
          <div className="w-64 shrink-0">
            <VoxelBust data={bustData} rotationProgress={rotationProgress} voxelSize={0.42} />
          </div>
          <div className="flex max-w-full flex-wrap justify-center gap-3">
            {entries.map((entry, i) => (
              <button
                key={entry.id}
                type="button"
                data-testid={`chip-${entry.id}`}
                aria-label={entry.title}
                aria-current={i === activeStep}
                aria-expanded={detailId === entry.id}
                onClick={() => toggleDetail(entry.id)}
                className={`flex min-w-0 max-w-[94%] items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-left text-xs shadow-sm transition-all duration-200 hover:scale-105 hover:border-accent hover:shadow-md ${
                  i === activeStep ? "scale-105 border-accent" : "border-foreground/15"
                }`}
              >
                {entry.logoSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={entry.logoSrc} alt="" className="h-4 w-4 shrink-0 object-contain" />
                )}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate font-semibold">{entry.title}</span>
                  <span className="font-mono text-[10px] text-wrap break-words text-muted">
                    {formatRange(entry.dateStart, entry.dateEnd)} · {stepTags(entry).join(" · ")}
                  </span>
                </span>
              </button>
            ))}
          </div>
          {detailEntry && (
            <div data-testid="career-detail" className="max-w-md text-center text-sm">
              <p className="font-semibold">{detailEntry.title}</p>
              <p className="text-muted">
                {detailEntry.context} · {formatRange(detailEntry.dateStart, detailEntry.dateEnd)}
              </p>
              <ul className="mt-2 space-y-1 text-muted">
                {detailEntry.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
              <p className="mt-2 font-mono text-xs text-muted">{stepTags(detailEntry).join(" · ")}</p>
            </div>
          )}
        </div>
      )}
    </PinnedSteps>
  );
}
