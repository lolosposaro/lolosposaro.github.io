import { ExperienceEntry } from "./ExperienceEntry";
import type { TimelineEntryData } from "@/components/timeline/timeline-types";

export function ExperienceSection({
  entries,
  dimmedId,
}: {
  entries: TimelineEntryData[];
  dimmedId?: (entry: TimelineEntryData) => boolean;
}) {
  return (
    <div>
      {entries.map((entry) => (
        <ExperienceEntry key={entry.id} entry={entry} dimmed={dimmedId?.(entry) ?? false} />
      ))}
    </div>
  );
}
