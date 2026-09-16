import Link from "next/link";
import { ListingCard } from "@/components/listing-card";
import { Reveal } from "@/components/reveal";
import { ShopFilters } from "@/components/shop-filters";
import { PageSection } from "@/components/ui";
import { getMarketplaceCategories, getMarketplacePage, type ShopFiltersInput } from "@/lib/public-api";

type ShopParams=ShopFiltersInput;
export default async function ShopPage({searchParams}:{searchParams:Promise<ShopParams>}){
  const incoming=await searchParams;
  const categories=await getMarketplaceCategories();
  const selected=categories.flatMap(category=>[category,...category.children]).find(category=>category.slug===incoming.category);
  const allowed=["q","condition","min_price","max_price","sort","page",...(selected?.slug==="autos"?["make","model","year","transmission","fuel_type","max_mileage"]:selected?.slug==="fashion"?["brand","gender","size","color","material"]:selected?.slug==="gadgets"?["brand","storage","memory"]:[])];
  const filters:ShopFiltersInput={...Object.fromEntries(Object.entries(incoming).filter(([key])=>allowed.includes(key))),...(selected?{category:selected.slug}:{})};
  const page=await getMarketplacePage(filters);const listings=page.data;
  const pageHref=(number:number)=>{const params=new URLSearchParams();Object.entries({...filters,page:String(number)}).forEach(([key,value])=>{if(value)params.set(key,value)});return `/shop?${params}`};
  return <PageSection className="section-space">
    <Reveal><p className="eyebrow">FFSET marketplace</p><h1 className="display-font mt-2 text-4xl text-white">{selected?.name??"Shop all"}</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--muted)]">{selected?.description??"Browse autos, fashion, gadgets, and every new collection from one catalogue."}</p></Reveal>
    <div className="scrollbar-none mt-7 flex gap-2 overflow-x-auto pb-2" aria-label="Product categories"><Link href="/shop" className={`whitespace-nowrap rounded-full border px-5 py-2.5 text-sm transition ${!selected?"border-[var(--accent)] bg-[rgba(179,53,43,.16)] text-white":"border-white/10 text-[var(--muted)] hover:text-white"}`}>All products</Link>{categories.map(category=><Link key={category.id} href={`/shop?category=${category.slug}`} className={`whitespace-nowrap rounded-full border px-5 py-2.5 text-sm transition ${selected?.slug===category.slug?"border-[var(--accent)] bg-[rgba(179,53,43,.16)] text-white":"border-white/10 text-[var(--muted)] hover:text-white"}`}>{category.name}</Link>)}</div>
    <ShopFilters key={selected?.slug??"all"} category={selected?.slug} filters={filters}/>
    <div className="mt-3 flex items-center justify-between text-xs text-[var(--muted)]"><span>{page.meta.total} results · {selected?.slug==="autos"?"Vehicle specifications and reservations":"Pre-orders and ready-stock collections"}</span><Link href={selected?`/shop?category=${selected.slug}`:"/shop"} className="text-[var(--accent-soft)] hover:underline">Clear filters</Link></div>
    {listings.length?<><div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{listings.map(listing=><ListingCard key={listing.id} listing={listing}/>)}</div>{page.meta.last_page>1?<nav className="mt-8 flex items-center justify-center gap-3">{page.meta.current_page>1?<Link className="auto-button auto-button-secondary" href={pageHref(page.meta.current_page-1)}>Previous</Link>:null}<span className="text-sm text-[var(--muted)]">Page {page.meta.current_page} of {page.meta.last_page}</span>{page.meta.current_page<page.meta.last_page?<Link className="auto-button auto-button-secondary" href={pageHref(page.meta.current_page+1)}>Next</Link>:null}</nav>:null}</>:<div className="glass-panel mt-8 rounded-2xl p-10 text-center"><h2 className="display-font text-xl text-white">No matching products</h2><p className="mt-2 text-sm text-[var(--muted)]">Try clearing the filters or choose another category.</p></div>}
  </PageSection>
}
