import { useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useQueries } from "@tanstack/react-query";
import CategoryIcon from "../../categories/lib/categoryIcons";

/** Cap the per-category count requests so a huge catalog cannot fan out. */
const MAX_COUNTED_CATEGORIES = 24;

/** Seconds each specialty takes to cross the viewport — sets the marquee pace. */
const SECONDS_PER_SPECIALTY = 4.5;
const MINIMUM_DURATION = 20;

function doctorCountLabel(count) {
  if (count === undefined || count === null) return null;
  if (count === 0) return "No doctors yet";
  return count === 1 ? "1 doctor" : `${count} doctors`;
}

function SpecialtyCard({ category, count, isDuplicate }) {
  const countLabel = doctorCountLabel(count);

  return (
    <li className="w-32 shrink-0 sm:w-36">
      <Link
        to={`/doctors?categoryId=${encodeURIComponent(category.id)}`}
        tabIndex={isDuplicate ? -1 : undefined}
        className="group flex h-full w-full flex-col items-center rounded-2xl px-1 py-4 text-center transition duration-200 hover:-translate-y-1 focus-visible:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span className="flex size-14 items-center justify-center rounded-xl bg-brand/10 text-brand transition duration-200 group-hover:bg-brand group-hover:text-on-brand">
          <CategoryIcon name={category.name} className="size-7" />
        </span>

        <h3 className="mt-4 line-clamp-2 text-sm leading-snug font-semibold text-ink transition duration-200 group-hover:text-brand">
          {category.name}
        </h3>

        <span className="mt-auto pt-2 text-xs text-muted">
          {countLabel ?? (
            <span className="inline-block h-2.5 w-14 animate-pulse rounded-full bg-line/40" />
          )}
        </span>
      </Link>
    </li>
  );
}

function SpecialtySkeleton() {
  return (
    <li className="flex w-32 shrink-0 flex-col items-center px-1 py-4 sm:w-36">
      <span className="size-14 animate-pulse rounded-xl bg-line/25" />
      <span className="mt-4 h-3.5 w-24 animate-pulse rounded-full bg-line/25" />
      <span className="mt-3 h-2.5 w-16 animate-pulse rounded-full bg-line/20" />
    </li>
  );
}

export default function SpecialtiesSlider({ categories = [], isLoading }) {
  const viewportRef = useRef(null);
  const firstCopyRef = useRef(null);
  const [copies, setCopies] = useState(2);

  const countedCategories = categories.slice(0, MAX_COUNTED_CATEGORIES);

  // One tiny request per specialty (pageSize 1) — we only read `total`, so the
  // count stays accurate no matter how many doctors a specialty has.
  const countQueries = useQueries({
    queries: countedCategories.map((category) => ({
      queryKey: ["doctors", "count", category.id],
      queryFn: async () => {
        const { listDoctors } = await import("../../doctors/api/doctorsApi");
        const { total } = await listDoctors({
          categoryId: category.id,
          page: 1,
          pageSize: 1,
        });
        return total;
      },
      staleTime: 5 * 60 * 1000,
    })),
  });

  /* A short list would leave a visible gap as the track scrolls, so repeat it
     until the copies comfortably out-measure the viewport. */
  useLayoutEffect(() => {
    const measure = () => {
      const viewport = viewportRef.current;
      const firstCopy = firstCopyRef.current;
      if (!viewport || !firstCopy) return;

      const copyWidth = firstCopy.getBoundingClientRect().width;
      if (!copyWidth) return;

      const needed = Math.max(
        2,
        Math.ceil((viewport.clientWidth * 2) / copyWidth),
      );
      setCopies((current) => (current === needed ? current : needed));
    };

    measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, [countedCategories.length, isLoading]);

  if (!isLoading && categories.length === 0) return null;

  const duration = Math.max(
    MINIMUM_DURATION,
    countedCategories.length * SECONDS_PER_SPECIALTY,
  );

  return (
    <section
      id="specialties"
      aria-labelledby="specialties-heading"
      className="bg-surface py-16 lg:py-20"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <h2
              id="specialties-heading"
              className="text-3xl font-semibold tracking-tight text-ink"
            >
              Browse by specialty
            </h2>
            <p className="mt-3 text-base text-body">
              Pick a specialty and jump straight to the doctors who practise it.
            </p>
          </div>

          <Link
            to="/doctors"
            className="shrink-0 text-sm font-bold tracking-[0.035em] text-brand hover:underline"
          >
            See all
          </Link>
        </div>

        {/* Bleeds the container padding so cards clip at the container edge,
            matching the services marquee below. */}
        <div
          ref={viewportRef}
          className="specialty-marquee-viewport relative -mx-6 mt-8 overflow-hidden px-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {/* Edge fades so specialties dissolve instead of being cut off. */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-surface to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-surface to-transparent"
          />

          {isLoading ? (
            <ul
              aria-label="Doctor specialties"
              aria-busy="true"
              className="flex w-max gap-1 sm:gap-2"
            >
              {Array.from({ length: 8 }, (_, index) => (
                <SpecialtySkeleton key={index} />
              ))}
            </ul>
          ) : (
            <div
              className="specialty-marquee-track flex w-max"
              style={{
                "--specialty-shift": `-${100 / copies}%`,
                "--specialty-duration": `${duration}s`,
              }}
            >
              {Array.from({ length: copies }, (_, copyIndex) => (
                <ul
                  key={copyIndex}
                  ref={copyIndex === 0 ? firstCopyRef : undefined}
                  aria-label={
                    copyIndex === 0 ? "Doctor specialties" : undefined
                  }
                  aria-hidden={copyIndex === 0 ? undefined : "true"}
                  className="flex shrink-0 gap-1 pr-1 sm:gap-2 sm:pr-2"
                >
                  {countedCategories.map((category, index) => (
                    <SpecialtyCard
                      key={category.id}
                      category={category}
                      count={countQueries[index]?.data}
                      isDuplicate={copyIndex > 0}
                    />
                  ))}
                </ul>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
