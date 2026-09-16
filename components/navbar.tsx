"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { navigation } from "@/lib/site-data";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-50 border-b border-white/8 bg-[rgba(6,6,7,0.86)] backdrop-blur-xl">
      <div className="container-shell flex items-center justify-between gap-5 py-4">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <div className="steel-ring flex h-11 w-11 items-center justify-center rounded-lg border border-white/10 bg-black/60">
            <span className="display-font text-lg font-bold text-[var(--steel-soft)]">FF</span>
          </div>
          <div>
            <p className="display-font text-lg font-semibold tracking-[0.12em] text-white">FFSET STORE</p>
            <p className="text-[0.62rem] uppercase tracking-[0.3em] text-[var(--muted)]">Curated essentials</p>
          </div>
        </Link>

        <button
          type="button"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-black/25 text-white md:hidden"
          onClick={() => setOpen((current) => !current)}
        >
          <span className="relative block h-4 w-5">
            <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-all ${open ? "top-[7px] rotate-45" : "top-0"}`} />
            <span className={`absolute top-[7px] left-0 h-[1.5px] w-5 bg-current transition-all ${open ? "opacity-0" : "opacity-100"}`} />
            <span className={`absolute left-0 h-[1.5px] w-5 bg-current transition-all ${open ? "top-[7px] -rotate-45" : "top-[14px]"}`} />
          </span>
        </button>

        <nav
          className={`${open ? "flex" : "hidden"} glass-panel absolute top-full left-0 right-0 mt-2 flex-col rounded-2xl p-4 md:static md:flex md:flex-row md:items-center md:gap-1 md:rounded-none md:border-0 md:bg-transparent md:p-0 md:shadow-none md:backdrop-blur-none`}
        >
          {navigation.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={`block rounded-lg px-4 py-2.5 text-sm tracking-[0.02em] transition ${
                  active ? "bg-white/[0.07] text-white" : "text-[var(--muted)] hover:bg-white/5 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <Link
            href="/shop"
            onClick={() => setOpen(false)}
            className="auto-button auto-button-primary mt-2 px-5 py-2.5 text-xs md:ml-3 md:mt-0"
          >
            Browse Store
          </Link>
          <Link href="/checkout" onClick={() => setOpen(false)} className="auto-button auto-button-secondary mt-2 px-4 py-2.5 text-xs md:ml-2 md:mt-0">Cart ({count})</Link>
          <Link href={user ? "/account" : "/account/login"} onClick={() => setOpen(false)} className="auto-button auto-button-secondary mt-2 px-4 py-2.5 text-xs md:ml-2 md:mt-0">{user ? "My account" : "Sign in"}</Link>
        </nav>
      </div>
    </header>
  );
}
