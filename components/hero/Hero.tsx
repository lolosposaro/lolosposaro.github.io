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
      <h1 className="text-4xl font-semibold sm:text-6xl">Lorenzo Sposaro</h1>
      <p className="mt-2 text-xl text-muted">
        Senior DevOps Engineer. Carpenter and qualified welder.
      </p>
      <p className="mt-6 flex items-center gap-2 font-mono text-sm text-muted">
        <LiveClock timeZone="America/Montevideo" />
        <span>Montevideo, Uruguay</span>
        <span>{yearsOfExperience()}+ years experience</span>
      </p>
      <div className="mt-8 flex gap-6 text-sm">
        <a href={CV_PDF_PATH} className="underline" download>
          ↓ CV
        </a>
        <a
          href="https://github.com/lolosposaro"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          GitHub ↗
        </a>
        <a
          href="https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          LinkedIn ↗
        </a>
      </div>
      <TechHeroObject />
    </section>
  );
}
