import { CV_PDF_PATH } from "@/data/assets";
import { LiveClock } from "./LiveClock";
import { TechHeroObject } from "./TechHeroObject";

const CAREER_START = new Date("2019-07-01");

function yearsOfExperience() {
  const ms = Date.now() - CAREER_START.getTime();
  return Math.floor(ms / (1000 * 60 * 60 * 24 * 365.25));
}

export function Hero() {
  return (
    <section className="py-16">
      <h1 className="text-6xl leading-[0.95] font-semibold tracking-[-0.04em] sm:text-8xl lg:text-9xl">
        Lorenzo Sposaro
      </h1>
      <p className="mt-4 max-w-md text-sm text-muted sm:text-base">
        Senior DevOps Engineer. Carpenter and qualified welder.
      </p>
      <p className="label mt-6 flex items-center gap-3 text-muted">
        <LiveClock timeZone="America/Montevideo" />
        <span>Montevideo, Uruguay</span>
        <span>{yearsOfExperience()}+ years experience</span>
      </p>
      <div className="mt-8 flex gap-3 text-xs">
        <a
          href={CV_PDF_PATH}
          download
          className="rounded-full bg-accent px-4 py-2 font-medium text-accent-foreground"
        >
          ↓ CV
        </a>
        <a
          href="https://github.com/lolosposaro"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-foreground/20 px-4 py-2"
        >
          GitHub ↗
        </a>
        <a
          href="https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-foreground/20 px-4 py-2"
        >
          LinkedIn ↗
        </a>
      </div>
      <TechHeroObject />
    </section>
  );
}
