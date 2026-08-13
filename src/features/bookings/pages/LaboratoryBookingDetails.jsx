import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  CalendarIcon,
  ClockIcon,
  FlaskIcon,
  InfoIcon,
  MapPinIcon,
  PhoneIcon,
} from "../../../components/icons";
import Loader from "../../../components/ui/Loader";
import { formatDateLong, formatPrice } from "../../../lib/format";
import { getUserErrorMessage } from "../../../lib/notifications";
import {
  cancelMyLaboratoryBooking,
  getLaboratoryBookingMedicalRecord,
  getMyLaboratoryBooking,
  reviewLaboratoryBooking,
} from "../api/bookingsApi";
import { formatLaboratorySchedule } from "../../laboratories/lib/bookingHours";
import LaboratoryMark from "../../laboratories/components/LaboratoryMark";
import MedicalRecordPanel from "../components/MedicalRecordPanel";
import ReviewModal from "../components/ReviewModal";

const STATUS_STYLES = {
  CONFIRMED: "border-brand/15 bg-brand/10 text-brand dark:text-brand-accent",
  COMPLETED:
    "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300",
  CANCELLED:
    "border-red-200 bg-red-50 text-red-600 dark:border-red-400/20 dark:bg-red-400/10 dark:text-red-300",
};

function DetailRow({ icon, label, children }) {
  return (
    <div className="flex gap-3 border-b border-line/20 py-4 last:border-0">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand dark:text-brand-accent">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
          {label}
        </p>
        <div className="mt-1 text-sm font-bold text-ink">{children}</div>
      </div>
    </div>
  );
}

