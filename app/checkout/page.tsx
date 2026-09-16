"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { createMarketplaceOrder, getDeliveryZones, initializeMarketplacePayment, type DeliveryZone } from "@/lib/public-api";
import { formatNaira } from "@/lib/admin-types";
import { PageSection, Panel } from "@/components/ui";

export default function CheckoutPage() {
  const { items, remove, clear, updateQuantity } = useCart();
  const { user, token, loading: authLoading } = useAuth();
  const checkoutToken = useRef<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [fulfillment, setFulfillment] = useState("pickup");
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [zoneId, setZoneId] = useState("");

  useEffect(() => { getDeliveryZones().then(setZones); }, []);
  useEffect(() => {
    if (!user) return;
    const timer = window.setTimeout(() => {
      setFulfillment(user.preferred_fulfillment_type);
      setZoneId(user.preferred_delivery_zone_id ? String(user.preferred_delivery_zone_id) : "");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [user]);

  const subtotal = items.reduce((sum, item) => {
    const variant = item.listing.variants.find((value) => value.id === item.variant_id);
    const price = item.purchase_type === "deposit" ? item.listing.deposit_amount : (variant?.price ?? item.listing.price);
    return sum + Number(price) * item.quantity;
  }, 0);
  const zone = zones.find((item) => String(item.id) === zoneId);
  const deliveryFee = fulfillment === "delivery" ? Number(zone?.fee ?? 0) : 0;
  const total = subtotal + deliveryFee;

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    checkoutToken.current ??= globalThis.crypto.randomUUID();
    const form = new FormData(event.currentTarget);
    try {
      const order = await createMarketplaceOrder({
        checkout_token: checkoutToken.current,
        name: form.get("name"),
        phone: form.get("phone"),
        whatsapp_opt_in: form.get("whatsapp_opt_in") === "on",
        email: form.get("email"),
        fulfillment_type: fulfillment,
        delivery_zone_id: fulfillment === "delivery" ? Number(zoneId) : null,
        delivery_address: form.get("delivery_address") || null,
        notes: form.get("notes") || null,
        items: items.map((item) => ({
          listing_id: item.listing.id,
          variant_id: item.variant_id,
          quantity: item.quantity,
          purchase_type: item.purchase_type,
          selected_options: item.selected_options,
        })),
      }, token);
      const payment = await initializeMarketplacePayment(order.reference_code);
      clear();
      window.location.assign(payment.authorization_url);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Order failed.");
    } finally {
      setBusy(false);
    }
  }

  return <PageSection className="section-space">
    <p className="eyebrow">Secure checkout</p>
    <h1 className="display-font mt-2 text-4xl text-white">Your order</h1>
    {!authLoading && !user ? <p className="mt-4 text-sm text-[var(--muted)]"><Link href="/account/login" className="text-[var(--accent-soft)]">Sign in</Link> to use saved details and add this order to your history, or continue as a guest.</p> : null}
    {user ? <p className="mt-4 text-sm text-emerald-300">Signed in as {user.name}. This order will appear in your account.</p> : null}
    <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_.8fr]">
      <Panel>
        {items.length === 0 ? <p className="text-[var(--muted)]">Your cart is empty.</p> : items.map((item) => {
          const variant = item.listing.variants.find((value) => value.id === item.variant_id);
          const price = Number(item.purchase_type === "deposit" ? item.listing.deposit_amount : (variant?.price ?? item.listing.price));
          return <div key={item.key} className="flex justify-between gap-4 border-b border-white/8 py-4">
            <div><p className="text-white">{item.listing.name}</p>{item.listing.attributes.order_mode === "pre_order" ? <p className="mt-1 text-xs text-[var(--accent-soft)]">Pre-order · {String(item.listing.attributes.lead_time ?? "Confirm timing with FFSET before ordering")}</p> : null}{Object.keys(item.selected_options).length ? <p className="mt-1 text-xs capitalize text-[var(--accent-soft)]">{Object.entries(item.selected_options).map(([key, value]) => `${key}: ${value}`).join(" / ")}</p> : null}{item.purchase_type === "full" && item.listing.category.slug !== "autos" ? <label className="mt-2 flex items-center gap-2 text-xs text-[var(--muted)]">Qty <input className="form-input !w-20 !py-1" type="number" min={1} max={20} value={item.quantity} onChange={(event) => updateQuantity(item.key, Number(event.target.value))} /></label> : <p className="mt-1 text-xs text-[var(--muted)]">{item.purchase_type === "deposit" ? "Reservation deposit" : "Vehicle purchase · quantity 1"}</p>}</div>
            <div className="text-right"><p>{formatNaira(price * item.quantity)}</p><button className="mt-2 text-xs text-red-300" onClick={() => remove(item.key)}>Remove</button></div>
          </div>;
        })}
        <div className="mt-5 space-y-2 text-sm"><div className="flex justify-between text-[var(--muted)]"><span>Subtotal</span><span>{formatNaira(subtotal)}</span></div>{fulfillment === "delivery" ? <div className="flex justify-between text-[var(--muted)]"><span>Delivery</span><span>{formatNaira(deliveryFee)}</span></div> : null}<div className="flex justify-between border-t border-white/8 pt-3 text-xl text-white"><span>Total</span><span>{formatNaira(total)}</span></div></div>
      </Panel>
      <Panel>
        <form key={user ? `${user.id}-${user.email}` : "guest"} className="space-y-4" onSubmit={submit}>
          <input className="form-input" name="name" defaultValue={user?.name ?? ""} placeholder="Full name" autoComplete="name" required />
          <input className="form-input" name="phone" defaultValue={user?.phone ?? ""} placeholder="Phone number" autoComplete="tel" required />
          <label className="flex items-start gap-2 text-xs leading-5 text-[var(--muted)]"><input type="checkbox" name="whatsapp_opt_in" defaultChecked={user?.whatsapp_opt_in ?? true} /> Send transactional order updates to this number on WhatsApp.</label>
          <input className="form-input" name="email" type="email" defaultValue={user?.email ?? ""} placeholder="Email" autoComplete="email" required />
          <select className="form-input" value={fulfillment} onChange={(event) => setFulfillment(event.target.value)}><option value="pickup">Pickup</option><option value="delivery">Delivery</option></select>
          {fulfillment === "delivery" ? <><select className="form-input" value={zoneId} onChange={(event) => setZoneId(event.target.value)} required><option value="">Select delivery zone</option>{zones.filter((item) => Number(item.fee) > 0).map((item) => <option key={item.id} value={item.id}>{item.name} - {formatNaira(item.fee)} ({item.estimated_delivery})</option>)}</select><textarea className="form-input" name="delivery_address" defaultValue={user?.delivery_address ?? ""} placeholder="Complete delivery address" required /></> : null}
          <textarea className="form-input" name="notes" placeholder="Order notes" />
          {error ? <p className="text-sm text-red-300">{error}</p> : null}
          <button disabled={busy || !items.length || authLoading || (fulfillment === "delivery" && !zoneId)} className="auto-button auto-button-primary w-full">{busy ? "Opening secure payment..." : "Pay securely"}</button>
        </form>
      </Panel>
    </div>
  </PageSection>;
}
