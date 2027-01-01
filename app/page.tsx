import { Hero } from "@/components/hero/Hero";
import { InfinityLoopDivider } from "@/components/chapters/InfinityLoopDivider";
import { VoxelCareerChapter } from "@/components/chapters/VoxelCareerChapter";
import { ProjectReel } from "@/components/reel/ProjectReel";
import { InfraDiagramsChapter } from "@/components/chapters/InfraDiagramsChapter";
import { Contact } from "@/components/contact/Contact";
import { timelineEntries } from "@/data/timeline";

export default function Home() {
  const careerEntries = timelineEntries.filter((entry) => entry.kind === "career");
  const projectEntries = timelineEntries.filter((entry) => entry.kind === "project");

  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-8">
      <Hero />
      <InfinityLoopDivider />
      <VoxelCareerChapter entries={careerEntries} />
      <ProjectReel entries={projectEntries} />
      <InfraDiagramsChapter />
      <Contact />
    </main>
  );
}
