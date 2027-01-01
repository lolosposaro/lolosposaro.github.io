import { CV_PDF_PATH } from "@/data/assets";

export function Contact() {
  return (
    <section className="border-t border-foreground/10 py-20">
      <h2 className="text-5xl leading-[0.95] font-semibold tracking-[-0.04em] sm:text-6xl">
        Contact Me
      </h2>
      <p className="mt-3 max-w-md text-sm text-muted">
        Open to interesting platform engineering challenges, DevOps consulting, and connecting
        with the community.
      </p>
      <div className="mt-8 flex flex-wrap gap-3 text-xs">
        <a
          href="mailto:sposarolorenzo@gmail.com"
          className="rounded-full bg-accent px-4 py-2 font-medium text-accent-foreground"
        >
          sposarolorenzo@gmail.com
        </a>
        <a
          href="https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-foreground/20 px-4 py-2"
        >
          linkedin.com/in/lorenzo-sposaro
        </a>
        <a
          href="https://github.com/lolosposaro"
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-full border border-foreground/20 px-4 py-2"
        >
          github.com/lolosposaro
        </a>
        <a
          href={CV_PDF_PATH}
          className="rounded-full border border-foreground/20 px-4 py-2"
          download
        >
          Download CV
        </a>
      </div>
    </section>
  );
}
