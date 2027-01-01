"use client";

import { useEffect, useState } from "react";

function formatTime(timeZone: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date());
}

export function LiveClock({ timeZone }: { timeZone: string }) {
  // Starts at null so the server-rendered markup and the client's first
  // render match exactly; the real time is filled in after mount, since
  // the build-time clock would otherwise mismatch whatever minute a
  // visitor actually loads the static page in.
  const [time, setTime] = useState<string | null>(null);

  useEffect(() => {
    setTime(formatTime(timeZone));
    const id = setInterval(() => setTime(formatTime(timeZone)), 60_000);
    return () => clearInterval(id);
  }, [timeZone]);

  if (time === null) return null;
  return <span className="font-mono">{time}</span>;
}
