import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  ClockIcon,
  InfoIcon,
} from "../../../components/icons";
import { formatPrice } from "../../../lib/format";
import {
  LAB_CLOSING_TIME,
  LAB_OPENING_TIME,
  formatSelectedBooking,
  getLaboratoryDateRange,
} from "../lib/bookingHours";

export default function LaboratoryBookingPanel({
  selectedService,
  selectedDate,
  selectedTime,
  notes,
  error,
  booking,
  isAuthenticated,
  isPending,
  onDateChange,
  onTimeChange,
  onNotesChange,
  onRemoveService,
  onConfirm,
}) {
  const dateRange = getLaboratoryDateRange();
  const canBook = selectedService && selectedDate && selectedTime;

  return (
    <aside className="rounded-3xl border border-line/25 bg-card p-6 shadow-[0_18px_45px_-20px_rgba(0,107,86,0.28)] lg:sticky lg:top-28">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            Open every day
          </p>
          <h2 className="mt-1 text-2xl font-bold text-ink">Book a lab visit</h2>
        </div>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/20">
          <CalendarIcon />
        </span>
      </div>

      <div className="mt-4 flex items-center gap-2 rounded-xl bg-brand/5 px-3 py-2.5 text-xs font-semibold text-brand">
        <ClockIcon />
        Choose any time from 1:00 PM to 8:00 PM
      </div>

      {selectedService ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.08em] text-brand uppercase">
              Selected service
            </p>
            <p className="mt-1 truncate text-sm font-bold text-ink">{selectedService.name}</p>
            <p className="mt-1 text-xs text-body">{formatPrice(selectedService.price, { whole: true })}</p>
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

      <div className="mt-6 grid grid-cols-2 gap-3">
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold tracking-[0.05em] text-body uppercase">Date</span>
          <input
            type="date"
            min={dateRange.min}
            max={dateRange.max}
            value={selectedDate}
            onChange={(event) => onDateChange(event.target.value)}
            className="min-w-0 rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
          />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-xs font-semibold tracking-[0.05em] text-body uppercase">Time</span>
          <input
            type="time"
            min={LAB_OPENING_TIME}
            max={LAB_CLOSING_TIME}
            step="900"
            value={selectedTime}
            onChange={(event) => onTimeChange(event.target.value)}
            className="min-w-0 rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
          />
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
            {formatSelectedBooking(booking.date, booking.time)}
          </p>
          <p className="mt-1 text-xs font-semibold text-brand">{booking.serviceName}</p>
          <Link
            to="/laboratories"
            className="mt-4 flex items-center justify-between rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
          >
            Browse more laboratories <ArrowRightIcon />
          </Link>
        </div>
      ) : (
        <button
          type="button"
          disabled={!canBook || isPending}
          onClick={onConfirm}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-4 text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-45"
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
