"use client";

import { useRef, useState } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";
import { CV_PDF_PATH } from "@/data/assets";
import { LiveClock } from "./LiveClock";
import { EntryScreen } from "./EntryScreen";
import { TechHeroObject } from "./TechHeroObject";
import { VoxelBust } from "@/components/bust/VoxelBust";
import { loadBustVoxelData } from "@/components/bust/voxel-data";

const CAREER_START = new Date("2019-07-01");
const bustData = loadBustVoxelData();

function yearsOfExperience() {
  const ms = Date.now() - CAREER_START.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24 * 365.25));
}

function BustChapter() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const [rotationProgress, setRotationProgress] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (value) => setRotationProgress(value));

  return (
    <div ref={ref} className="py-16">
      <div className="mx-auto w-64 sm:w-80">
        <VoxelBust data={bustData} rotationProgress={rotationProgress} voxelSize={0.42} />
      </div>
    </div>
  );
}

export function Hero() {
  const [entered, setEntered] = useState(false);

  if (!entered) {
    return <EntryScreen onEnter={() => setEntered(true)} />;
  }

  return (
    <>
      <section className="py-16">
        <h1 className="text-4xl font-semibold sm:text-6xl">Lorenzo Sposaro</h1>
        <p className="mt-2 text-xl text-muted">
          Senior DevOps Engineer. Carpenter and qualified welder.
        </p>
        <p className="mt-6 flex items-center gap-2 font-mono text-sm text-muted">
          <LiveClock timeZone="America/Montevideo" />
          <span>Montevideo, Uruguay</span>
          <span>{yearsOfExperience()}+ years experience</span>
        </p>
        <div className="mt-8 flex gap-6 text-sm">
          <a href={CV_PDF_PATH} className="underline" download>
            ↓ CV
          </a>
          <a
            href="https://github.com/lolosposaro"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            GitHub ↗
          </a>
          <a
            href="https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
          >
            LinkedIn ↗
          </a>
        </div>
        <TechHeroObject />
      </section>
      <BustChapter />
    </>
  );
}
