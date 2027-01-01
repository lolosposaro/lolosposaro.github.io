"use client";

import type { TimelineCategory } from "./timeline-types";

type Filter = TimelineCategory | "todo";

const OPTIONS: { value: Filter; label: string; dotClassName?: string }[] = [
  { value: "todo", label: "todo" },
  { value: "globant", label: "Globant", dotClassName: "bg-accent-globant" },
  { value: "proyecto", label: "Proyectos", dotClassName: "bg-accent-proyecto" },
  { value: "homelab", label: "Homelab", dotClassName: "bg-accent-homelab" },
];

export function FilterControl({
  active,
  onChange,
}: {
  active: Filter;
  onChange: (value: Filter) => void;
}) {
  return (
    <div className="flex items-center gap-4 font-mono text-xs">
      {OPTIONS.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={active === option.value}
          className={`flex items-center gap-1.5 ${
            active === option.value ? "text-foreground" : "text-muted"
          }`}
        >
          {option.dotClassName && (
            <span className={`h-1.5 w-1.5 rounded-full ${option.dotClassName}`} />
          )}
          {option.label}
        </button>
      ))}
    </div>
  );
}
