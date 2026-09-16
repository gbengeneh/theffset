import Link from "next/link";
import Image from "next/image";
import { mediaUrl } from "@/lib/media";
import { ListingCard } from "@/components/listing-card";
import { HeroBackground } from "@/components/hero-background";
import { HeroReveal } from "@/components/hero-reveal";
import { Reveal } from "@/components/reveal";
import { PageSection } from "@/components/ui";
import { getMarketplaceCategories, getMarketplaceListings } from "@/lib/public-api";

export default async function HomePage() {
  const categories = await getMarketplaceCategories();
  const collections = await Promise.all(categories.map(async category => ({ category, listings: (await getMarketplaceListings({ category: category.slug })).slice(0, 3) })));
  return <>
    <section className="relative overflow-hidden"><HeroBackground /><div className="container-shell relative py-24 md:py-32"><HeroReveal>
      <p className="eyebrow">One FFSET marketplace</p><h1 className="display-font mt-4 max-w-2xl text-4xl leading-[1.05] text-white sm:text-5xl md:text-6xl">Exceptional finds, across every part of your lifestyle.</h1>
      <p className="mt-5 max-w-xl text-[0.95rem] leading-7 text-[var(--muted)]">Fashion, gadgets, vehicles, and more—explore each collection on its own terms. Pre-order your next find with clear fulfilment timing, or reserve a vehicle through our dedicated car collection.</p>
      <div className="mt-8 flex flex-wrap gap-4"><Link href="/shop" className="auto-button auto-button-primary px-6 py-3.5 text-sm">Explore the store</Link><Link href="/contact" className="auto-button auto-button-secondary px-6 py-3.5 text-sm">Talk to us</Link></div>
      <div className="mt-8 flex flex-wrap gap-2" aria-label="Explore collections">{categories.map(category=><Link key={category.id} href={`/shop?category=${category.slug}`} className="rounded-md border border-white/20 bg-black/30 px-4 py-2 text-xs text-white">{category.name} →</Link>)}</div>
    </HeroReveal></div></section>
    <PageSection className="section-space"><Reveal><p className="eyebrow">Shop by category</p><h2 className="display-font mt-2 text-3xl text-white">A store built to grow.</h2></Reveal>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{collections.map(({category,listings}, index) => {const image=category.image_url??listings[0]?.images[0]?.image_url;return <Reveal key={category.id} delay={index * .06}><Link href={`/shop?category=${category.slug}`} className="glass-panel group block h-full overflow-hidden rounded-lg transition hover:border-white/25">{image?<div className="relative aspect-[16/9]"><Image src={mediaUrl(image)} alt={category.name} fill unoptimized sizes="(max-width: 640px) 100vw, 380px" className="object-cover"/></div>:<div className="flex aspect-[16/9] items-center justify-center bg-white/5 text-4xl text-[var(--accent-soft)]">{String(index+1).padStart(2,"0")}</div>}<div className="p-4"><h3 className="display-font text-2xl text-white">{category.name}</h3><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{category.description}</p><p className="mt-3 text-xs text-white">{category.slug==="autos"?"Find and reserve a vehicle":"Explore the collection"} →</p></div></Link></Reveal>})}</div>
    </PageSection>
    {collections.filter(collection=>collection.listings.length).map(({category,listings})=><PageSection key={category.id} className="section-space pt-0"><div className="flex items-center justify-between gap-4"><div><p className="eyebrow">Explore {category.name}</p><h2 className="display-font mt-2 text-2xl text-white">{category.slug==="autos"?"Your next vehicle":"Discover your next find"}</h2></div><Link href={`/shop?category=${category.slug}`} className="text-xs text-[var(--accent-soft)]">View all →</Link></div><div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{listings.map(listing=><ListingCard key={listing.id} listing={listing}/>)}</div></PageSection>)}
  </>;
}
