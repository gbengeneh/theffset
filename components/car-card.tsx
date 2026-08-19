import Image from "next/image";
import Link from "next/link";
import { conditionLabel, formatMileage, formatNaira, type Car } from "@/lib/admin-types";
import { Panel } from "@/components/ui";

const STATUS_LABEL: Record<Car["status"], string> = {
  available: "Available",
  reserved: "Reserved",
  sold: "Sold",
};

const STATUS_CLASS: Record<Car["status"], string> = {
  available: "border-[rgba(120,200,150,0.3)] bg-[rgba(120,200,150,0.1)] text-[rgb(150,215,175)]",
  reserved: "border-[rgba(199,202,210,0.3)] bg-[rgba(199,202,210,0.1)] text-[var(--steel-soft)]",
  sold: "border-[rgba(220,120,120,0.3)] bg-[rgba(220,120,120,0.1)] text-[rgb(230,150,150)]",
};

export function CarCard({ car }: { car: Car }) {
  const cover = car.images[0]?.image_url;
  const isRemoteImage = Boolean(cover?.startsWith("http"));

  return (
    <Link href={`/cars/${car.id}`} className="group block">
      <Panel as="article" className="flex h-full flex-col overflow-hidden !p-0">
        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#111113]">
          {cover ? (
            <Image
              src={cover}
              alt={`${car.year} ${car.make} ${car.model}`}
              fill
              sizes="(max-width: 768px) 100vw, 380px"
              unoptimized={isRemoteImage}
              className="object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm text-[var(--muted)]">No photo yet</div>
          )}
          <span
            className={`absolute top-3 right-3 rounded-full border px-2.5 py-1 text-[0.65rem] uppercase tracking-[0.1em] ${STATUS_CLASS[car.status]}`}
          >
            {STATUS_LABEL[car.status]}
          </span>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <p className="text-[0.68rem] uppercase tracking-[0.16em] text-[var(--accent-soft)]">{conditionLabel(car.condition)}</p>
          <h3 className="display-font mt-1.5 text-xl text-white">
            {car.year} {car.make} {car.model}
          </h3>
          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted)]">
            <span>{formatMileage(car.mileage)}</span>
            <span>{car.transmission}</span>
            <span>{car.fuel_type}</span>
          </div>
          <div className="mt-auto flex items-center justify-between pt-4">
            <span className="display-font text-lg text-white">{formatNaira(car.price)}</span>
            <span className="text-xs text-[var(--accent-soft)] transition group-hover:underline">View Details →</span>
          </div>
        </div>
      </Panel>
    </Link>
  );
}
