"use client";

import { useState } from "react";

type ShopFiltersProps = {
  category?: string;
  filters: {
    q?: string;
    condition?: string;
    min_price?: string;
    max_price?: string;
    sort?: string;
  };
};

export function ShopFilters({ category, filters }: ShopFiltersProps) {
  const [open, setOpen] = useState(false);
  const activeCount = [
    filters.q,
    filters.condition,
    filters.min_price,
    filters.max_price,
    filters.sort && filters.sort !== "newest" ? filters.sort : undefined,
  ].filter(Boolean).length;

  return (
    <div className="glass-panel mt-4 overflow-hidden rounded-2xl sm:mt-5">
      <button
        type="button"
        className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left lg:hidden"
        aria-expanded={open}
        aria-controls="shop-filter-fields"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="flex items-center gap-2.5">
          <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current text-[var(--accent-soft)]" strokeWidth="1.8">
            <path d="M4 7h16M7 12h10M10 17h4" strokeLinecap="round" />
          </svg>
          <span className="text-sm font-medium text-white">Filters</span>
          {activeCount ? <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[var(--accent)] px-1.5 text-[0.65rem] font-semibold text-white">{activeCount}</span> : null}
        </span>
        <span className="flex items-center gap-2 text-xs text-[var(--muted)]">
          {open ? "Hide" : "Refine results"}
          <svg aria-hidden="true" viewBox="0 0 20 20" className={`h-4 w-4 fill-none stroke-current transition-transform ${open ? "rotate-180" : ""}`} strokeWidth="1.8">
            <path d="m6 8 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </button>

      <form
        id="shop-filter-fields"
        method="get"
        className={`${open ? "grid" : "hidden"} gap-3 border-t border-white/10 p-4 sm:grid-cols-2 lg:grid lg:grid-cols-3 lg:border-0`}
      >
        {category ? <input type="hidden" name="category" value={category} /> : null}
        <input className="form-input" name="q" defaultValue={filters.q} placeholder="Search products or SKU" />
        <select className="form-input" name="condition" defaultValue={filters.condition ?? ""}>
          <option value="">Any condition</option>
          <option value="new">New</option>
          <option value="used">Used</option>
          <option value="refurbished">Refurbished</option>
          <option value="certified_pre_owned">Certified pre-owned</option>
        </select>
        <select className="form-input" name="sort" defaultValue={filters.sort ?? "newest"}>
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <input className="form-input" name="min_price" type="number" min="0" defaultValue={filters.min_price} placeholder="Minimum price" />
        <input className="form-input" name="max_price" type="number" min="0" defaultValue={filters.max_price} placeholder="Maximum price" />
        <button className="auto-button auto-button-primary min-h-11 px-5">Apply filters</button>
      </form>
    </div>
  );
}
