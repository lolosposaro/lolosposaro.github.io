"use client";

import { motion } from "motion/react";

export function TimelineSpine({ progress }: { progress: number }) {
  return (
    <div
      aria-hidden
      className="absolute top-0 left-0 hidden h-full w-px bg-foreground/10 sm:block"
    >
      <motion.div
        className="absolute left-0 h-16 w-px bg-foreground"
        animate={{ top: `${progress * 100}%` }}
        transition={{ type: "spring", stiffness: 120, damping: 20 }}
      />
    </div>
  );
}
