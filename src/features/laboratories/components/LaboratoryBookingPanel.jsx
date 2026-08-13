import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  InfoIcon,
  ClockIcon,
} from "../../../components/icons";
import { formatDateLong, formatPrice } from "../../../lib/format";
import { formatLaboratorySchedule } from "../lib/bookingHours";

export default function LaboratoryBookingPanel({
  selectedService,
  selectedDate,
  availableDates,
  laboratory,
  notes,
  error,
  booking,
  isAuthenticated,
  isPending,
  onDateChange,
  onNotesChange,
  onRemoveService,
  onConfirm,
}) {
  const canBook = selectedService && selectedDate;

  return (
    <aside id="book-laboratory" aria-labelledby="book-laboratory-heading" className="rounded-3xl border border-line/25 bg-card p-6 shadow-[0_18px_45px_-20px_rgba(47,52,56,0.28)] lg:sticky lg:top-28">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            Daily reservations
          </p>
          <h2 id="book-laboratory-heading" className="mt-1 text-2xl font-bold text-ink">Book a lab visit</h2>
        </div>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-on-brand shadow-lg shadow-brand/20">
          <CalendarIcon />
        </span>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand/5 px-3 py-2.5 text-xs font-semibold text-brand">
        <InfoIcon />
        Select a date and receive your queue number instantly
      </div>

      <div className="mt-3 flex items-center gap-2 rounded-xl border border-line/25 px-3 py-2.5 text-xs text-body">
        <span className="shrink-0 text-brand"><ClockIcon /></span>
        <span><strong className="text-ink">Open:</strong> {formatLaboratorySchedule(laboratory)}</span>
      </div>

      {selectedService ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.08em] text-brand uppercase">
              Selected service
            </p>
            <p className="mt-1 truncate text-sm font-bold text-ink">{selectedService.name}</p>
            <p className="mt-1 text-xs text-body">
              {selectedService.price === null || selectedService.price === undefined
                ? "Price on request"
                : formatPrice(selectedService.price, { whole: true })}
            </p>
          </div>
          <button
            type="button"
            onClick={onRemoveService}
            className="shrink-0 text-xs font-semibold text-muted transition hover:text-brand"
          >
            Remove
          </button>
        </div>
      ) : (
        <p className="mt-5 rounded-2xl border border-dashed border-line/40 bg-surface/50 p-4 text-center text-sm text-body">
          Select a test or package to continue.
        </p>
      )}

      <div className="mt-6">
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold tracking-[0.05em] text-body uppercase">Date</span>
          <select
            value={selectedDate}
            onChange={(event) => onDateChange(event.target.value)}
            className="min-w-0 rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
          >
            {availableDates.map((date) => (
              <option key={date.value} value={date.value}>
                {date.label}
              </option>
            ))}
          </select>
          <span className="text-[11px] text-muted">Only the laboratory&apos;s working days are available.</span>
        </label>
      </div>

      <label className="mt-5 flex flex-col gap-2 border-t border-line/25 pt-5">
        <span className="text-xs font-semibold tracking-[0.05em] text-body uppercase">
          Notes <span className="font-normal text-muted">(optional)</span>
        </span>
        <textarea
          rows={3}
          value={notes}
          onChange={(event) => onNotesChange(event.target.value)}
          placeholder="Add any questions or collection needs…"
          className="w-full resize-none rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-brand"
        />
      </label>

      {error ? (
        <p role="alert" className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
          <InfoIcon className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      ) : null}

      {booking ? (
        <div className="mt-5 rounded-2xl border border-brand/20 bg-brand/10 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-brand">
            <BadgeCheckIcon /> Visit confirmed
          </p>
          <p className="mt-2 text-xs leading-5 text-body">
            {formatDateLong(booking.reservationDate || selectedDate)}
          </p>
          <p className="mt-1 text-xs font-semibold text-brand">{booking.serviceName}</p>
          <p className="mt-2 text-sm font-extrabold text-ink">
            Queue number #{booking.queueNumber}
          </p>
          <Link
            to={`/bookings/laboratories/${booking.id}`}
            className="mt-4 flex items-center justify-between rounded-xl bg-brand px-4 py-3 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
          >
            View reservation details <ArrowRightIcon />
          </Link>
        </div>
      ) : (
        <button
          type="button"
          disabled={!canBook || isPending}
          onClick={onConfirm}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-4 text-sm font-bold text-on-brand shadow-lg shadow-brand/20 transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isPending
            ? "Confirming…"
            : isAuthenticated
              ? "Confirm laboratory visit"
              : "Sign in to book"}
          <ArrowRightIcon />
        </button>
      )}
    </aside>
  );
}
