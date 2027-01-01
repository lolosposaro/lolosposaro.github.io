"use client";

import { useRef, useState } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";
import { PinnedSteps } from "./PinnedSteps";
import { VoxelBust } from "@/components/bust/VoxelBust";
import { loadBustVoxelData } from "@/components/bust/voxel-data";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

function stepTags(entry: TimelineEntryData): string[] {
  return entry.tags.length ? entry.tags : (entry.children?.flatMap((child) => child.tags) ?? []);
}

export function VoxelCareerChapter({ entries }: { entries: TimelineEntryData[] }) {
  const trackRef = useRef<HTMLDivElement>(null);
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
        <div className="flex h-full flex-col items-center justify-center gap-8">
          <div className="w-64">
            <VoxelBust data={loadBustVoxelData()} rotationProgress={rotationProgress} voxelSize={0.42} />
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {entries.map((entry, i) => (
              <button
                key={entry.id}
                type="button"
                data-testid={`chip-${entry.id}`}
                aria-current={i === activeStep}
                onClick={() => toggleDetail(entry.id)}
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-all duration-200 hover:scale-105 hover:border-accent ${
                  i === activeStep ? "scale-105 border-accent" : "border-foreground/15"
                }`}
              >
                {entry.logoSrc && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={entry.logoSrc} alt={`${entry.title} logo`} className="h-4 w-4 object-contain" />
                )}
                <span className="font-mono text-muted">{stepTags(entry).join(" · ")}</span>
              </button>
            ))}
          </div>
          {detailEntry && (
            <div
              data-testid="career-detail"
              className="max-h-40 max-w-md overflow-y-auto text-center text-sm"
            >
              <p className="font-semibold">{detailEntry.context}</p>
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
