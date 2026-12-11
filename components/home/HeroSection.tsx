"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  type AnimationPlaybackControls,
} from "motion/react";
import { useReducedMotion } from "@/components/motion/useReducedMotion";
import { cn } from "@/lib/utils";
import type { Artwork } from "@/types";

const SLIDE_SECONDS = 7;
const EASE = [0.22, 1, 0.36, 1] as const;
const SWIPE_DISTANCE = 50;

const FACEBOOK_URL = "https://www.facebook.com/share/1HqvMCmgA4/";

export function HeroSection({ works }: { works: Artwork[] }) {
  const slides = works.filter((work) => work.images.length > 0);
  const count = slides.length;
  const reduce = useReducedMotion();
  const regionRef = useRef<HTMLElement>(null);
  const inView = useInView(regionRef, { amount: 0.3 });

  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [pageVisible, setPageVisible] = useState(true);
  const progress = useMotionValue(0);
  const controls = useRef<AnimationPlaybackControls | null>(null);
  const touchStartX = useRef<number | null>(null);

  const timed = count > 1 && !reduce;
  const running = timed && !stopped && inView && pageVisible;
  const runningRef = useRef(running);

  const go = useCallback(
    (next: number) => setIndex(((next % count) + count) % count),
    [count],
  );

  useEffect(() => {
    const onVisibility = () => setPageVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    runningRef.current = running;
    const current = controls.current;
    if (!current) return;
    if (running) current.play();
    else current.pause();
  }, [running]);

  useEffect(() => {
    if (count < 2) return;
    progress.set(0);
    const timer = animate(progress, 1, {
      duration: SLIDE_SECONDS,
      ease: "linear",
      onComplete: () => setIndex((current) => (current + 1) % count),
    });
    controls.current = timer;
    if (!runningRef.current) timer.pause();
    return () => {
      timer.stop();
      controls.current = null;
    };
  }, [index, count, progress]);

  function onKeyDown(event: React.KeyboardEvent) {
    if (count < 2) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      go(index + 1);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(index - 1);
    }
  }

  function onFocus(event: React.FocusEvent) {
    if (event.target instanceof HTMLElement && event.target.matches(":focus-visible")) {
      setStopped(true);
    }
  }

  function onPointerDown(event: React.PointerEvent) {
    if (event.pointerType !== "mouse") touchStartX.current = event.clientX;
  }

  function onPointerUp(event: React.PointerEvent) {
    const start = touchStartX.current;
    touchStartX.current = null;
    if (start === null || count < 2) return;
    const dx = event.clientX - start;
    if (dx < -SWIPE_DISTANCE) go(index + 1);
    else if (dx > SWIPE_DISTANCE) go(index - 1);
  }

  const active = count > 0 ? slides[Math.min(index, count - 1)] : undefined;

  return (
    <section
      ref={regionRef}
      aria-roledescription={count > 1 ? "carousel" : undefined}
      aria-label="Featured artworks"
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        touchStartX.current = null;
      }}
      className="relative isolate flex h-[100svh] min-h-[600px] w-full flex-col overflow-hidden bg-ink text-gesso"
      style={{ touchAction: "pan-y" }}
    >
      <div className="absolute inset-0 -z-10 overflow-hidden" aria-hidden={count === 0}>
        <AnimatePresence initial={false} mode="sync">
          {active && (() => {
            const image = active.images.find((item) => item.isPrimary) ?? active.images[0];
            return (
              <motion.div
                key={active.id}
                className="absolute inset-0"
                initial={{ opacity: 0, x: reduce ? 0 : 56, scale: reduce ? 1 : 1.025 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: reduce ? 0 : -56, scale: reduce ? 1 : 0.99 }}
                transition={{ duration: reduce ? 0.2 : 0.85, ease: EASE }}
              >
                <Image
                  src={image.path}
                  alt={image.alt}
                  fill
                  sizes="100vw"
                  priority={index === 0}
                  draggable={false}
                  className="select-none object-cover"
                />
                <div className="absolute inset-0 bg-ink/60" />
              </motion.div>
            );
          })()}
        </AnimatePresence>
        {!active && <div className="absolute inset-0 bg-ink" />}
      </div>

      <div className="relative z-10 flex flex-1 items-center px-6 pb-12 pt-28 sm:px-10 lg:px-16">
        <AnimatePresence mode="wait" initial={false}>
          {active ? (
            <motion.div
              key={active.id}
              className="w-full max-w-3xl text-left"
              initial={{ opacity: 0, x: reduce ? 0 : 42 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: reduce ? 0 : -42 }}
              transition={{ duration: reduce ? 0.2 : 0.7, ease: EASE }}
            >
              <p className="font-body text-label uppercase tracking-[0.2em] text-gesso/75">
                {active.artist.name} <span className="mx-2 text-gilt">/</span>
                {active.medium.name} <span className="mx-2 text-gilt">/</span>
                {active.year}
              </p>
              <h1 className="mt-6 max-w-3xl font-display text-[clamp(2.8rem,7vw,6.5rem)] font-medium leading-[0.98] tracking-[-0.025em] text-gesso">
                {active.title}
              </h1>
              <p className="mt-7 max-w-xl font-body text-base leading-8 text-gesso/85 sm:text-lg">
                {active.description || `Discover this original work by ${active.artist.name}, part of the B-Edge collection.`}
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-5">
                <Link
                  href={`/artworks/${active.slug}`}
                  className="inline-flex min-h-12 items-center justify-center border border-gesso/80 px-7 py-3 font-body text-label uppercase tracking-[0.16em] text-gesso transition-colors duration-300 hover:border-gesso hover:bg-gesso hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
                >
                  Explore this artwork <span aria-hidden className="ml-4 text-lg">↗</span>
                </Link>
                <Link
                  href="/gallery"
                  className="inline-flex min-h-12 items-center border-b border-gesso/50 font-body text-label uppercase tracking-[0.16em] text-gesso/85 transition-colors hover:border-gesso hover:text-gesso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt"
                >
                  View the collection
                </Link>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="empty-hero"
              className="max-w-3xl text-left"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6 }}
            >
              <p className="font-body text-label uppercase tracking-[0.2em] text-gesso/70">
                B-Edge Artworks
              </p>
              <h1 className="mt-6 font-quiet text-[clamp(2.8rem,7vw,6.5rem)] leading-[0.98] text-gesso">
                Where art lives beyond time.
              </h1>
              <p className="mt-7 max-w-xl font-body text-lg leading-8 text-gesso/85">
                A curated gallery of original paintings, sculpture and works that tell a story.
              </p>
              <Link
                href="/gallery"
                className="mt-9 inline-flex min-h-12 items-center border border-gesso/80 px-7 py-3 font-body text-label uppercase tracking-[0.16em] text-gesso transition-colors hover:bg-gesso hover:text-ink"
              >
                Discover the collection <span aria-hidden className="ml-4 text-lg">↗</span>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="relative z-10 flex min-h-14 items-center justify-between gap-5 px-6 pb-6 sm:px-10 sm:pb-8 lg:px-16">
        <div className="flex items-center gap-3">
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(index - 1)}
                aria-label="Previous artwork"
                className="flex h-11 w-11 items-center justify-center border border-gesso/35 text-xl text-gesso transition-colors hover:border-gesso hover:bg-gesso/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt"
              >
                <span aria-hidden>←</span>
              </button>
              <ol className="flex items-center gap-2" aria-label="Featured artwork slides">
                {slides.map((work, i) => {
                  const isActive = i === index;
                  return (
                    <li key={work.id}>
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-label={`Show slide ${i + 1} of ${count}: ${work.title}`}
                        aria-current={isActive ? "true" : undefined}
                        className="group flex h-11 items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt"
                      >
                        <span
                          className={cn(
                            "relative block h-px overflow-hidden bg-gesso/35 transition-[width] duration-500",
                            isActive ? "w-12 sm:w-16" : "w-6 group-hover:bg-gesso/70 sm:w-8",
                          )}
                        >
                          {isActive && (
                            <motion.span
                              className="absolute inset-0 origin-left bg-gesso"
                              style={{ scaleX: timed ? progress : 1 }}
                            />
                          )}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
              <button
                type="button"
                onClick={() => go(index + 1)}
                aria-label="Next artwork"
                className="flex h-11 w-11 items-center justify-center border border-gesso/35 text-xl text-gesso transition-colors hover:border-gesso hover:bg-gesso/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt"
              >
                <span aria-hidden>→</span>
              </button>
              {timed && (
                <button
                  type="button"
                  onClick={() => setStopped((value) => !value)}
                  aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
                  className="flex h-11 w-11 items-center justify-center text-gesso/75 transition-colors hover:text-gesso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt"
                >
                  <svg aria-hidden viewBox="0 0 24 24" className="h-3.5 w-3.5" fill={stopped ? "currentColor" : "none"} stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
                    {stopped ? <path d="M8 5.5v13l11-6.5z" /> : <path d="M9 5.5v13M15 5.5v13" />}
                  </svg>
                </button>
              )}
              <p className="sr-only" aria-live={running ? "off" : "polite"} aria-atomic="true">
                {active ? `Slide ${index + 1} of ${count}: ${active.title}` : ""}
              </p>
            </>
          )}
        </div>

        <a
          href={FACEBOOK_URL}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="B-Edge Artworks on Facebook"
          className="flex h-11 w-11 items-center justify-center text-gesso/80 transition-colors hover:text-gesso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-[18px] w-[18px]" aria-hidden="true">
            <path d="M22 12.06C22 6.505 17.523 2 12 2S2 6.505 2 12.06c0 5.02 3.657 9.184 8.438 9.94v-7.03H7.898v-2.91h2.54V9.845c0-2.507 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562v1.878h2.773l-.443 2.91h-2.33V22c4.78-.756 8.437-4.92 8.437-9.94Z" />
          </svg>
        </a>
      </div>
    </section>
  );
}
