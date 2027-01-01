"use client";

import { useEffect, useState, type RefObject } from "react";

export function useScrollProgress(ref: RefObject<HTMLElement | null>): number {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      if (entry) setProgress(entry.intersectionRatio);
    });
    observer.observe(node);

    return () => observer.disconnect();
  }, [ref]);

  return progress;
}
