import Link from "next/link";
import { HeroSlides } from "@/components/home/HeroSlides";
import { CountUp } from "@/components/motion/CountUp";
import { Reveal } from "@/components/motion/Reveal";
import type { Artwork } from "@/types";

export type HeroStats = {
  works: number;
  artists: number;
  movements: number;
};

export function HeroSection({ works, stats }: { works: Artwork[]; stats: HeroStats }) {
  const figures = [
    { value: stats.works, label: "Original works" },
    { value: stats.artists, label: "Artists" },
    { value: stats.movements, label: "Art movements" },
  ].filter((figure) => figure.value > 0);

  return (
    <section className="relative bg-gesso text-ink">
      <div className="mx-auto max-w-[1600px] px-6 pb-12 pt-16 sm:px-10 sm:pt-20 lg:px-16 lg:pt-24">
        <Reveal>
          <div className="max-w-3xl">
            <p className="font-body text-[0.68rem] uppercase tracking-[0.28em] text-ink/60 sm:text-xs">
              B-Edge Art Collections <span className="mx-3 text-gilt">/</span> Original works
            </p>
            <h1 className="mt-8 max-w-4xl font-display text-[clamp(3rem,8vw,7.2rem)] font-medium leading-[0.9] tracking-[-0.045em] text-ink">
              Where art lives
              <br />
              <span className="font-normal italic text-ink/75">beyond time.</span>
            </h1>
            <p className="mt-8 max-w-xl font-body text-base leading-8 text-ink/75 sm:text-lg">
              Discover original paintings, sculpture and bronze from a considered collection
              of artists and art movements.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-5">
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
          </div>
        </Reveal>

        {figures.length > 0 && (
          <dl className="mt-12 grid max-w-[32rem] grid-cols-3 gap-6 border-t border-ink/15 pt-5 sm:gap-12">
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

      {works.some((work) => work.images.length > 0) && (
        <div className="relative w-full border-t border-ink/10">
          <HeroSlides
            works={works}
            imageClassName="h-[72vh] min-h-[480px] sm:h-[76vh] lg:h-[min(760px,82vh)]"
          />
        </div>
      )}

      <div className="mx-auto flex max-w-[1600px] items-center justify-end gap-5 px-6 py-6 font-body text-[0.62rem] uppercase tracking-[0.2em] text-ink/65 sm:px-10 lg:px-16">
        <span>Paintings</span><span className="text-gilt">•</span>
        <span>Sculpture</span><span className="text-gilt">•</span>
        <span>Bronze</span>
      </div>
    </section>
  );
}
