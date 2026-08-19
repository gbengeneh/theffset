import Link from "next/link";
import { contactDetails, navigation } from "@/lib/site-data";

export function Footer() {
  return <footer className="border-t border-white/8 bg-black/40">
    <div className="container-shell grid gap-8 py-12 md:grid-cols-3">
      <div><p className="display-font text-lg font-semibold tracking-[0.12em] text-white">FFSET STORE</p><p className="mt-3 max-w-xs text-sm leading-6 text-[var(--muted)]">A curated marketplace for autos, fashion, gadgets, and what comes next — by FFSET, Akure.</p></div>
      <div><p className="form-label">Explore</p><ul className="mt-3 space-y-2 text-sm text-[var(--muted)]">{navigation.map((item) => <li key={item.href}><Link href={item.href} className="transition hover:text-white">{item.label}</Link></li>)}<li><Link href="/delivery-returns" className="transition hover:text-white">Delivery & Returns</Link></li><li><Link href="/privacy" className="transition hover:text-white">Privacy</Link></li><li><Link href="/terms" className="transition hover:text-white">Terms</Link></li></ul></div>
      <div><p className="form-label">Contact</p><ul className="mt-3 space-y-2 text-sm text-[var(--muted)]"><li>{contactDetails.phonePrimary}</li><li>{contactDetails.email}</li><li>{contactDetails.address}</li></ul></div>
    </div><div className="border-t border-white/8 py-5 text-center text-xs text-[var(--muted)]">© {new Date().getFullYear()} FFSET Store. All rights reserved.</div>
  </footer>;
}
