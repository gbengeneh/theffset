"use client";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import type { MarketplaceListing } from "@/lib/admin-types";

export function AddToCart({listing}:{listing:MarketplaceListing}){
  const {add}=useCart(); const fashion=listing.category.slug==="fashion"?listing.fashion_details:null; const genders=fashion?.genders??[]; const sizes=fashion?.sizes??[]; const colors=fashion?.colors??[];
  const preorder=listing.attributes.order_mode==="pre_order"; const vehicle=listing.category.slug==="autos";
  const [gender,setGender]=useState(""); const [size,setSize]=useState(""); const [color,setColor]=useState(""); const [message,setMessage]=useState<string|null>(null);
  function addSelected(purchase:"full"|"deposit"="full"){if(genders.length&&!gender){setMessage("Please select a gender.");return}if(sizes.length&&!size){setMessage("Please select a size.");return}if(colors.length&&!color){setMessage("Please select a color.");return}const options={...(gender?{gender}:{}),...(size?{size}:{}),...(color?{color}:{})};const variant=listing.variants.find(item=>Object.entries(options).every(([key,value])=>item.options[key]===value));if(listing.variants.length&&(!variant||!variant.is_active||(!preorder&&variant.stock_quantity<1))){setMessage("That option combination is currently unavailable.");return}add(listing,purchase,options,variant?.id);setMessage("Added to your cart.")}
  return <div className="mt-7 space-y-4">
    {preorder?<div className="rounded-md border border-[var(--accent)]/30 bg-white/5 p-3 text-sm"><p className="font-semibold text-white">Available for pre-order</p><p className="mt-1 text-[var(--muted)]">Sourced after your order. Estimated fulfilment: {String(listing.attributes.lead_time??"Contact us to confirm timing before ordering.")}</p></div>:null}
    {vehicle&&listing.details?.features.length?<div><p className="form-label">Vehicle features</p><ul className="mt-2 grid grid-cols-2 gap-2 text-xs text-[var(--muted)]">{listing.details.features.map(feature=><li key={feature}>{feature}</li>)}</ul></div>:null}
    {genders.length?<label className="block"><span className="form-label">Select gender</span><div className="mt-2 flex flex-wrap gap-2">{genders.map(value=><button type="button" key={value} onClick={()=>{setGender(value);setMessage(null)}} aria-pressed={gender===value} className={`rounded-lg border px-4 py-2 text-sm capitalize transition ${gender===value?"border-[var(--accent)] bg-[rgba(179,53,43,.18)] text-white":"border-white/12 text-[var(--muted)] hover:text-white"}`}>{value}</button>)}</div></label>:null}
    {sizes.length?<label className="block"><span className="form-label">Select size</span><div className="mt-2 flex flex-wrap gap-2">{sizes.map(value=><button type="button" key={value} onClick={()=>{setSize(value);setMessage(null)}} aria-pressed={size===value} className={`min-w-12 rounded-lg border px-3 py-2 text-sm transition ${size===value?"border-[var(--accent)] bg-[rgba(179,53,43,.18)] text-white":"border-white/12 text-[var(--muted)] hover:text-white"}`}>{value}</button>)}</div></label>:null}
    {colors.length?<label className="block"><span className="form-label">Select color</span><select className="form-input mt-2" value={color} onChange={event=>{setColor(event.target.value);setMessage(null)}}><option value="">Choose a color</option>{colors.map(value=><option key={value} value={value}>{value}</option>)}</select></label>:null}
    {message?<p aria-live="polite" className={`text-sm ${message.startsWith("Added")?"text-emerald-300":"text-red-300"}`}>{message}</p>:null}
    <button type="button" className="auto-button auto-button-primary w-full" onClick={()=>addSelected(vehicle&&Number(listing.deposit_amount)>0?"deposit":"full")}>{vehicle?Number(listing.deposit_amount)>0?"Reserve vehicle with deposit":"Purchase vehicle":preorder?"Pre-order now":"Add to cart"}</button>
    {!vehicle&&Number(listing.deposit_amount)>0?<button type="button" className="auto-button auto-button-secondary w-full" onClick={()=>addSelected("deposit")}>Pre-order with deposit</button>:null}
  </div>
}
