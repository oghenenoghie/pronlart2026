"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  animate,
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

/**
 * The home page's opening screen: a full-viewport slideshow of the featured
 * artworks' images (uploaded through the admin), dimmed by a flat ink tint,
 * with the headline, one line of copy and a single call to action centred
 * over it. The header floats transparently above it (see Header).
 */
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
      onComplete: () => setIndex((i) => (i + 1) % count),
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

  // Keyboard users get a still slideshow while they are inside it.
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
  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 24 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, delay, ease: EASE },
  });

  return (
    <section
      ref={regionRef}
      aria-roledescription={count > 1 ? "carousel" : undefined}
      aria-label="Welcome to B-Edge Artworks"
      onKeyDown={onKeyDown}
      onFocus={onFocus}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        touchStartX.current = null;
      }}
      className="relative isolate flex h-[100svh] min-h-[560px] w-full flex-col overflow-hidden bg-ink text-gesso"
      style={{ touchAction: "pan-y" }}
    >
      <div className="absolute inset-0 -z-10" aria-hidden={count === 0}>
        {slides.map((work, i) => {
          const image = work.images.find((img) => img.isPrimary) ?? work.images[0];
          const isActive = i === index;
          return (
            <motion.div
              key={work.id}
              aria-hidden={!isActive}
              className="absolute inset-0"
              initial={false}
              animate={
                isActive ? { opacity: 1, scale: 1 } : { opacity: 0, scale: reduce ? 1 : 1.06 }
              }
              transition={{ duration: reduce ? 0.2 : 1.4, ease: EASE }}
            >
              <Image
                src={image.path}
                alt={isActive ? image.alt : ""}
                fill
                sizes="100vw"
                priority={i === 0}
                draggable={false}
                className="select-none object-cover"
              />
            </motion.div>
          );
        })}
        {/* A flat tint, not a gradient: it keeps the white type legible on any artwork. */}
        <div className="absolute inset-0 bg-ink/55" />
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-24 text-center">
        <motion.h1
          {...rise(0.1)}
          className="font-quiet text-[clamp(2.3rem,7vw,6.75rem)] font-medium uppercase leading-[0.95] tracking-[0.01em] text-gesso"
        >
          Where art lives
          <br />
          beyond time
        </motion.h1>
        <motion.p
          {...rise(0.3)}
          className="mt-7 max-w-[25rem] font-body text-base leading-relaxed text-gesso/90 sm:text-lg"
        >
          A gallery where imagination, emotion, and stories come alive through every artwork.
        </motion.p>
        <motion.div {...rise(0.45)} className="mt-9">
          <Link
            href="/gallery"
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-gesso/80 px-7 py-3 font-body text-base font-medium text-gesso transition-colors duration-300 hover:border-gesso hover:bg-gesso hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            Discover the Art
          </Link>
        </motion.div>
      </div>

      <div className="flex min-h-11 items-center justify-between gap-6 px-6 pb-6 sm:px-10 sm:pb-8 lg:px-16">
        <div className="flex items-center gap-2">
          {count > 1 && (
            <>
              <ol className="flex items-center gap-2" aria-label="Slides">
                {slides.map((work, i) => {
                  const isActive = i === index;
                  return (
                    <li key={work.id}>
                      <button
                        type="button"
                        onClick={() => go(i)}
                        aria-label={"Show slide " + (i + 1) + " of " + count + ": " + work.title}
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
              {timed && (
                <button
                  type="button"
                  onClick={() => setStopped((value) => !value)}
                  aria-label={stopped ? "Play slideshow" : "Pause slideshow"}
                  className="flex h-11 w-11 items-center justify-center text-gesso/70 transition-colors hover:text-gesso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt"
                >
                  <svg
                    aria-hidden
                    viewBox="0 0 24 24"
                    className="h-3.5 w-3.5"
                    fill={stopped ? "currentColor" : "none"}
                    stroke="currentColor"
                    strokeWidth={1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    {stopped ? <path d="M8 5.5v13l11-6.5z" /> : <path d="M9 5.5v13M15 5.5v13" />}
                  </svg>
                </button>
              )}
              <p className="sr-only" aria-live={running ? "off" : "polite"} aria-atomic="true">
                {active ? "Slide " + (index + 1) + " of " + count + ": " + active.title : ""}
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
