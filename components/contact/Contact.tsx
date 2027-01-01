import { CV_PDF_PATH } from "@/data/assets";

export function Contact() {
  return (
    <section className="border-t border-foreground/10 py-20">
      <h2 className="text-4xl font-semibold sm:text-5xl">Contact Me</h2>
      <p className="mt-3 text-muted">
        Open to interesting platform engineering challenges, DevOps consulting, and connecting
        with the community.
      </p>
      <div className="mt-8 flex flex-col gap-2 text-sm">
        <a href="mailto:sposarolorenzo@gmail.com" className="underline decoration-accent hover:text-accent">
          sposarolorenzo@gmail.com
        </a>
        <a
          href="https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-accent hover:text-accent"
        >
          linkedin.com/in/lorenzo-sposaro
        </a>
        <a
          href="https://github.com/lolosposaro"
          target="_blank"
          rel="noopener noreferrer"
          className="underline decoration-accent hover:text-accent"
        >
          github.com/lolosposaro
        </a>
        <a href={CV_PDF_PATH} className="underline decoration-accent hover:text-accent" download>
          Download CV
        </a>
      </div>
    </section>
  );
}
