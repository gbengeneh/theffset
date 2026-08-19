"use client";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import type { MarketplaceListing } from "@/lib/admin-types";

export function AddToCart({listing}:{listing:MarketplaceListing}){
  const {add}=useCart(); const genders=listing.fashion_details?.genders??[]; const sizes=listing.fashion_details?.sizes??[]; const colors=listing.fashion_details?.colors??[];
  const [gender,setGender]=useState(""); const [size,setSize]=useState(""); const [color,setColor]=useState(""); const [message,setMessage]=useState<string|null>(null);
  function addSelected(){if(genders.length&&!gender){setMessage("Please select a gender.");return}if(sizes.length&&!size){setMessage("Please select a size.");return}if(colors.length&&!color){setMessage("Please select a color.");return}const options={...(gender?{gender}:{}),...(size?{size}:{}),...(color?{color}:{})};const variant=listing.variants.find(item=>Object.entries(options).every(([key,value])=>item.options[key]===value));if(listing.variants.length&&(!variant||!variant.is_active||variant.stock_quantity<1)){setMessage("That option combination is currently unavailable.");return}add(listing,"full",options,variant?.id);setMessage("Added to your cart.")}
  return <div className="mt-7 space-y-4">
    {genders.length?<label className="block"><span className="form-label">Select gender</span><div className="mt-2 flex flex-wrap gap-2">{genders.map(value=><button type="button" key={value} onClick={()=>{setGender(value);setMessage(null)}} aria-pressed={gender===value} className={`rounded-lg border px-4 py-2 text-sm capitalize transition ${gender===value?"border-[var(--accent)] bg-[rgba(179,53,43,.18)] text-white":"border-white/12 text-[var(--muted)] hover:text-white"}`}>{value}</button>)}</div></label>:null}
    {sizes.length?<label className="block"><span className="form-label">Select size</span><div className="mt-2 flex flex-wrap gap-2">{sizes.map(value=><button type="button" key={value} onClick={()=>{setSize(value);setMessage(null)}} aria-pressed={size===value} className={`min-w-12 rounded-lg border px-3 py-2 text-sm transition ${size===value?"border-[var(--accent)] bg-[rgba(179,53,43,.18)] text-white":"border-white/12 text-[var(--muted)] hover:text-white"}`}>{value}</button>)}</div></label>:null}
    {colors.length?<label className="block"><span className="form-label">Select color</span><select className="form-input mt-2" value={color} onChange={event=>{setColor(event.target.value);setMessage(null)}}><option value="">Choose a color</option>{colors.map(value=><option key={value} value={value}>{value}</option>)}</select></label>:null}
    {message?<p aria-live="polite" className={`text-sm ${message.startsWith("Added")?"text-emerald-300":"text-red-300"}`}>{message}</p>:null}
    <button type="button" className="auto-button auto-button-primary w-full" onClick={addSelected}>Add to cart</button>
    {listing.deposit_amount?<button type="button" className="auto-button auto-button-secondary w-full" onClick={()=>add(listing,"deposit")}>Reserve with deposit</button>:null}
  </div>
}
