import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  ClockIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { formatTime } from "../../../lib/format";

export default function BookingsHero({ counts, nextBooking, onViewDetails }) {
  return (
    <section className="border-b border-line/20 bg-surface">
      <div className="relative mx-auto grid max-w-7xl gap-14 px-6 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
        <div className="max-w-2xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-brand/20 bg-card/75 px-4 py-2 text-xs font-bold tracking-[0.1em] text-brand uppercase shadow-sm backdrop-blur-md">
            <CalendarIcon />
            Your care schedule
          </span>

          <h1 className="mt-7 text-5xl leading-[1.02] font-extrabold tracking-tight text-ink sm:text-6xl">
            Your care,
            <br />
            perfectly{" "}
            <span className="relative inline-block">
              <span className="animate-shine bg-gradient-to-r from-brand via-brand-accent to-brand bg-[length:200%_100%] bg-clip-text text-transparent">
                in sync
              </span>
              <svg
                className="absolute -bottom-2 left-0 w-full text-brand-accent"
                viewBox="0 0 170 18"
                fill="none"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M3 12C38 5 82 4 118 7c22 2 38 4 49 8"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  className="animate-draw"
                  pathLength="1"
                />
              </svg>
              <span className="absolute -top-4 -right-5 text-base text-brand-accent">
                ✦
              </span>
            </span>
            <span className="text-ink">.</span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-8 text-body">
            One calm space for every visit. See what is next, revisit past
            consultations, and stay connected to your care journey.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
            <div className="flex items-center gap-3">
              <span className="flex size-10 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <CalendarIcon />
              </span>
              <div>
                <p className="text-xl font-extrabold leading-none text-ink">
                  {counts.Upcoming || 0}
                </p>
                <p className="mt-1 text-xs font-medium text-body">Upcoming</p>
              </div>
            </div>
            <span className="hidden h-9 w-px bg-line/40 sm:block" />
            <div>
              <p className="text-xl font-extrabold leading-none text-ink">
                {counts.All}
              </p>
              <p className="mt-1 text-xs font-medium text-body">Total visits</p>
            </div>
            <span className="hidden h-9 w-px bg-line/40 sm:block" />
            <div className="flex items-center gap-2 text-sm font-semibold text-brand">
              <BadgeCheckIcon />
              Care history up to date
            </div>
          </div>
        </div>

        {nextBooking ? (
          <div className="relative mx-auto w-full max-w-[31rem] py-5 lg:mr-0">
            <div className="absolute inset-5 -rotate-3 rounded-[2rem] border border-brand/15 bg-brand-mint/45 dark:bg-brand/10" />
            <div className="absolute inset-5 rotate-3 rounded-[2rem] border border-brand-accent/25 bg-card/75 shadow-xl backdrop-blur-sm" />

            <div className="booking-hero-card relative overflow-hidden rounded-[2rem] bg-booking-hero text-white shadow-[0_28px_60px_-20px_rgba(0,107,86,0.55)] dark:shadow-[0_28px_60px_-20px_rgba(0,0,0,0.65)]">
              <div className="pointer-events-none absolute -top-20 -right-16 size-52 rounded-full border-[32px] border-white/5" />
              <div className="pointer-events-none absolute right-20 -bottom-24 size-44 rounded-full bg-brand-accent/15 blur-2xl" />

              <div className="relative border-b border-white/15 p-6 sm:p-7">
                <div className="flex items-start justify-between gap-5">
                  <div>
                    <span className="flex items-center gap-2 text-[11px] font-bold tracking-[0.14em] text-brand-mint uppercase">
                      <span className="size-2 animate-pulse rounded-full bg-brand-accent" />
                      Next appointment
                    </span>
                    <p className="mt-3 text-sm text-white/65">Coming up</p>
                  </div>
                  <div className="flex h-[4.75rem] w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-2xl bg-white text-brand shadow-lg dark:bg-booking-raised dark:text-brand-accent">
                    <span className="text-[10px] font-extrabold tracking-[0.15em] uppercase">
                      {nextBooking.month}
                    </span>
                    <span className="text-3xl font-extrabold leading-none text-ink">
                      {nextBooking.shortDate}
                    </span>
                  </div>
                </div>

                <div className="mt-6 flex items-center gap-4">
                  <div className="size-16 shrink-0 overflow-hidden rounded-full border-2 border-brand-accent/60 bg-white/10 p-0.5">
                    <ImageOrFallback
                      src={nextBooking.doctor?.imageUrl}
                      name={nextBooking.doctor?.name}
                      alt=""
                      className="size-full rounded-full object-cover"
                      fallbackClassName="size-full rounded-full"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="truncate text-xl font-bold text-white">
                      {nextBooking.doctor?.name || "Doctor"}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-brand-mint">
                      <StethoscopeIcon />
                      {nextBooking.doctor?.category?.name || "Specialist"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="relative grid grid-cols-2 gap-3 p-6 sm:p-7">
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                  <span className="text-brand-mint">
                    <ClockIcon />
                  </span>
                  <p className="mt-3 text-[10px] font-bold tracking-[0.1em] text-white/55 uppercase">
                    Time
                  </p>
                  <p className="mt-1 text-sm font-bold text-white">
                    {formatTime(nextBooking.scheduledAt)}
                  </p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-white/10 p-4 backdrop-blur-sm">
                  <span className="text-brand-mint">
                    <StethoscopeIcon />
                  </span>
                  <p className="mt-3 text-[10px] font-bold tracking-[0.1em] text-white/55 uppercase">
                    Visit type
                  </p>
                  <p className="mt-1 truncate text-sm font-bold text-white">
                    Clinic visit
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onViewDetails(nextBooking.id)}
                  className="group col-span-2 flex min-h-12 items-center justify-between rounded-2xl bg-booking-hero-action px-5 text-sm font-extrabold text-booking-hero-action-text shadow-lg transition hover:bg-booking-hero-action-hover"
                >
                  View appointment details
                  <span className="flex size-8 items-center justify-center rounded-full bg-brand-dark/10 dark:bg-black/15">
                    <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
                  </span>
                </button>
              </div>
            </div>

            <div className="absolute -right-3 bottom-0 hidden items-center gap-3 rounded-2xl border border-line/20 bg-card/90 p-3 shadow-xl backdrop-blur-md sm:flex">
              <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <BadgeCheckIcon />
              </span>
              <div>
                <p className="text-xs font-bold text-ink">Booking confirmed</p>
                <p className="mt-0.5 text-[10px] text-body">
                  You are all set
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
