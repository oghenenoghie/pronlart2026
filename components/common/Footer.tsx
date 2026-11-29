"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/common/Logo";

export function Footer() {
  const pathname = usePathname();

  // Keep the admin workspace focused; its navigation is managed by the admin shell.
  if (pathname?.startsWith("/admin")) return null;

  return (
    <footer className="border-t border-ink/10 bg-gesso text-ink">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-6 py-10 md:flex-row md:items-center md:justify-between md:px-10">
        <div className="flex items-center gap-3">
          <Logo className="h-8 w-8 shrink-0" />
          <div>
            <p className="font-body text-sm text-ink/65">
              © {new Date().getFullYear()} B-Edge Artworks. All works reserved to their artists.
            </p>
            <p className="mt-1 font-body text-xs text-ink/50">
              A property of{" "}
              <a href="https://www.shipcovetrading.com/" target="_blank" rel="noopener noreferrer" className="underline decoration-ink/25 underline-offset-4 hover:decoration-gilt">
                Shipcove Trading
              </a>
            </p>
          </div>
        </div>
        <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <Link href="/about" className="font-body text-label uppercase tracking-[0.16em] text-ink/55 hover:text-ink">About</Link>
          <Link href="/contact" className="font-body text-label uppercase tracking-[0.16em] text-ink/55 hover:text-ink">Contact</Link>
          <a
            href="https://www.facebook.com/share/1HqvMCmgA4/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="B-Edge Artworks on Facebook"
            className="text-ink/55 hover:text-ink"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
              <path d="M22 12.06C22 6.505 17.523 2 12 2S2 6.505 2 12.06c0 5.02 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.507 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562v1.878h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.92 8.437-9.94Z" />
            </svg>
          </a>
        </nav>
      </div>
    </footer>
  );
}
