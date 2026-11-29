"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Logo } from "@/components/common/Logo";
import { useLenis } from "@/components/motion/LenisProvider";
import { PaintConfetti } from "@/components/motion/PaintConfetti";
import { cormorant } from "@/lib/fonts";
import { cn } from "@/lib/utils";

/** How long the welcome stays up before entering the site on its own. */
const AUTO_ENTER_MS = 8000;
/** Shown once per browser session; later page loads go straight to the site. */
const SEEN_KEY = "b-edge-festive-welcome-seen";
/** Set on <html> before first paint when the welcome was already seen. */
const SEEN_ATTR = "data-festive-seen";

/**
 * Runs while the HTML is still being parsed, before the splash below it can
 * paint, so returning visitors in the same session never see a flash of it.
 */
const HIDE_IF_SEEN = `try{if(sessionStorage.getItem(${JSON.stringify(SEEN_KEY)}))document.documentElement.setAttribute(${JSON.stringify(SEEN_ATTR)},"")}catch(e){}`;

/** The New Year being greeted: next year, or this one if it is already January. */
function upcomingNewYear(now: Date) {
  return now.getMonth() === 0 ? now.getFullYear() : now.getFullYear() + 1;
}

/**
 * Full-screen seasonal welcome shown on the first page load of a visit: a
 * white-cube splash with the B-Edge mark, the coming year set large with a
 * gilt ribbon across it, pigment confetti falling over the top, and an
 * "Enter website" button. It steps aside by itself after AUTO_ENTER_MS (a
 * gilt hairline counts down). Never shown in the admin workspace.
 */
export function FestiveWelcome() {
  const pathname = usePathname();
  const isAdmin = pathname?.startsWith("/admin") ?? false;
  const [open, setOpen] = useState(true);
  // False until the session check below has run on the client.
  const [checked, setChecked] = useState(false);
  const lenis = useLenis();
  const enterRef = useRef<HTMLButtonElement>(null);
  // Read from the visitor's clock after mount: pages are prerendered at build
  // time, so a server-side date would be frozen at the last deploy.
  const [year, setYear] = useState<number | null>(null);
  const isAdminAtLoad = useRef(isAdmin);

  const active = open && checked && !isAdmin;
  const enter = useCallback(() => setOpen(false), []);

  useEffect(() => {
    setYear(upcomingNewYear(new Date()));
    let seen = false;
    try {
      seen = window.sessionStorage.getItem(SEEN_KEY) === "1";
    } catch {
      // Storage unavailable: show it, it can always be dismissed.
    }
    if (seen || isAdminAtLoad.current) {
      setOpen(false);
    } else {
      try {
        window.sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        // Nothing to remember it in; it will show again next load.
      }
    }
    setChecked(true);
  }, []);

  useEffect(() => {
    if (!active) return;
    const timeout = window.setTimeout(enter, AUTO_ENTER_MS);
    return () => window.clearTimeout(timeout);
  }, [active, enter]);

  // Hold the page still underneath while the welcome is up.
  useEffect(() => {
    if (!active) return;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    lenis?.stop();
    return () => {
      root.style.overflow = previous;
      lenis?.start();
    };
  }, [active, lenis]);

  // Focus the way in; Escape enters, Tab stays on the only control.
  useEffect(() => {
    if (!active) return;
    enterRef.current?.focus({ preventScroll: true });
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") enter();
      else if (event.key === "Tab") {
        event.preventDefault();
        enterRef.current?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [active, enter]);

  if (isAdmin) return null;

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: HIDE_IF_SEEN }} />
      <AnimatePresence>
        {open && (
          <motion.div
            key="festive-welcome"
            role="dialog"
            aria-modal="true"
            aria-labelledby="festive-welcome-title"
            data-lenis-prevent
            className="festive-welcome fixed inset-0 z-[100] overflow-y-auto bg-gesso text-ink"
            exit={{ opacity: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="relative flex min-h-full flex-col items-center px-6">
              <div className="flex flex-1 flex-col items-center justify-center py-16 text-center">
                <div className="welcome-rise flex flex-col items-center [animation-delay:150ms]">
                  <Logo className="h-14 w-14" />
                  <p className="mt-4 font-display text-3xl italic leading-none">B-Edge</p>
                  <p className="mt-2 font-body text-label uppercase text-ash">Artworks</p>
                  <span aria-hidden className="mt-5 block h-px w-10 bg-gilt" />
                </div>

                <div className="relative mt-6 flex flex-col items-center">
                  <p
                    className={cn(
                      cormorant.className,
                      "welcome-rise text-[clamp(6.5rem,24vw,15rem)] font-light tabular-nums leading-[0.8] tracking-[-0.02em] [animation-delay:300ms]",
                    )}
                  >
                    {/* Four figure spaces hold the width until the year is known. */}
                    {year ?? "    "}
                  </p>
                  <div className="welcome-wipe relative -mt-[clamp(1.25rem,4vw,2.75rem)] -rotate-3 [animation-delay:800ms]">
                    <h2
                      id="festive-welcome-title"
                      className="welcome-ribbon text-balance bg-gilt px-10 py-3 font-display text-[clamp(1.05rem,3.2vw,1.75rem)] italic leading-snug text-ink sm:px-14"
                    >
                      Merry Christmas &amp; Happy New Year
                    </h2>
                  </div>
                </div>

                <p className="welcome-rise mt-12 font-body text-label uppercase text-ash [animation-delay:1100ms]">
                  Season’s greetings
                </p>
                <p className="welcome-rise mt-4 max-w-sm font-body text-placard text-ink/70 [animation-delay:1200ms]">
                  May the season bring colour, beauty and inspiration.
                </p>
              </div>

              <div className="welcome-rise flex flex-col items-center gap-4 pb-10 [animation-delay:1350ms]">
                <button
                  ref={enterRef}
                  type="button"
                  onClick={enter}
                  className="rounded-full bg-ink px-8 py-3.5 font-body text-label uppercase text-gesso transition-colors hover:bg-gilt hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gilt"
                >
                  Enter website
                </button>
                <span aria-hidden className="block h-px w-28 overflow-hidden bg-ink/10">
                  <motion.span
                    className="block h-full w-full origin-left bg-gilt"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: AUTO_ENTER_MS / 1000, ease: "linear" }}
                  />
                </span>
              </div>
            </div>

            <PaintConfetti className="fixed inset-0 h-full w-full" />
          </motion.div>
        )}
      </AnimatePresence>
      {/* Without JavaScript nothing could dismiss it, so don't show it at all. */}
      <noscript>
        <style>{".festive-welcome{display:none}"}</style>
      </noscript>
    </>
  );
}
