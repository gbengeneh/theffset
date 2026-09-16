"use client";

import { useState } from "react";
import type { ShopFiltersInput } from "@/lib/public-api";

type ShopFiltersProps = {
  category?: string;
  filters: ShopFiltersInput;
};

export function ShopFilters({ category, filters }: ShopFiltersProps) {
  const [open, setOpen] = useState(false);
  const activeCount = Object.entries(filters).filter(([key, value]) => value && !["category", "page"].includes(key) && !(key === "sort" && value === "newest")).length;

  return (
    <div className="glass-panel mt-4 overflow-hidden rounded-lg sm:mt-5">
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
        <input aria-label="Search products or SKU" className="form-input" name="q" defaultValue={filters.q} placeholder="Search products or SKU" />
        <select aria-label="Product condition" className="form-input" name="condition" defaultValue={filters.condition ?? ""}>
          <option value="">Any condition</option>
          <option value="new">New</option>
          <option value="used">Used</option>
          <option value="refurbished">Refurbished</option>
          {category === "autos" ? <option value="certified_pre_owned">Certified pre-owned</option> : null}
        </select>
        <select aria-label="Sort products" className="form-input" name="sort" defaultValue={filters.sort ?? "newest"}>
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
        <input aria-label="Minimum price" className="form-input" name="min_price" type="number" min="0" defaultValue={filters.min_price} placeholder="Minimum price" />
        <input aria-label="Maximum price" className="form-input" name="max_price" type="number" min="0" defaultValue={filters.max_price} placeholder="Maximum price" />
        {category === "autos" ? <>
          <label><span className="form-label">Make</span><input className="form-input mt-1" name="make" defaultValue={filters.make} placeholder="Toyota" /></label>
          <label><span className="form-label">Model</span><input className="form-input mt-1" name="model" defaultValue={filters.model} placeholder="Camry" /></label>
          <label><span className="form-label">Year</span><input className="form-input mt-1" name="year" type="number" min={1900} max={new Date().getFullYear()+1} defaultValue={filters.year} /></label>
          <label><span className="form-label">Transmission</span><select className="form-input mt-1" name="transmission" defaultValue={filters.transmission ?? ""}><option value="">Any transmission</option><option value="automatic">Automatic</option><option value="manual">Manual</option></select></label>
          <label><span className="form-label">Fuel type</span><select className="form-input mt-1" name="fuel_type" defaultValue={filters.fuel_type ?? ""}><option value="">Any fuel</option>{["petrol","diesel","hybrid","electric"].map(value=><option key={value} value={value}>{value}</option>)}</select></label>
          <label><span className="form-label">Maximum mileage (km)</span><input className="form-input mt-1" name="max_mileage" type="number" min={0} defaultValue={filters.max_mileage} /></label>
        </> : null}
        {category === "fashion" ? <>
          <label><span className="form-label">Brand</span><input className="form-input mt-1" name="brand" defaultValue={filters.brand} /></label>
          <label><span className="form-label">Audience</span><select className="form-input mt-1" name="gender" defaultValue={filters.gender ?? ""}><option value="">Any audience</option>{["men","women","unisex","kids"].map(value=><option key={value} value={value}>{value}</option>)}</select></label>
          <label><span className="form-label">Size</span><input className="form-input mt-1" name="size" defaultValue={filters.size} placeholder="M" /></label>
          <label><span className="form-label">Colour</span><input className="form-input mt-1" name="color" defaultValue={filters.color} /></label>
          <label><span className="form-label">Material</span><input className="form-input mt-1" name="material" defaultValue={filters.material} /></label>
        </> : null}
        {category === "gadgets" ? <>{["brand","storage","memory"].map(field=><label key={field}><span className="form-label capitalize">{field === "memory" ? "Memory / RAM" : field}</span><input className="form-input mt-1" name={field} defaultValue={filters[field as keyof ShopFiltersInput]} /></label>)}</> : null}
        <button className="auto-button auto-button-primary min-h-10 px-5">Apply filters</button>
      </form>
    </div>
  );
}
