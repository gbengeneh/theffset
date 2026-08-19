"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getOrders, type StoreOrder } from "@/lib/account-api";
import { useAuth } from "@/lib/auth-context";
import { formatNaira } from "@/lib/admin-types";
import { getDeliveryZones, type DeliveryZone } from "@/lib/public-api";
import { PageSection, Panel } from "@/components/ui";

export default function AccountPage() {
  const { user, token, loading, signOut, saveProfile } = useAuth();
  const router = useRouter();
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [zones, setZones] = useState<DeliveryZone[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (!loading && !user) router.replace("/account/login");
  }, [loading, router, user]);

  useEffect(() => {
    if (!token) return;
    getOrders(token).then((response) => setOrders(response.data)).catch((reason) => setError(reason.message));
    getDeliveryZones().then(setZones);
  }, [token]);

  if (loading || !user) return <PageSection className="section-space"><p className="text-[var(--muted)]">Loading your account...</p></PageSection>;

  async function update(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSaved(false);
    const form = new FormData(event.currentTarget);
    try {
      await saveProfile({
        name: String(form.get("name")),
        email: String(form.get("email")),
        phone: String(form.get("phone")),
        delivery_address: String(form.get("delivery_address")) || null,
        preferred_fulfillment_type: String(form.get("preferred_fulfillment_type")) as "pickup" | "delivery",
        preferred_delivery_zone_id: form.get("preferred_delivery_zone_id") ? Number(form.get("preferred_delivery_zone_id")) : null,
        whatsapp_opt_in: form.get("whatsapp_opt_in") === "on",
      });
      setSaved(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Could not update your profile.");
    }
  }

  return <PageSection className="section-space">
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div><p className="eyebrow">My FFSET</p><h1 className="display-font mt-2 text-4xl text-white">Hello, {user.name}</h1></div>
      <button className="auto-button auto-button-secondary" onClick={async () => { await signOut(); router.replace("/"); }}>Sign out</button>
    </div>
    {error ? <p className="mt-5 text-sm text-red-300">{error}</p> : null}
    <div className="mt-8 grid gap-8 lg:grid-cols-[.8fr_1.2fr]">
      <Panel>
        <h2 className="display-font text-2xl text-white">Saved checkout details</h2>
        <form key={`${user.id}-${user.email}-${user.preferred_delivery_zone_id}`} className="mt-5 space-y-4" onSubmit={update}>
          <input className="form-input" name="name" defaultValue={user.name} placeholder="Full name" required />
          <input className="form-input" type="email" name="email" defaultValue={user.email} placeholder="Email" required />
          <input className="form-input" name="phone" defaultValue={user.phone ?? ""} placeholder="Phone" required />
          <textarea className="form-input" name="delivery_address" defaultValue={user.delivery_address ?? ""} placeholder="Saved delivery address" />
          <select className="form-input" name="preferred_fulfillment_type" defaultValue={user.preferred_fulfillment_type}>
            <option value="pickup">Prefer pickup</option><option value="delivery">Prefer delivery</option>
          </select>
          <select className="form-input" name="preferred_delivery_zone_id" defaultValue={user.preferred_delivery_zone_id ?? ""}>
            <option value="">No preferred delivery zone</option>
            {zones.map((zone) => <option key={zone.id} value={zone.id}>{zone.name} - {formatNaira(zone.fee)}</option>)}
          </select>
          <label className="flex items-start gap-2 text-xs leading-5 text-[var(--muted)]"><input type="checkbox" name="whatsapp_opt_in" defaultChecked={user.whatsapp_opt_in} /> Send transactional order updates on WhatsApp.</label>
          {saved ? <p className="text-sm text-emerald-300">Profile saved.</p> : null}
          <button className="auto-button auto-button-primary w-full">Save profile</button>
        </form>
      </Panel>
      <div>
        <div className="flex items-center justify-between"><h2 className="display-font text-2xl text-white">Order history</h2><Link href="/shop" className="text-sm text-[var(--accent-soft)]">Continue shopping</Link></div>
        <div className="mt-5 space-y-4">
          {orders.length === 0 ? <Panel><p className="text-[var(--muted)]">No orders yet. Orders placed while signed in will appear here.</p></Panel> : orders.map((order) => <Link key={order.id} href={`/account/orders/${order.id}`} className="block">
            <Panel compact className="transition hover:border-white/20">
              <div className="flex flex-wrap justify-between gap-3"><div><p className="font-medium text-white">{order.reference_code}</p><p className="mt-1 text-xs text-[var(--muted)]">{new Date(order.created_at).toLocaleDateString("en-NG", { dateStyle: "medium" })}</p></div><div className="text-right"><p className="text-white">{formatNaira(order.total)}</p><p className="mt-1 text-xs capitalize text-[var(--accent-soft)]">{order.status.replaceAll("_", " ")} / {order.payment_status}</p></div></div>
            </Panel>
          </Link>)}
        </div>
      </div>
    </div>
  </PageSection>;
}
