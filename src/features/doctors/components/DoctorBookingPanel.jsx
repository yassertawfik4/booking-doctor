import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  InfoIcon,
} from "../../../components/icons";
import {
  formatDateLong,
  formatTime,
} from "../../../lib/format";

export default function DoctorBookingPanel({
  dayGroups,
  activeDay,
  selectedSlot,
  selectedSlotId,
  selectedService,
  patientNotes,
  serverError,
  bookingConfirmed,
  isAuthenticated,
  isPending,
  onChooseDay,
  onChooseSlot,
  onRemoveService,
  onNotesChange,
  onConfirm,
}) {
  return (
    <aside id="book-doctor" aria-labelledby="book-doctor-heading" className="rounded-3xl border border-line/25 bg-card p-6 shadow-[0_18px_45px_-20px_rgba(47,52,56,0.28)] lg:sticky lg:top-28">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            Available slots
          </p>
          <h2 id="book-doctor-heading" className="mt-1 text-2xl font-bold text-ink">Book a visit</h2>
        </div>
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-on-brand shadow-lg shadow-brand/20">
          <CalendarIcon />
        </span>
      </div>

      <p className="mt-3 text-sm leading-6 text-body">
        Choose a convenient day and time for your consultation.
      </p>

      {selectedService ? (
        <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-brand/20 bg-brand/5 p-4">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.08em] text-brand uppercase">
              Selected service
            </p>
            <p className="mt-1 truncate text-sm font-bold text-ink">
              {selectedService.name}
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
      ) : null}

      {dayGroups.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-line/25 bg-surface p-4 text-center text-sm text-body">
          No available slots. Please check back later.
        </div>
      ) : (
        <>
          <div className="mt-6 grid grid-cols-4 gap-2">
            {dayGroups.slice(0, 8).map((day) => {
              const isSelected = activeDay?.key === day.key;
              return (
                <button
                  key={day.key}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onChooseDay(day.key)}
                  className={
                    "rounded-2xl border px-2 py-3 text-center transition " +
                    (isSelected
                      ? "border-brand bg-brand text-on-brand shadow-md shadow-brand/15"
                      : "border-line/30 bg-surface text-body hover:border-brand/30 hover:text-brand")
                  }
                >
                  <span className="block text-[10px] font-semibold">
                    {day.label}
                  </span>
                  <span className="mt-1 block text-lg font-extrabold">
                    {day.day}
                  </span>
                </button>
              );
            })}
          </div>

          {activeDay ? (
            <div className="mt-6 grid grid-cols-3 gap-2">
              {activeDay.slots.map((slot) => {
                const isAvailable = slot.status === "AVAILABLE";
                const isSelected = selectedSlotId === slot.id;
                return (
                  <button
                    key={slot.id}
                    type="button"
                    disabled={!isAvailable}
                    aria-pressed={isSelected}
                    onClick={() => onChooseSlot(slot)}
                    className={
                      "rounded-xl border px-2 py-3 text-xs font-semibold transition " +
                      (isSelected
                        ? "border-brand bg-brand/10 text-brand ring-1 ring-brand/20"
                        : "border-line/30 text-body hover:border-brand/30 hover:text-brand") +
                      (!isAvailable
                        ? " cursor-not-allowed bg-surface text-muted opacity-45"
                        : "")
                    }
                  >
                    {formatTime(slot.startsAt)}
                  </button>
                );
              })}
            </div>
          ) : null}
        </>
      )}

      <div className="mt-6 flex flex-col gap-2 border-t border-line/25 pt-5">
        <label className="text-xs font-semibold tracking-[0.05em] text-body uppercase">
          Notes for the doctor{" "}
          <span className="font-normal text-muted">(optional)</span>
        </label>
        <textarea
          rows={3}
          value={patientNotes}
          onChange={(event) => onNotesChange(event.target.value)}
          placeholder="Share symptoms, allergies, or questions…"
          className="w-full resize-none rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-brand"
        />
      </div>

      {serverError ? (
        <p
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700"
        >
          <InfoIcon className="mt-0.5 shrink-0" />
          <span>{serverError}</span>
        </p>
      ) : null}

      {bookingConfirmed ? (
        <div className="mt-5 rounded-2xl border border-brand/20 bg-brand/10 p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-brand">
            <BadgeCheckIcon />
            Appointment confirmed
          </p>
          <p className="mt-2 text-xs leading-5 text-body">
            {activeDay ? formatDateLong(activeDay.date) : ""} at{" "}
            {selectedSlot ? formatTime(selectedSlot.startsAt) : ""}
          </p>
          {selectedService ? (
            <p className="mt-1 text-xs font-semibold text-brand">
              {selectedService.name}
            </p>
          ) : null}
          <Link
            to="/bookings"
            className="mt-4 flex items-center justify-between rounded-xl bg-brand px-4 py-3 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
          >
            View my bookings
            <ArrowRightIcon />
          </Link>
        </div>
      ) : (
        <button
          type="button"
          disabled={!selectedSlot || isPending}
          onClick={onConfirm}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-4 text-sm font-bold text-on-brand shadow-lg shadow-brand/20 transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-45"
        >
          {isPending
            ? "Confirming…"
            : isAuthenticated
              ? "Confirm appointment"
              : "Sign in to book"}
          <ArrowRightIcon />
        </button>
      )}
    </aside>
  );
}
