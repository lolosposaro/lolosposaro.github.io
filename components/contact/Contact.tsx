import { CV_PDF_PATH } from "@/data/assets";

export function Contact() {
  return (
    <section className="border-t border-foreground/10 py-16">
      <h2 className="text-2xl font-semibold">Contact Me</h2>
      <p className="mt-2 text-muted">
        Open to interesting platform engineering challenges, DevOps consulting, and connecting
        with the community.
      </p>
      <div className="mt-6 flex flex-col gap-2 text-sm">
        <a href="mailto:sposarolorenzo@gmail.com" className="underline">
          sposarolorenzo@gmail.com
        </a>
        <a
          href="https://www.linkedin.com/in/lorenzo-sposaro-85b9b2180/"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          linkedin.com/in/lorenzo-sposaro
        </a>
        <a
          href="https://github.com/lolosposaro"
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          github.com/lolosposaro
        </a>
        <a href={CV_PDF_PATH} className="underline" download>
          Download CV
        </a>
      </div>
    </section>
  );
}
