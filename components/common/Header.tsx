"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/common/Logo";

const NAV = [
  { href: "/gallery", label: "Gallery" },
  { href: "/movements", label: "Movements" },
  { href: "/artists", label: "Artists" },
  { href: "/archive", label: "Archive" },
  { href: "/sell", label: "Sell your work" },
  { href: "/contact", label: "Contact" },
];

const LEFT_NAV = NAV.slice(0, 3);
const RIGHT_NAV = NAV.slice(3);

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const isHome = pathname === "/";
  // On the home page the header floats over the full-screen hero slider until
  // the visitor scrolls past it, then settles into the usual solid bar.
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    if (!isHome) return;
    // Matches the hero's h-[100svh] min-h-[560px], less roughly the header's own height.
    const update = () => setPastHero(window.scrollY > Math.max(window.innerHeight, 560) - 96);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isHome]);

  // The private workspace has its own navigation and should not inherit public-site chrome.
  if (pathname?.startsWith("/admin")) return null;

  const overHero = isHome && !pastHero && !open;

  const isActive = (href: string) => pathname === href || pathname?.startsWith(href + "/");

  const brand = (
    <Link href="/" className="flex min-h-11 items-center gap-3" aria-label="B-Edge Artworks home">
      <Logo className="h-9 w-9 shrink-0" />
      <span className="whitespace-nowrap font-display text-lg italic tracking-[-0.02em]">B-Edge Artworks</span>
    </Link>
  );

  const navItem = (item: (typeof NAV)[number]) => {
    const active = isActive(item.href);
    return (
      <li key={item.href}>
        <Link
          href={item.href}
          aria-current={active ? "page" : undefined}
          className={cn(
            "relative flex min-h-11 items-center whitespace-nowrap font-body text-[0.68rem] uppercase tracking-[0.16em] transition-colors",
            overHero
              ? "text-gesso/85 hover:text-gesso"
              : active
                ? "text-ink"
                : "text-ink/55 hover:text-ink",
            active && "after:absolute after:inset-x-0 after:bottom-0 after:h-px after:bg-gilt",
            item.href === "/sell" &&
              cn("border px-4 hover:border-gilt", overHero ? "border-gesso/40" : "border-ink/20"),
          )}
        >
          {item.label}
        </Link>
      </li>
    );
  };

  return (
    <header
      className={cn(
        "top-0 z-40 border-b transition-colors duration-300",
        isHome ? "fixed inset-x-0" : "sticky",
        overHero
          ? "border-transparent bg-transparent text-gesso"
          : "border-ink/10 bg-gesso/95 text-ink backdrop-blur-sm",
      )}
    >
      <div className="mx-auto max-w-7xl px-6 py-4 md:px-10">
        {/* Wide screens: the links split either side of the centred logo. */}
        <nav aria-label="Main navigation" className="hidden grid-cols-[1fr_auto_1fr] items-center gap-8 lg:grid">
          <ul className="flex items-center gap-7 justify-self-start xl:gap-10">{LEFT_NAV.map(navItem)}</ul>
          {brand}
          <ul className="flex items-center gap-7 justify-self-end xl:gap-10">{RIGHT_NAV.map(navItem)}</ul>
        </nav>

        {/* Narrower screens: logo on the left, menu button on the right. */}
        <div className="flex items-center justify-between lg:hidden">
          {brand}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            className={cn(
              "flex h-11 w-11 items-center justify-center border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt focus-visible:ring-offset-2",
              overHero
                ? "border-gesso/40 text-gesso focus-visible:ring-offset-ink"
                : "border-ink/20 text-ink focus-visible:ring-offset-gesso",
            )}
          >
            <span className="relative block h-3 w-4" aria-hidden>
              <span className={cn("absolute left-0 top-0 h-px w-4 bg-current transition-transform", open && "translate-y-[6px] rotate-45")} />
              <span className={cn("absolute left-0 top-1.5 h-px w-4 bg-current transition-opacity", open && "opacity-0")} />
              <span className={cn("absolute left-0 top-3 h-px w-4 bg-current transition-transform", open && "-translate-y-[6px] -rotate-45")} />
            </span>
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Mobile navigation"
        className={cn(
          "grid overflow-hidden border-t border-ink/10 transition-[grid-template-rows] duration-300 ease-out lg:hidden",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr] border-t-0",
        )}
      >
        <div className="min-h-0">
          <ul className="flex flex-col divide-y divide-ink/10 px-6">
            {NAV.map((item) => {
              const active = isActive(item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-12 items-center font-body text-label uppercase tracking-[0.16em]",
                      active ? "text-ink" : "text-ink/55",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </header>
  );
}
