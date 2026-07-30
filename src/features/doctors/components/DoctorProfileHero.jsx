import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  StarFillIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";

export default function DoctorProfileHero({ doctor, averageRating }) {
  return (
    <section className="border-b border-line/20 bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-8 lg:py-12">
        <Link
          to="/doctors"
          className="inline-flex items-center gap-2 text-sm font-semibold text-body transition hover:text-brand"
        >
          <ArrowLeftIcon />
          Back to doctors
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-[22rem_1fr] lg:items-stretch">
          <div className="relative min-h-[24rem] overflow-hidden rounded-[2rem] bg-card shadow-[0_20px_45px_-18px_rgba(0,107,86,0.24)]">
            <ImageOrFallback
              src={doctor.imageUrl}
              name={doctor.name}
              alt={doctor.name}
              className="absolute inset-0 size-full object-cover object-top"
              fallbackClassName="absolute inset-0 size-full"
            />
            <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/70 to-transparent" />
            <span className="absolute top-5 left-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/80 px-3 py-2 text-xs font-bold text-brand shadow-lg backdrop-blur-md dark:bg-black/45 dark:text-brand-accent">
              <BadgeCheckIcon />
              Verified specialist
            </span>
            <div className="absolute right-5 bottom-5 left-5 flex items-center justify-between gap-4 rounded-2xl border border-white/20 bg-black/35 p-4 text-white backdrop-blur-md">
              <div>
                <p className="text-xs text-white/65">
                  {doctor.category?.name}
                </p>
                <p className="mt-1 text-sm font-semibold">
                  Book your next visit
                </p>
              </div>
              {averageRating !== null ? (
                <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-2 text-sm font-bold">
                  <StarFillIcon />
                  {Number(averageRating).toFixed(1)}
                </span>
              ) : null}
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/15 bg-brand/10 px-4 py-2 text-xs font-bold tracking-[0.08em] text-brand uppercase">
              <StethoscopeIcon />
              {doctor.category?.name || "Specialist"}
            </span>
            <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              {doctor.name}
            </h1>

            <div className="mt-7">
              <h2 className="text-lg font-bold text-ink">About Doctor</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-body">
                {doctor.bio || "This specialist has not added a bio yet."}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
