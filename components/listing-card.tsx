import Image from "next/image";
import Link from "next/link";
import { Panel } from "@/components/ui";
import { formatNaira, type MarketplaceListing } from "@/lib/admin-types";

export function ListingCard({ listing }: { listing: MarketplaceListing }) {
  const cover = listing.images[0];
  return (
    <Link href={`/products/${listing.slug}`} className="group block h-full">
      <Panel as="article" className="flex h-full flex-col overflow-hidden !p-0">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#111113]">
          {cover ? <Image src={cover.image_url} alt={cover.alt_text ?? listing.name} fill sizes="(max-width: 768px) 100vw, 380px" unoptimized className="object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-sm text-[var(--muted)]">Photo coming soon</div>}
          <span className="absolute left-3 top-3 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-[0.65rem] uppercase tracking-widest text-white">{listing.category.name}</span>
        </div>
        <div className="flex flex-1 flex-col p-5">
          <p className="text-[0.68rem] uppercase tracking-[0.16em] text-[var(--accent-soft)]">{listing.condition.replaceAll("_", " ")}</p>
          <h3 className="display-font mt-1.5 text-xl text-white">{listing.name}</h3>
          {listing.short_description ? <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--muted)]">{listing.short_description}</p> : null}
          <div className="mt-auto flex items-center justify-between pt-4"><span className="display-font text-lg text-white">{formatNaira(listing.price)}</span><span className="text-xs text-[var(--accent-soft)]">View details →</span></div>
        </div>
      </Panel>
    </Link>
  );
}
