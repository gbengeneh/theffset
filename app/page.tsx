import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { HeroBackground } from "@/components/hero-background";
import { HeroReveal } from "@/components/hero-reveal";
import { Reveal } from "@/components/reveal";
import { PageSection } from "@/components/ui";
import { getMarketplaceCategories, getMarketplaceListings } from "@/lib/public-api";

export default async function HomePage() {
  const [categories, featured] = await Promise.all([getMarketplaceCategories(), getMarketplaceListings({ featured: true })]);
  return <>
    <section className="relative overflow-hidden"><HeroBackground /><div className="container-shell relative py-24 md:py-32"><HeroReveal>
      <p className="eyebrow">One FFSET marketplace</p><h1 className="display-font mt-4 max-w-2xl text-4xl leading-[1.05] text-white sm:text-5xl md:text-6xl">Exceptional finds, across every part of your lifestyle.</h1>
      <p className="mt-5 max-w-xl text-[0.95rem] leading-7 text-[var(--muted)]">Discover verified autos, curated fashion, and trusted gadgets in one store. Every category keeps the details that matter to it.</p>
      <div className="mt-8 flex flex-wrap gap-4"><Link href="/shop" className="auto-button auto-button-primary px-6 py-3.5 text-sm">Explore the store</Link><Link href="/contact" className="auto-button auto-button-secondary px-6 py-3.5 text-sm">Talk to us</Link></div>
    </HeroReveal></div></section>
    <PageSection className="section-space"><Reveal><p className="eyebrow">Shop by category</p><h2 className="display-font mt-2 text-3xl text-white">A store built to grow.</h2></Reveal>
      <div className="mt-8 grid gap-4 md:grid-cols-3">{categories.map((category, index) => <Reveal key={category.id} delay={index * .06}><Link href={`/shop?category=${category.slug}`} className="glass-panel group block min-h-48 rounded-2xl p-6 transition hover:-translate-y-1 hover:border-white/25"><p className="text-xs uppercase tracking-[.18em] text-[var(--accent-soft)]">{String(index + 1).padStart(2, "0")}</p><h3 className="display-font mt-10 text-3xl text-white">{category.name}</h3><p className="mt-2 text-sm leading-6 text-[var(--muted)]">{category.description}</p><p className="mt-4 text-xs text-white">Explore {category.name} →</p></Link></Reveal>)}</div>
    </PageSection>
    {featured.length ? <PageSection className="section-space pt-0"><p className="eyebrow">Featured now</p><div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{featured.slice(0, 6).map((listing) => <ListingCard key={listing.id} listing={listing} />)}</div></PageSection> : null}
  </>;
}
