import { Link } from "react-router-dom";
import {
  BadgeCheckIcon,
  CalendarIcon,
  ClockIcon,
  InfoIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import {
  formatDateLong,
  formatRelative,
  formatTime,
  isCancelledStatus,
  isCompletedStatus,
  isUpcomingStatus,
} from "../../../lib/format";

function Detail({ icon, label, value }) {
  return (
    <div className="flex items-center gap-3 border-b border-line/20 py-3.5 last:border-0">
      <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:text-brand-accent">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
          {label}
        </p>
        <p className="mt-1 truncate text-sm font-bold text-ink">{value}</p>
      </div>
    </div>
  );
}

export default function AppointmentOverview({
  appointment,
  confirmingCancel,
  cancelPending,
  cancelError,
  onRequestCancel,
  onKeep,
  onCancel,
  onReview,
}) {
  const isUpcoming = isUpcomingStatus(appointment.status);
  const isCompleted = isCompletedStatus(appointment.status);
  const isCancelled = isCancelledStatus(appointment.status);

  return (
    <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
      <section className="rounded-2xl border border-line/30 bg-card p-5 shadow-[0_10px_28px_-22px_rgba(47,52,56,0.4)]">
        <p className="text-xs font-bold tracking-[0.12em] text-brand uppercase">
          Visit overview
        </p>
        <div className="mt-3">
          <Detail
            icon={<CalendarIcon />}
            label="Date"
            value={formatDateLong(appointment.scheduledAt)}
          />
          <Detail
            icon={<ClockIcon />}
            label="Time"
            value={formatTime(appointment.scheduledAt)}
          />
          <Detail
            icon={<StethoscopeIcon />}
            label="Visit type"
            value="Clinic visit"
          />
        </div>

        <div className="mt-3 rounded-xl bg-surface/70 px-3.5 py-3">
          <p className="text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
            Booking reference
          </p>
          <p className="mt-1 break-all text-xs font-semibold text-ink">
            #{appointment.id}
          </p>
        </div>

        {isUpcoming ? (
          <div className="mt-5">
            {!confirmingCancel ? (
              <button
                type="button"
                onClick={onRequestCancel}
                className="w-full rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50 dark:border-red-400/20 dark:text-red-300 dark:hover:bg-red-400/10"
              >
                Cancel appointment
              </button>
            ) : (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-400/20 dark:bg-red-400/10">
                <p className="text-xs font-bold text-red-700 dark:text-red-200">
                  Cancel this appointment?
                </p>
                <p className="mt-1 text-[11px] leading-5 text-red-600 dark:text-red-300">
                  This can&apos;t be undone. Cancellation is unavailable within 24 hours of the visit.
                </p>
                {cancelError ? (
                  <p className="mt-2 text-xs text-red-700 dark:text-red-200" role="alert">
                    {cancelError}
                  </p>
                ) : null}
                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={onKeep}
                    className="rounded-lg px-3 py-2 text-xs font-semibold text-body hover:bg-card"
                  >
                    Keep booking
                  </button>
                  <button
                    type="button"
                    disabled={cancelPending}
                    onClick={onCancel}
                    className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                  >
                    {cancelPending ? "Cancelling…" : "Yes, cancel"}
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : null}

        {isCompleted && !appointment.hasReview ? (
          <button
            type="button"
            onClick={onReview}
            className="mt-5 w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
          >
            Leave a review
          </button>
        ) : null}

        {isCompleted && appointment.hasReview ? (
          <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-emerald-500/15 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            <BadgeCheckIcon />
            Review submitted
          </div>
        ) : null}

        {!isUpcoming ? (
          <Link
            to={`/doctors/${appointment.doctor?.id}`}
            className="mt-3 flex w-full items-center justify-center rounded-xl border border-line/40 px-4 py-2.5 text-sm font-bold text-brand transition hover:border-brand/30 hover:bg-brand/5 dark:text-brand-accent"
          >
            Book with this doctor again
          </Link>
        ) : null}
      </section>

      {appointment.patientNotes ? (
        <section className="rounded-2xl border border-line/30 bg-card p-5">
          <div className="flex items-center gap-2 text-brand dark:text-brand-accent">
            <InfoIcon />
            <h2 className="text-sm font-bold text-ink">Your booking note</h2>
          </div>
          <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-body">
            {appointment.patientNotes}
          </p>
        </section>
      ) : null}

      {isCancelled && appointment.cancelledAt ? (
        <p className="px-2 text-xs leading-5 text-muted">
          Cancelled {formatRelative(appointment.cancelledAt)}
          {appointment.cancelledBy
            ? ` by ${appointment.cancelledBy.toLowerCase()}`
            : ""}
          .
        </p>
      ) : null}
    </aside>
  );
}
