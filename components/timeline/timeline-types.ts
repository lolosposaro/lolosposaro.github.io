export type TimelineCategory = "globant" | "proyecto" | "homelab";
export type TimelineEntryKind = "career" | "project";

export type TimelineEntryData = {
  id: string;
  category: TimelineCategory;
  kind: TimelineEntryKind;
  title: string;
  context: string;
  dateStart: string | "present";
  dateEnd: string | "present";
  bullets: string[];
  tags: string[];
  repoUrl?: string;
  logoSrc?: string;
  imageSrc?: string;
  children?: TimelineEntryData[];
};
