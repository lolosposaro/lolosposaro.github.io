"use client";

import { motion, useScroll, useTransform } from "motion/react";
import type { RefObject } from "react";

export function TimelineSpine({ containerRef }: { containerRef: RefObject<HTMLElement | null> }) {
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });
  const top = useTransform(scrollYProgress, (value) => `${value * 100}%`);

  return (
    <div aria-hidden className="absolute top-0 left-0 h-full w-px bg-foreground/10">
      <motion.div className="absolute left-0 h-16 w-px bg-foreground" style={{ top }} />
    </div>
  );
}
