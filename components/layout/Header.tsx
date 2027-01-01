import type { ReactNode } from "react";
import { CV_PDF_PATH } from "@/data/assets";

export function Header({ children }: { children?: ReactNode }) {
  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-foreground/10 bg-background/80 px-4 backdrop-blur-md sm:px-8">
      <a href="#" className="font-brand text-2xl">
        Lorenzo Sposaro<span className="text-accent">.</span>
      </a>
      <div className="flex items-center gap-4">
        <a
          href={CV_PDF_PATH}
          download
          className="rounded-full bg-accent px-4 py-1.5 text-xs font-medium text-accent-foreground"
        >
          ↓ CV
        </a>
        {children}
      </div>
    </header>
  );
}
