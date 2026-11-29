import Link from "next/link";
import { HeroSlides } from "@/components/home/HeroSlides";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";
import type { Artwork } from "@/types";

export type HeroStats = {
  works: number;
  artists: number;
  movements: number;
};

/**
 * Home hero. The featured artwork fills the whole hero, edge to edge, with no
 * tint or fade over it. Text sits on solid gesso panels instead, so it stays
 * legible on any image: beside the artwork on wide screens (xl), and below a
 * full-width image band on smaller ones, where nothing covers the artwork.
 */
export function HeroSection({ works, stats }: { works: Artwork[]; stats: HeroStats }) {
  const figures = [
    { value: stats.works, label: "Original works" },
    { value: stats.artists, label: "Artists" },
    { value: stats.movements, label: "Art movements" },
  ].filter((figure) => figure.value > 0);
  const hasImages = works.some((work) => work.images.length > 0);

  return (
    <section className="relative isolate overflow-hidden bg-gesso text-ink xl:min-h-[min(920px,calc(100svh-5rem))]">
      {hasImages && (
        <div className="relative xl:absolute xl:inset-0 xl:z-0">
          <HeroSlides works={works} />
        </div>
      )}

      {/* On xl this layer spans the hero above the artwork; only its panel takes clicks. */}
      <div
        className={cn(
          "relative z-10 mx-auto flex max-w-[1600px] flex-col px-6 py-12 sm:px-10 sm:py-16 xl:pointer-events-none xl:min-h-[min(920px,calc(100svh-5rem))] xl:justify-center xl:px-16 xl:py-20",
          !hasImages && "min-h-[640px] justify-center",
        )}
      >
        <Reveal>
          <div className="max-w-3xl xl:pointer-events-auto xl:max-w-[42rem] xl:border xl:border-ink/10 xl:bg-gesso xl:p-12">
            <p className="font-body text-[0.68rem] uppercase tracking-[0.28em] text-ink/60 sm:text-xs">
              B-Edge Art Collections <span className="mx-3 text-gilt">/</span> Original works
            </p>
            <h1 className="mt-7 font-display text-[clamp(3.2rem,12vw,6.5rem)] font-medium leading-[0.88] tracking-[-0.05em] text-ink xl:text-[clamp(4.5rem,5.4vw,5.6rem)]">
              Where art lives
              <br />
              <span className="font-normal italic text-ink/75">beyond time.</span>
            </h1>
            <p className="mt-7 max-w-xl font-body text-base leading-8 text-ink/75 sm:text-lg">
              Discover original paintings, sculpture and bronze from a considered collection
              of artists and art movements.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <Link
                href="/gallery"
                className="inline-flex min-h-14 items-center justify-center bg-ink px-8 py-4 font-body text-[0.68rem] uppercase tracking-[0.18em] text-gesso transition-colors hover:bg-gilt hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt focus-visible:ring-offset-2 focus-visible:ring-offset-gesso"
              >
                Explore the collection <span aria-hidden className="ml-5 text-lg">↗</span>
              </Link>
              <Link
                href="/artists"
                className="inline-flex min-h-14 items-center border-b border-ink/45 px-1 py-3 font-body text-[0.68rem] uppercase tracking-[0.18em] text-ink transition-colors hover:border-gilt hover:text-ink/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gilt"
              >
                Meet the artists
              </Link>
            </div>

            {figures.length > 0 && (
              <dl className="mt-10 grid max-w-[32rem] grid-cols-3 gap-6 border-t border-ink/20 pt-4 sm:gap-12">
                {figures.map((figure) => (
                  <div key={figure.label} className="flex flex-col-reverse">
                    <dt className="mt-1 font-body text-[0.58rem] uppercase leading-5 tracking-[0.16em] text-ink/60 sm:text-[0.65rem]">
                      {figure.label}
                    </dt>
                    <dd className="font-display text-2xl italic text-ink sm:text-3xl">
                      <CountUp value={figure.value} />
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
