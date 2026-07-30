import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  ClockIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import {
  formatRelative,
  formatTime,
  isCancelledStatus,
  isCompletedStatus,
  isUpcomingStatus,
} from "../../../lib/format";

const STATUS_STYLES = {
  Upcoming:
    "bg-brand/10 text-brand dark:bg-brand-accent/10 dark:text-brand-accent",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-50 text-red-600",
};

export default function BookingCard({
  booking,
  isExpanded,
  isPendingCancel,
  cancelError,
  cancelPending,
  onToggle,
  onRequestCancel,
  onKeep,
  onCancel,
  onReview,
}) {
  const isUpcoming = isUpcomingStatus(booking.rawStatus);
  const isCompleted = isCompletedStatus(booking.rawStatus);
  const isCancelled = isCancelledStatus(booking.rawStatus);

  return (
    <article
      id={booking.id}
      className="group scroll-mt-24 overflow-hidden rounded-[22px] border border-booking-line bg-booking text-booking-text shadow-[0_12px_32px_rgba(0,107,86,0.08)] transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_20px_40px_rgba(0,107,86,0.14)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.22)] dark:hover:border-brand-accent/35 dark:hover:shadow-[0_22px_44px_rgba(0,107,86,0.2)]"
    >
      <div className="compact-booking-body">
        <div className="flex gap-3">
          <div className="h-[68px] w-[58px] shrink-0 overflow-hidden rounded-xl border border-booking-line bg-booking-raised">
            <ImageOrFallback
              src={booking.doctor?.imageUrl}
              name={booking.doctor?.name}
              alt=""
              className="size-full object-cover"
              fallbackClassName="size-full"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-bold text-booking-text">
              {booking.doctor?.name || "Doctor"}
            </h3>
            <p className="mt-0.5 truncate text-xs text-booking-muted">
              {booking.doctor?.category?.name || "Specialist"}
            </p>
            <div
              className={
                "mt-2 flex items-center gap-2 rounded-lg px-3 py-1.5 text-[10px] font-bold " +
                (STATUS_STYLES[booking.displayStatus] ||
                  STATUS_STYLES.Upcoming)
              }
            >
              <span className="size-1.5 rounded-full bg-current" />
              {booking.displayStatus}
            </div>
          </div>
        </div>

        <div className="my-4 h-px bg-booking-line" />

        <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-xs text-booking-muted">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-brand dark:text-brand-accent">
              <CalendarIcon />
            </span>
            <span className="truncate">{booking.date}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-brand dark:text-brand-accent">
              <StethoscopeIcon />
            </span>
            <span className="truncate">Clinic visit</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-brand dark:text-brand-accent">
              <ClockIcon />
            </span>
            {formatTime(booking.scheduledAt)}
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-brand dark:text-brand-accent">
              <BadgeCheckIcon />
            </span>
            <span className="truncate">#{booking.id.slice(-8)}</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end border-t border-booking-line pt-4">
          <button
            type="button"
            onClick={onToggle}
            aria-expanded={isExpanded}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-brand transition hover:bg-booking-raised dark:text-brand-accent"
          >
            {isExpanded ? "Hide details" : "View details"}
            <ArrowRightIcon
              className={
                "transition-transform " + (isExpanded ? "rotate-90" : "")
              }
            />
          </button>
        </div>
      </div>

      {isExpanded ? (
        <div className="compact-booking-details border-t border-booking-line bg-booking-raised">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[9px] font-bold tracking-[0.1em] text-booking-muted uppercase">
                Booking reference
              </p>
              <p className="mt-1 break-all text-xs font-semibold text-booking-text">
                #{booking.id}
              </p>
            </div>
            {isUpcoming ? (
              <Link
                to={`/doctors/${booking.doctor?.id}`}
                className="rounded-lg border border-booking-line px-3 py-2 text-xs font-bold text-brand transition hover:border-brand/30 hover:bg-booking dark:text-brand-accent dark:hover:border-brand-accent/40"
              >
                Book again
              </Link>
            ) : null}
          </div>

          {booking.patientNotes ? (
            <p className="mt-4 whitespace-pre-line text-xs leading-5 text-booking-muted">
              {booking.patientNotes}
            </p>
          ) : null}

          {isCancelled && booking.cancelledAt ? (
            <p className="mt-4 text-xs text-booking-muted">
              Cancelled {formatRelative(booking.cancelledAt)}
              {booking.cancelledBy
                ? ` by ${booking.cancelledBy.toLowerCase()}`
                : ""}
            </p>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center gap-3">
            {isUpcoming && !isPendingCancel ? (
              <button
                type="button"
                onClick={onRequestCancel}
                className="text-xs font-semibold text-red-600 transition hover:text-red-700 hover:underline dark:text-red-300 dark:hover:text-red-200"
              >
                Cancel booking
              </button>
            ) : null}

            {isCompleted && !booking.hasReview ? (
              <button
                type="button"
                onClick={onReview}
                className="rounded-lg bg-brand px-3 py-2 text-xs font-bold text-white transition hover:bg-brand-dark"
              >
                Leave a review
              </button>
            ) : null}
            {isCompleted && booking.hasReview ? (
              <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <BadgeCheckIcon />
                Review submitted
              </span>
            ) : null}
          </div>

          {isPendingCancel ? (
            <div
              className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3"
              role="alert"
            >
              <p className="text-xs font-semibold text-red-700 dark:text-red-200">
                Are you sure you want to cancel this appointment?
              </p>
              {cancelError ? (
                <p className="mt-2 text-xs text-red-700">{cancelError}</p>
              ) : null}
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={onKeep}
                  className="rounded-lg px-3 py-2 text-xs font-semibold text-booking-muted transition hover:bg-booking"
                >
                  Keep
                </button>
                <button
                  type="button"
                  disabled={cancelPending}
                  onClick={onCancel}
                  className="rounded-lg bg-red-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-600 disabled:opacity-60"
                >
                  {cancelPending ? "Cancelling…" : "Yes, cancel"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