export default function LaboratoryBookingDetails() {
  const { laboratoryBookingId } = useParams();
  const queryClient = useQueryClient();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const bookingQuery = useQuery({
    queryKey: ["my-laboratory-booking", laboratoryBookingId],
    queryFn: () => getMyLaboratoryBooking(laboratoryBookingId),
    enabled: Boolean(laboratoryBookingId),
    retry: (count, error) => (error?.isNotFound() ? false : count < 1),
  });

  const recordQuery = useQuery({
    queryKey: ["my-laboratory-medical-record", laboratoryBookingId],
    queryFn: () => getLaboratoryBookingMedicalRecord(laboratoryBookingId),
    enabled: Boolean(laboratoryBookingId),
    retry: (count, error) => (error?.isNotFound() ? false : count < 1),
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelMyLaboratoryBooking(laboratoryBookingId),
    meta: {
      successMessage: "Laboratory reservation cancelled.",
      errorMessage: "We couldn't cancel this reservation.",
    },
    onSuccess: (booking) => {
      setConfirmingCancel(false);
      setCancelError("");
      queryClient.setQueryData(
        ["my-laboratory-booking", laboratoryBookingId],
        booking,
      );
      queryClient.invalidateQueries({ queryKey: ["my-laboratory-bookings"] });
    },
    onError: (error) =>
      setCancelError(
        getUserErrorMessage(error, "We couldn't cancel this reservation."),
      ),
  });

  const reviewMutation = useMutation({
    mutationFn: (payload) => reviewLaboratoryBooking(laboratoryBookingId, payload),
    meta: {
      successMessage: "Thank you. Your review was submitted.",
      errorMessage: "We couldn't submit your review. Please try again.",
    },
    onSuccess: () => {
      setReviewing(false);
      setReviewError("");
      queryClient.setQueryData(
        ["my-laboratory-booking", laboratoryBookingId],
        (booking) => (booking ? { ...booking, hasReview: true } : booking),
      );
      queryClient.invalidateQueries({ queryKey: ["my-laboratory-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["laboratory"] });
    },
    onError: (error) => {
      setReviewError(
        getUserErrorMessage(error, "We couldn't submit your review. Please try again."),
      );
    },
  });

  if (bookingQuery.isLoading) return <Loader />;

  if (bookingQuery.isError) {
    return (
      <main id="main-content" className="flex min-h-[65vh] items-center justify-center bg-page px-6 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-line/30 bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <FlaskIcon className="size-6" />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-ink">
            Laboratory reservation not found
          </h1>
          <p className="mt-2 text-sm leading-6 text-body">
            This reservation may not exist, or it does not belong to your account.
          </p>
          <Link
            to="/bookings"
            className="mt-6 inline-flex rounded-xl bg-brand px-5 py-3 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
          >
            Back to my bookings
          </Link>
        </div>
      </main>
    );
  }

  const booking = bookingQuery.data;
  const laboratory = booking.laboratory;
  const service = booking.service;

  return (
    <main id="main-content" className="min-h-[calc(100vh-5rem)] bg-page">
      <section className="border-b border-line/20 bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:py-10">
          <Link
            to="/bookings"
            className="inline-flex items-center gap-2 text-sm font-semibold text-body transition hover:text-brand"
          >
            <ArrowLeftIcon /> Back to my bookings
          </Link>

          <div className="mt-6 overflow-hidden rounded-[2rem] border border-line/25 bg-card shadow-[0_16px_40px_-24px_rgba(47,52,56,0.35)]">
            <div className="h-2 bg-gradient-to-r from-brand via-brand-accent to-brand-mint" />
            <div className="grid gap-7 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-center">
              <div className="flex min-w-0 items-center gap-5">
                <LaboratoryMark
                  laboratory={laboratory || {}}
                  compact
                  className="size-20 shrink-0 rounded-3xl shadow-xl shadow-brand/20"
                />
                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-extrabold tracking-[0.1em] uppercase ${STATUS_STYLES[booking.status] || STATUS_STYLES.CONFIRMED}`}
                  >
                    <span className="size-1.5 rounded-full bg-current" />
                    {booking.status}
                  </span>
                  <p className="mt-3 text-[11px] font-bold tracking-[0.12em] text-brand uppercase">
                    Laboratory reservation
                  </p>
                  <h1 className="mt-1 truncate text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                    {laboratory?.name}
                  </h1>
                  <p className="mt-1.5 text-sm font-semibold text-body">
                    {service?.name}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-brand px-4 py-5 text-on-brand">
                  <p className="text-[10px] font-bold tracking-[0.1em] text-white/65 uppercase">
                    Queue number
                  </p>
                  <p className="mt-2 text-3xl font-extrabold">#{booking.queueNumber}</p>
                </div>
                <div className="rounded-2xl border border-line/25 bg-surface p-4">
                  <p className="text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
                    Visit date
                  </p>
                  <p className="mt-2 text-sm font-bold leading-5 text-ink">
                    {formatDateLong(booking.reservationDate)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-9 lg:grid-cols-[minmax(0,1fr)_22rem] lg:py-12">
        <div className="space-y-6">
          <section className="rounded-3xl border border-line/30 bg-card p-6 shadow-sm">
            <p className="text-xs font-bold tracking-[0.12em] text-brand uppercase">
              Test details
            </p>
            <h2 className="mt-2 text-2xl font-bold text-ink">{service?.name}</h2>
            <p className="mt-3 text-sm leading-7 text-body">{service?.description}</p>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-surface p-4">
                <p className="text-[10px] font-bold text-muted uppercase">Price</p>
                <p className="mt-2 text-base font-extrabold text-ink">
                  {service?.price === null || service?.price === undefined
                    ? "Price on request"
                    : formatPrice(service.price, { whole: true })}
                </p>
              </div>
              <div className="rounded-2xl bg-surface p-4">
                <p className="text-[10px] font-bold text-muted uppercase">Results</p>
                <p className="mt-2 text-sm font-bold text-ink">{service?.turnaround}</p>
              </div>
              <div className="rounded-2xl bg-surface p-4">
                <p className="text-[10px] font-bold text-muted uppercase">Preparation</p>
                <p className="mt-2 text-sm font-bold text-ink">{service?.preparation}</p>
              </div>
            </div>
          </section>

          {booking.notes ? (
            <section className="rounded-3xl border border-line/30 bg-card p-6">
              <div className="flex items-center gap-2 text-brand">
                <InfoIcon />
                <h2 className="text-sm font-bold text-ink">Your reservation note</h2>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-body">
                {booking.notes}
              </p>
            </section>
          ) : null}

          <MedicalRecordPanel appointment={booking} recordQuery={recordQuery} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-28 lg:self-start">
          <section className="rounded-3xl border border-line/30 bg-card p-5 shadow-sm">
            <p className="text-xs font-bold tracking-[0.12em] text-brand uppercase">
              Visit overview
            </p>
            <div className="mt-3">
              <DetailRow icon={<CalendarIcon />} label="Date">
                {formatDateLong(booking.reservationDate)}
              </DetailRow>
              <DetailRow icon={<ClockIcon />} label="Working hours">
                {formatLaboratorySchedule(laboratory)}
              </DetailRow>
              <DetailRow icon={<MapPinIcon />} label="Address">
                {[laboratory?.address, laboratory?.area, laboratory?.city]
                  .filter(Boolean)
                  .join(", ")}
              </DetailRow>
              <DetailRow icon={<PhoneIcon />} label="Laboratory phone">
                <a className="hover:text-brand" href={`tel:${laboratory?.phone}`}>
                  {laboratory?.phone}
                </a>
              </DetailRow>
            </div>
            <div className="mt-3 rounded-xl bg-surface px-3.5 py-3">
              <p className="text-[10px] font-bold tracking-[0.1em] text-muted uppercase">
                Booking reference
              </p>
              <p className="mt-1 break-all text-xs font-semibold text-ink">
                #{booking.id}
              </p>
            </div>

            {booking.status === "CONFIRMED" ? (
              !confirmingCancel ? (
                <button
                  type="button"
                  onClick={() => setConfirmingCancel(true)}
                  className="mt-5 w-full rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 transition hover:bg-red-50"
                >
                  Cancel reservation
                </button>
              ) : (
                <div className="mt-5 rounded-xl border border-red-200 bg-red-50 p-4">
                  <p className="text-xs font-bold text-red-700">Cancel this reservation?</p>
                  <p className="mt-1 text-[11px] leading-5 text-red-600">
                    This action cannot be undone.
                  </p>
                  {cancelError ? (
                    <p className="mt-2 text-xs text-red-700" role="alert">
                      {cancelError}
                    </p>
                  ) : null}
                  <div className="mt-3 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmingCancel(false)}
                      className="rounded-lg px-3 py-2 text-xs font-semibold text-body"
                    >
                      Keep visit
                    </button>
                    <button
                      type="button"
                      disabled={cancelMutation.isPending}
                      onClick={() => cancelMutation.mutate()}
                      className="rounded-lg bg-red-600 px-3 py-2 text-xs font-bold text-white disabled:opacity-60"
                    >
                      {cancelMutation.isPending ? "Cancelling…" : "Yes, cancel"}
                    </button>
                  </div>
                </div>
              )
            ) : (
              <div className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-brand/10 px-4 py-3 text-xs font-bold text-brand">
                <BadgeCheckIcon /> {booking.status === "COMPLETED" ? "Visit completed" : "Reservation cancelled"}
              </div>
            )}

            {booking.status === "COMPLETED" && !booking.hasReview ? (
              <button
                type="button"
                onClick={() => {
                  setReviewError("");
                  setReviewing(true);
                }}
                className="mt-5 w-full rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
              >
                Leave a review
              </button>
            ) : null}

            {booking.status === "COMPLETED" && booking.hasReview ? (
              <div className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-emerald-500/15 bg-emerald-500/10 px-4 py-2.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                <BadgeCheckIcon /> Review submitted
              </div>
            ) : null}

            <Link
              to={`/laboratories/${laboratory?.id}`}
              className="mt-3 flex w-full items-center justify-center rounded-xl border border-line/40 px-4 py-2.5 text-sm font-bold text-brand transition hover:bg-brand/5"
            >
              View laboratory
            </Link>
          </section>
        </aside>
      </div>

      {reviewing ? (
        <ReviewModal
          providerName={laboratory?.name}
          onClose={() => {
            setReviewing(false);
            setReviewError("");
          }}
          onSubmit={(payload) => reviewMutation.mutate(payload)}
          isPending={reviewMutation.isPending}
          error={reviewError}
        />
      ) : null}
    </main>
  );
}
