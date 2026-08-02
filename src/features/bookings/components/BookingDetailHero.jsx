import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  CalendarIcon,
  ClockIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { formatDateLong, formatTime } from "../../../lib/format";

const STATUS_STYLES = {
  PENDING: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-200",
  CONFIRMED: "border-brand/15 bg-brand/10 text-brand dark:text-brand-accent",
  COMPLETED: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
  CANCELLED: "border-red-200 bg-red-50 text-red-600 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300",
};

const STATUS_LABELS = {
  PENDING: "Pending confirmation",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export default function BookingDetailHero({ appointment }) {
  return (
    <section className="border-b border-line/20 bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-8 lg:py-10">
        <Link
          to="/bookings"
          className="inline-flex items-center gap-2 text-sm font-semibold text-body transition hover:text-brand"
        >
          <ArrowLeftIcon />
          Back to my bookings
        </Link>

        <div className="mt-6 overflow-hidden rounded-[2rem] border border-line/25 bg-card shadow-[0_16px_40px_-24px_rgba(0,107,86,0.35)]">
          <div className="grid gap-7 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_30rem] lg:items-center">
            <div className="flex min-w-0 items-center gap-4 sm:gap-5">
              <div className="size-20 shrink-0 overflow-hidden rounded-2xl border border-line/30 bg-surface p-0.5 sm:size-24">
                <ImageOrFallback
                  src={appointment.doctor?.imageUrl}
                  name={appointment.doctor?.name}
                  alt=""
                  className="size-full rounded-[0.9rem] object-cover"
                  fallbackClassName="size-full rounded-[0.9rem] text-xl"
                />
              </div>
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-extrabold tracking-[0.1em] uppercase ${STATUS_STYLES[appointment.status] || STATUS_STYLES.PENDING}`}
                >
                  <span className="size-1.5 rounded-full bg-current" />
                  {STATUS_LABELS[appointment.status] || appointment.status}
                </span>
                <p className="mt-3 text-[11px] font-bold tracking-[0.12em] text-brand uppercase">
                  Appointment details
                </p>
                <h1 className="mt-1 truncate text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                  {appointment.doctor?.name || "Doctor"}
                </h1>
                <p className="mt-1.5 flex items-center gap-2 text-sm font-semibold text-body">
                  <span className="text-brand dark:text-brand-accent">
                    <StethoscopeIcon />
                  </span>
                  {appointment.doctor?.category?.name || "Specialist"}
                </p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex items-center gap-3 rounded-2xl border border-line/25 bg-surface/70 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-brand shadow-sm dark:text-brand-accent">
                  <CalendarIcon className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
                    Visit date
                  </p>
                  <p className="mt-1 truncate text-sm font-bold text-ink">
                    {formatDateLong(appointment.scheduledAt)}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded-2xl border border-line/25 bg-surface/70 p-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-card text-brand shadow-sm dark:text-brand-accent">
                  <ClockIcon />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
                    Time
                  </p>
                  <p className="mt-1 text-sm font-bold text-ink">
                    {formatTime(appointment.scheduledAt)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {appointment.status === "COMPLETED" ? (
            <div className="flex items-center gap-2 border-t border-line/20 bg-brand/5 px-5 py-3.5 text-xs font-semibold text-body sm:px-7">
              <span className="text-brand dark:text-brand-accent">
                <BadgeCheckIcon />
              </span>
              Your completed visit and care record are kept together here.
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
