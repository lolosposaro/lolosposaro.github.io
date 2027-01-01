import { Hero } from "@/components/hero/Hero";
import { Timeline } from "@/components/timeline/Timeline";
import { Contact } from "@/components/contact/Contact";

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl px-4 sm:px-8">
      <Hero />
      <Timeline />
      <Contact />
    </main>
  );
}
