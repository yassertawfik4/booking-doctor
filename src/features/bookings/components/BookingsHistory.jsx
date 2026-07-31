import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  CalendarIcon,
} from "../../../components/icons";
import BookingCard from "./BookingCard";
import { getUserErrorMessage } from "../../../lib/notifications";

const FILTERS = ["All", "Upcoming", "Completed", "Cancelled"];

export default function BookingsHistory({
  bookings,
  counts,
  activeFilter,
  error,
  expandedId,
  pendingCancelId,
  cancelError,
  cancelPending,
  onFilterChange,
  onToggle,
  onRequestCancel,
  onKeep,
  onCancel,
  onReview,
}) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-10 lg:py-14">
      <div className="flex flex-col gap-6 border-b border-line/25 pb-7 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold tracking-[0.1em] text-brand uppercase">
            Appointment history
          </p>
          <h2 className="mt-2 text-2xl font-bold text-ink">My bookings</h2>
          <p className="mt-1 text-sm text-body">
            {counts.All} booking{counts.All === 1 ? "" : "s"} across your
            complete care journey
          </p>
        </div>

        <div
          className="flex max-w-full gap-2 overflow-x-auto rounded-2xl bg-surface p-1.5"
          aria-label="Filter bookings by status"
        >
          {FILTERS.map((filter) => {
            const isActive = activeFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                aria-pressed={isActive}
                onClick={() => onFilterChange(filter)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all ${
                  isActive
                    ? "bg-card text-brand shadow-sm ring-1 ring-line/10"
                    : "text-body hover:text-brand"
                }`}
              >
                {filter}
                <span
                  className={`flex min-w-5 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] ${
                    isActive
                      ? "bg-brand/10 text-brand"
                      : "bg-line/20 text-muted"
                  }`}
                >
                  {counts[filter] || 0}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {getUserErrorMessage(
            error,
            "We couldn't load your bookings. Please try again.",
          )}
        </div>
      ) : null}

      {bookings.length > 0 ? (
        <div className="mt-8 grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {bookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              isExpanded={expandedId === booking.id}
              isPendingCancel={pendingCancelId === booking.id}
              cancelError={cancelError}
              cancelPending={cancelPending}
              onToggle={() =>
                onToggle(expandedId === booking.id ? null : booking.id)
              }
              onRequestCancel={() => onRequestCancel(booking.id)}
              onKeep={onKeep}
              onCancel={() => onCancel(booking.id)}
              onReview={() => onReview(booking.id)}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-line/50 bg-surface/50 px-6 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <CalendarIcon />
          </span>
          <h3 className="mt-4 text-xl font-bold text-ink">
            No {activeFilter.toLowerCase()} bookings
          </h3>
          <p className="mt-2 max-w-md text-sm leading-6 text-body">
            When you make an appointment, it will appear here automatically.
          </p>
          <Link
            to="/doctors"
            className="mt-5 flex items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
          >
            Find a doctor
            <ArrowRightIcon />
          </Link>
        </div>
      )}

      <div className="mt-10 flex flex-col items-start justify-between gap-5 rounded-3xl border border-brand/10 bg-brand/5 p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <h3 className="text-lg font-bold text-ink">
            Need another appointment?
          </h3>
          <p className="mt-1 text-sm text-body">
            Browse verified specialists and choose a time that works for you.
          </p>
        </div>
        <Link
          to="/doctors"
          className="group flex shrink-0 items-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-md shadow-brand/15 transition hover:bg-brand-dark"
        >
          Browse doctors
          <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </section>
  );
}
