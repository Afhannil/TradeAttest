"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogOut, Menu, X, ArrowUpRight, Wallet } from "lucide-react";
import { TradeAttestLogo } from "./TradeAttestLogo";
import { useTraderSession } from "./SessionProvider";
import { formatShortAddress } from "@/lib/templates";

const NAV_LINKS = [
  { href: "/", label: "Overview" },
  { href: "/dashboard", label: "Verify Desk" },
  { href: "/verify", label: "Proof Checker" },
  { href: "/onchain", label: "On Chain" },
];

export function Navbar() {
  const pathname = usePathname();
  const { session, signOut } = useTraderSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E4DE] bg-[#F8F7F4]/90 backdrop-blur-md">
      <div className="mx-auto flex h-[70px] max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link
          href="/"
          className="transition-opacity hover:opacity-90"
          aria-label="TradeAttest Home"
        >
          <TradeAttestLogo size="md" theme="light" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 rounded-full border border-[#E6E4DE] bg-white px-1.5 py-1 shadow-[0_1px_2px_rgba(17,19,21,0.03)]">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-1.5 text-[14px] font-semibold transition-all ${
                  active
                    ? "bg-[#111315] text-white shadow-xs"
                    : "text-[#555B66] hover:text-[#111315]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {session ? (
            <div className="flex items-center gap-2">
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-2 rounded-full border border-[#E6E4DE] bg-white px-3.5 py-2 text-[13px] font-semibold text-[#111315] transition hover:border-[#111315]/30"
              >
                <span className="h-2 w-2 rounded-full bg-[#059669]" />
                <span className="font-mono text-[12.5px]">
                  {formatShortAddress(session.address)}
                </span>
              </Link>
              <button
                type="button"
                onClick={signOut}
                title="Sign Out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#E6E4DE] bg-white text-[#555B66] transition hover:border-[#111315]/30 hover:text-[#111315]"
                aria-label="Sign Out"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-full px-4 py-2 text-[14px] font-semibold text-[#111315] transition hover:bg-black/5"
              >
                Sign In
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#111315] px-4.5 py-2 text-[14px] font-semibold text-white transition hover:bg-[#FF4800]"
              >
                <span>Open Desk</span>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex md:hidden h-10 w-10 items-center justify-center rounded-xl border border-[#E6E4DE] bg-white text-[#111315]"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#E6E4DE] bg-white px-4 py-4 space-y-2 shadow-lg">
          {NAV_LINKS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`block rounded-xl px-4 py-2.5 text-[15px] font-semibold ${
                  active
                    ? "bg-[#111315] text-white"
                    : "text-[#111315] hover:bg-[#F8F7F4]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="pt-2 border-t border-[#E6E4DE] flex items-center gap-2">
            {session ? (
              <>
                <div className="flex-1 inline-flex items-center gap-2 rounded-xl border border-[#E6E4DE] px-3 py-2 text-[13px] font-mono text-[#111315]">
                  <Wallet className="h-4 w-4 text-[#059669]" />
                  <span>{formatShortAddress(session.address)}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    signOut();
                    setMobileOpen(false);
                  }}
                  className="rounded-xl border border-[#E6E4DE] px-4 py-2 text-[14px] font-semibold text-[#111315]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-xl border border-[#E6E4DE] px-4 py-2.5 text-[14px] font-semibold text-[#111315]"
                >
                  Sign In
                </Link>
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 text-center rounded-xl bg-[#111315] px-4 py-2.5 text-[14px] font-semibold text-white"
                >
                  Open Desk
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
