"use client";

export function EntryScreen({ onEnter }: { onEnter: () => void }) {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
      <p className="font-mono text-sm text-muted">this is my CV</p>
      <h1 className="text-3xl font-semibold">Lorenzo Sposaro</h1>
      <div className="flex gap-4">
        <button
          type="button"
          onClick={onEnter}
          className="rounded-full bg-foreground px-5 py-2 text-sm text-background"
        >
          Enter with sound
        </button>
        <button
          type="button"
          onClick={onEnter}
          className="rounded-full border border-foreground/30 px-5 py-2 text-sm"
        >
          Enter without
        </button>
      </div>
    </div>
  );
}
