"use client";

import { useState, type ReactNode, type RefObject } from "react";
import { useScroll, useMotionValueEvent } from "motion/react";

export function PinnedSteps({
  trackRef,
  stepCount,
  heightPerStepVh = 100,
  children,
}: {
  trackRef: RefObject<HTMLDivElement | null>;
  stepCount: number;
  heightPerStepVh?: number;
  children: (activeStep: number) => ReactNode;
}) {
  const [activeStep, setActiveStep] = useState(0);
  const { scrollYProgress } = useScroll({ target: trackRef, offset: ["start start", "end end"] });

  useMotionValueEvent(scrollYProgress, "change", (progress) => {
    if (stepCount <= 1) {
      setActiveStep(0);
      return;
    }
    setActiveStep(Math.min(stepCount - 1, Math.max(0, Math.floor(progress * stepCount))));
  });

  return (
    <div ref={trackRef} style={{ height: `${stepCount * heightPerStepVh}vh` }}>
      <div
        data-testid="pinned-steps-viewport"
        className="sticky top-16 h-[calc(100vh-4rem)] overflow-hidden"
      >
        {children(activeStep)}
      </div>
    </div>
  );
}
