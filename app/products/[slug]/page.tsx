import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageSection, Panel } from "@/components/ui";
import { formatNaira } from "@/lib/admin-types";
import { getMarketplaceListing, getMarketplaceListings } from "@/lib/public-api";
import { AddToCart } from "@/components/add-to-cart";
import { ProductGallery } from "@/components/product-gallery";
import { ListingCard } from "@/components/listing-card";

export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const listing=await getMarketplaceListing(slug);if(!listing)return {title:"Product not found"};return {title:`${listing.name} | FFSET Store`,description:listing.short_description??listing.description?.slice(0,155),openGraph:{title:listing.name,description:listing.short_description??undefined,images:listing.images[0]?.image_url?[listing.images[0].image_url]:[]}}}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const listing = await getMarketplaceListing(slug);
  if (!listing) notFound();
  const related=(await getMarketplaceListings({category:listing.category.slug})).filter(item=>item.id!==listing.id).slice(0,3);
  const categoryDetails = listing.category.slug === "autos" ? listing.details : listing.category.slug === "fashion" ? listing.fashion_details : listing.category.slug === "gadgets" ? listing.gadget_details : null;
  const details = categoryDetails ? Object.entries(categoryDetails).filter(([key, value]) => !["type", "features", "specifications", "vin"].includes(key) && value !== null && (!Array.isArray(value) || value.length)) : [];
  return <PageSection className="section-space">
    <Link href={`/shop?category=${listing.category.slug}`} className="text-xs text-[var(--muted)] hover:text-white">← Back to {listing.category.name}</Link>
    <div className="mt-5 grid gap-8 lg:grid-cols-[1.2fr_1fr]">
      <ProductGallery listing={listing}/>
      <Panel className="flex flex-col"><p className="eyebrow">{listing.category.name} · {listing.condition.replaceAll("_", " ")}</p><h1 className="display-font mt-2 text-3xl text-white">{listing.name}</h1><p className="display-font mt-5 text-3xl text-white">{formatNaira(listing.price)}</p>{listing.short_description ? <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{listing.short_description}</p> : null}
        {details.length ? <dl className="mt-6 grid grid-cols-2 gap-3">{details.map(([key, value]) => <div key={key} className="rounded-xl border border-white/8 bg-white/[.03] p-3"><dt className="text-[.65rem] uppercase tracking-widest text-[var(--muted)]">{key.replaceAll("_", " ")}</dt><dd className="mt-1 capitalize text-white">{String(value)}</dd></div>)}</dl> : null}
        <AddToCart listing={listing} />
      </Panel>
    </div>
    {listing.description ? <div className="mt-8 max-w-3xl"><p className="eyebrow">Description</p><p className="mt-3 whitespace-pre-line text-sm leading-7 text-[var(--muted)]">{listing.description}</p></div> : null}
    {related.length?<div className="mt-14"><p className="eyebrow">You may also like</p><div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{related.map(item=><ListingCard key={item.id} listing={item}/>)}</div></div>:null}
  </PageSection>;
}
