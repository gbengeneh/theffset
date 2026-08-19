import { Reveal } from "@/components/reveal";
import { PageSection } from "@/components/ui";

const pillars = [
  {
    title: "Careful Selection",
    description: "Every car that joins our inventory is inspected for mechanical condition, history, and value before it's listed.",
  },
  {
    title: "Honest Pricing",
    description: "No inflated sticker prices or last-minute add-ons — what's listed is what you pay, deposit included.",
  },
  {
    title: "A Name You Know",
    description: "FFSET Autos is run by the same team behind FFSET Lounge, Akure — built on the same reputation for service.",
  },
];

export default function AboutPage() {
  return (
    <PageSection className="section-space">
      <Reveal>
        <p className="eyebrow">About FFSET Autos</p>
        <h1 className="display-font mt-2 max-w-2xl text-3xl text-white sm:text-4xl">
          A car buying experience built on trust, not pressure.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--muted)]">
          FFSET Autos grew out of FFSET Lounge, Akure — a business built on hospitality, consistency, and
          doing right by customers. We bring that same standard to car sales: hand-picked new and used
          vehicles, transparent pricing, and a simple online reservation process so you can hold the car
          you want while you finalize the details.
        </p>
      </Reveal>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {pillars.map((pillar, index) => (
          <Reveal key={pillar.title} delay={index * 0.08}>
            <div className="glass-panel h-full rounded-2xl p-5">
              <h2 className="display-font text-lg text-white">{pillar.title}</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{pillar.description}</p>
            </div>
          </Reveal>
        ))}
      </div>
    </PageSection>
  );
}
