"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getOrder, type StoreOrder } from "@/lib/account-api";
import { useAuth } from "@/lib/auth-context";
import { formatNaira } from "@/lib/admin-types";
import { PageSection, Panel } from "@/components/ui";

const STEPS = ["pending", "confirmed", "processing", "dispatched", "delivered"];

export default function AccountOrderPage() {
  const { id } = useParams<{ id: string }>();
  const { user, token, loading } = useAuth();
  const router = useRouter();
  const [order, setOrder] = useState<StoreOrder | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/account/login");
  }, [loading, router, user]);
  useEffect(() => {
    if (token) getOrder(token, id).then(setOrder).catch((reason) => setError(reason.message));
  }, [id, token]);

  if (loading || (!order && !error)) return <PageSection className="section-space"><p className="text-[var(--muted)]">Loading your order...</p></PageSection>;
  if (error || !order) return <PageSection className="section-space"><p className="text-red-300">{error ?? "Order not found."}</p><Link className="mt-4 inline-block text-[var(--accent-soft)]" href="/account">Back to account</Link></PageSection>;
  const current = order.status === "ready_for_pickup" ? 3 : STEPS.indexOf(order.status);

  return <PageSection className="section-space">
    <Link href="/account" className="text-sm text-[var(--muted)]">Back to order history</Link>
    <div className="mt-5 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Order details</p><h1 className="display-font mt-2 text-4xl text-white">{order.reference_code}</h1></div><div className="text-right"><p className="text-2xl text-white">{formatNaira(order.total)}</p><p className="text-sm capitalize text-[var(--accent-soft)]">{order.payment_status}</p></div></div>
    <Panel className="mt-8">
      <div className="grid gap-3 sm:grid-cols-5">{STEPS.map((step, index) => <div key={step}><div className={`h-2 rounded-full ${index <= current && order.status !== "cancelled" ? "bg-[var(--accent)]" : "bg-white/10"}`} /><p className="mt-2 text-xs capitalize text-[var(--muted)]">{step}</p></div>)}</div>
      {order.status === "cancelled" ? <p className="mt-5 text-red-300">Cancelled{order.cancellation_reason ? `: ${order.cancellation_reason}` : "."}</p> : null}
      {order.tracking_reference ? <p className="mt-5 text-sm text-white">Tracking reference: <span className="text-[var(--accent-soft)]">{order.tracking_reference}</span></p> : null}
    </Panel>
    <div className="mt-6 grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
      <Panel><h2 className="display-font text-2xl text-white">Items</h2><div className="mt-4 divide-y divide-white/8">{order.items.map((item) => <div key={item.id} className="flex justify-between gap-4 py-4"><div><p className="text-white">{item.listing_name} x{item.quantity}</p>{Object.keys(item.selected_options).length ? <p className="mt-1 text-xs capitalize text-[var(--accent-soft)]">{Object.entries(item.selected_options).map(([key, value]) => `${key}: ${value}`).join(" / ")}</p> : null}<p className="mt-1 text-xs capitalize text-[var(--muted)]">{item.purchase_type}</p></div><p>{formatNaira(item.line_total)}</p></div>)}</div></Panel>
      <Panel><h2 className="display-font text-2xl text-white">Fulfilment</h2><dl className="mt-4 space-y-3 text-sm"><div><dt className="text-[var(--muted)]">Method</dt><dd className="capitalize text-white">{order.fulfillment_type}</dd></div>{order.delivery_zone ? <div><dt className="text-[var(--muted)]">Zone</dt><dd className="text-white">{order.delivery_zone.name}</dd></div> : null}{order.delivery_address ? <div><dt className="text-[var(--muted)]">Address</dt><dd className="text-white">{order.delivery_address}</dd></div> : null}<div><dt className="text-[var(--muted)]">Delivery fee</dt><dd className="text-white">{formatNaira(order.delivery_fee)}</dd></div></dl></Panel>
    </div>
  </PageSection>;
}
