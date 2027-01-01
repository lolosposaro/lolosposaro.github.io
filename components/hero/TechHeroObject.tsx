"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";

/**
 * Replaces the moss-covered-rock floating object from the kevjsx.in
 * reference with something that reads as Lorenzo's world instead of a
 * generic "nature" motif: a small floating server block with status
 * LEDs in the three timeline accent colors.
 */
export function TechHeroObject() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const rotate = useTransform(scrollYProgress, [0, 1], [-6, 6]);
  const y = useTransform(scrollYProgress, [0, 1], [-16, 16]);

  return (
    <div ref={ref} className="flex justify-center py-8">
      <motion.div
        style={{ rotate, y }}
        className="flex w-40 flex-col gap-2 rounded-lg border border-foreground/20 bg-foreground/5 p-3 shadow-sm"
      >
        {[0, 1, 2].map((row) => (
          <div
            key={row}
            className="flex items-center gap-2 rounded border border-foreground/10 px-2 py-1.5"
          >
            <span className="h-2 w-2 rounded-full bg-accent-globant" />
            <span className="h-2 w-2 rounded-full bg-accent-proyecto" />
            <span className="h-2 w-2 rounded-full bg-accent-homelab" />
            <span className="ml-auto h-1 w-10 rounded-full bg-foreground/15" />
          </div>
        ))}
      </motion.div>
    </div>
  );
}
