import Link from "next/link";
import { notFound } from "next/navigation";
import { CarGallery } from "@/components/car-gallery";
import { Reveal } from "@/components/reveal";
import { PageSection, Panel } from "@/components/ui";
import { conditionLabel, formatMileage, formatNaira } from "@/lib/admin-types";
import { getCar } from "@/lib/public-api";

const SPEC_LABELS: Record<string, string> = {
  automatic: "Automatic",
  manual: "Manual",
  petrol: "Petrol",
  diesel: "Diesel",
  hybrid: "Hybrid",
  electric: "Electric",
};

type CarDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function CarDetailPage({ params }: CarDetailPageProps) {
  const { id } = await params;
  const car = await getCar(id);

  if (!car) {
    notFound();
  }

  const isAvailable = car.status === "available";

  return (
    <PageSection className="section-space">
      <Link href="/inventory" className="text-xs text-[var(--muted)] hover:text-white hover:underline">
        ← Back to Inventory
      </Link>

      <div className="mt-4 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <Reveal>
          <CarGallery images={car.images} alt={`${car.year} ${car.make} ${car.model}`} />
        </Reveal>

        <Reveal delay={0.1}>
          <Panel className="flex h-full flex-col">
            <p className="eyebrow">{conditionLabel(car.condition)}</p>
            <h1 className="display-font mt-2 text-2xl text-white sm:text-3xl">
              {car.year} {car.make} {car.model}
            </h1>

            <div className="mt-4 flex items-baseline gap-3">
              <span className="display-font text-3xl text-white">{formatNaira(car.price)}</span>
              {car.status !== "available" ? (
                <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.1em] text-[var(--muted)]">
                  {car.status}
                </span>
              ) : null}
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.14em] text-[var(--muted)]">Mileage</p>
                <p className="mt-1 text-white">{formatMileage(car.mileage)}</p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.14em] text-[var(--muted)]">Transmission</p>
                <p className="mt-1 text-white">{SPEC_LABELS[car.transmission]}</p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.14em] text-[var(--muted)]">Fuel Type</p>
                <p className="mt-1 text-white">{SPEC_LABELS[car.fuel_type]}</p>
              </div>
              <div className="rounded-xl border border-white/8 bg-white/[0.03] p-3">
                <p className="text-[0.65rem] uppercase tracking-[0.14em] text-[var(--muted)]">Color</p>
                <p className="mt-1 text-white">{car.color ?? "—"}</p>
              </div>
            </div>

            <div className="mt-auto pt-6">
              <div className="rounded-xl border border-[rgba(179,53,43,0.25)] bg-[rgba(179,53,43,0.08)] p-4">
                <p className="text-xs uppercase tracking-[0.12em] text-[var(--accent-soft)]">Reserve With Deposit</p>
                <p className="mt-1 text-2xl text-white">{formatNaira(car.deposit_amount)}</p>
                <p className="mt-1 text-xs text-[var(--muted)]">Secures this car while you finalize the purchase.</p>
              </div>
              {isAvailable ? (
                <Link
                  href={`/cars/${car.id}/reserve`}
                  className="auto-button auto-button-primary mt-4 w-full justify-center px-5 py-3.5 text-sm"
                >
                  Reserve This Car
                </Link>
              ) : (
                <button
                  type="button"
                  disabled
                  className="auto-button auto-button-secondary mt-4 w-full cursor-not-allowed justify-center px-5 py-3.5 text-sm opacity-50"
                >
                  {car.status === "reserved" ? "Currently Reserved" : "Sold"}
                </button>
              )}
            </div>
          </Panel>
        </Reveal>
      </div>

      {car.description ? (
        <Reveal delay={0.15}>
          <div className="mt-8">
            <p className="eyebrow">Description</p>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-[var(--muted)]">{car.description}</p>
          </div>
        </Reveal>
      ) : null}

      {car.features.length > 0 ? (
        <Reveal delay={0.2}>
          <div className="mt-8">
            <p className="eyebrow">Features</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {car.features.map((feature) => (
                <span
                  key={feature}
                  className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs text-[var(--text)]"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        </Reveal>
      ) : null}
    </PageSection>
  );
}
