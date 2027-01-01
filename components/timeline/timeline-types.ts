export type TimelineCategory = "globant" | "proyecto" | "homelab";

export type TimelineEntryData = {
  id: string;
  category: TimelineCategory;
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
