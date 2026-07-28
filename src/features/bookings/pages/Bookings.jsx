import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  ClockIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import {
  cancelAppointment,
  listMyAppointments,
  reviewAppointment,
} from "../api/bookingsApi";
import { useAuth } from "../../auth/hooks/useAuth.js";
import Loader from "../../../components/ui/Loader";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { listDoctors } from "../../doctors/api/doctorsApi";
import {
  formatBookingDate,
  formatRelative,
  formatTime,
  isCancelledStatus,
  isCompletedStatus,
  isUpcomingStatus,
  mapAppointmentStatus,
} from "../../../lib/format";

const FILTERS = ["All", "Upcoming", "Completed", "Cancelled"];

const STATUS_STYLES = {
  Upcoming:
    "bg-brand/10 text-brand dark:bg-brand-accent/10 dark:text-brand-accent",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-50 text-red-600",
};

function ReviewModal({ appointment, onClose, onSubmit, isPending, error }) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-dialog-title"
    >
      <div className="w-full max-w-md rounded-[1.75rem] border border-line/25 bg-card p-6 shadow-2xl sm:p-7">
        <span className="inline-flex rounded-full bg-brand/10 px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-brand uppercase">
          Completed visit
        </span>
        <h3 id="review-dialog-title" className="mt-4 text-xl font-bold text-ink">
          Leave a review
        </h3>
        <p className="mt-1 text-sm text-body">
          How was your visit with {appointment?.doctor?.name}?
        </p>

        <div
          className="mt-5 flex items-center justify-center gap-1"
          aria-label="Choose a rating"
        >
          {Array.from({ length: 5 }, (_, i) => {
            const value = i + 1;
            const active = value <= rating;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                className="rounded-lg p-1.5 transition hover:-translate-y-0.5 hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                aria-label={`${value} star${value === 1 ? "" : "s"}`}
                aria-pressed={rating === value}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill={active ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className={active ? "text-brand" : "text-line"}
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-center text-xs font-semibold text-body">
          {rating > 0
            ? `${rating} out of 5 selected`
            : "Select a star rating"}
        </p>

        <label
          htmlFor="review-comment"
          className="mt-5 block text-xs font-bold text-ink"
        >
          Tell us about your experience{" "}
          <span className="font-medium text-muted">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          rows={4}
          maxLength={2000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What went well during your visit?"
          className="mt-2 w-full resize-none rounded-xl border border-line bg-card px-3 py-3 text-sm text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10"
        />
        <p className="mt-1 text-right text-[10px] text-muted">
          {comment.length}/2000
        </p>

        {error ? (
          <p className="mt-3 text-xs text-red-600" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-body transition hover:bg-surface"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isPending || rating === 0}
            onClick={() => onSubmit({ rating, comment: comment.trim() })}
            className="rounded-lg bg-brand px-4 py-2 text-xs font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Submitting…" : "Submit review"}
          </button>
        </div>
      </div>
    </div>
  );
}

function Bookings() {
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [activeFilter, setActiveFilter] = useState("All");
  const [expandedId, setExpandedId] = useState(null);
  const [pendingCancelId, setPendingCancelId] = useState(null);
  const [reviewingId, setReviewingId] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const [reviewError, setReviewError] = useState("");

  const appointmentsQuery = useQuery({
    queryKey: ["my-appointments"],
    queryFn: () => listMyAppointments({ pageSize: 50 }),
    enabled: isAuthenticated,
  });

  const doctorsQuery = useQuery({
    queryKey: ["doctors", "booking-images"],
    queryFn: () => listDoctors({ pageSize: 100 }),
    enabled: isAuthenticated,
    staleTime: 60_000,
  });

  const cancelMutation = useMutation({
    mutationFn: cancelAppointment,
    onSuccess: () => {
      setCancelError("");
      setPendingCancelId(null);
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
    },
    onError: (err) => {
      setCancelError(err?.message || "Failed to cancel the appointment.");
    },
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, payload }) => reviewAppointment(id, payload),
    onSuccess: (review, variables) => {
      queryClient.setQueryData(["my-appointments"], (current) => {
        if (!current?.appointments) return current;
        return {
          ...current,
          appointments: current.appointments.map((appointment) =>
            appointment.id === variables.id
              ? { ...appointment, hasReview: true }
              : appointment,
          ),
        };
      });
      setReviewingId(null);
      setReviewError("");
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      if (review?.doctor?.id) {
        queryClient.invalidateQueries({
          queryKey: ["doctor", review.doctor.id, "reviews"],
        });
      }
    },
    onError: (err) => {
      setReviewError(err?.message || "Failed to submit the review.");
    },
  });

  const doctorsById = useMemo(
    () =>
      new Map(
        (doctorsQuery.data?.doctors ?? []).map((doctor) => [
          doctor.id,
          doctor,
        ]),
      ),
    [doctorsQuery.data],
  );

  const enriched = useMemo(
    () => {
      const appointments = appointmentsQuery.data?.appointments ?? [];

      return appointments.map((a) => {
        const status = mapAppointmentStatus(a.status);
        const bookingDate = formatBookingDate(a.scheduledAt);
        const doctorFromDirectory = doctorsById.get(a.doctor?.id);
        return {
          ...a,
          doctor: a.doctor
            ? {
                ...doctorFromDirectory,
                ...a.doctor,
                imageUrl:
                  a.doctor.imageUrl || doctorFromDirectory?.imageUrl || "",
              }
            : a.doctor,
          displayStatus: status,
          rawStatus: a.status,
          ...bookingDate,
        };
      });
    },
    [appointmentsQuery.data?.appointments, doctorsById],
  );

  const visible =
    activeFilter === "All"
      ? enriched
      : enriched.filter((b) => b.displayStatus === activeFilter);

  const counts = enriched.reduce(
    (acc, b) => {
      acc.All += 1;
      acc[b.displayStatus] = (acc[b.displayStatus] || 0) + 1;
      return acc;
    },
    { All: 0, Upcoming: 0, Completed: 0, Cancelled: 0 },
  );

  const nextBooking = enriched.find((b) =>
    isUpcomingStatus(b.rawStatus),
  );

  if (authLoading || (isAuthenticated && appointmentsQuery.isLoading)) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-page px-6">
        <div className="w-full max-w-md rounded-2xl border border-line/30 bg-card p-8 text-center shadow-sm">
          <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <CalendarIcon className="size-6" />
          </span>
          <h2 className="text-2xl font-bold text-ink">Sign in to view bookings</h2>
          <p className="mt-2 text-sm text-body">
            Your appointments live in your account. Sign in to see them and
            manage upcoming visits.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/login"
              state={{ from: "/bookings" }}
              className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-gray-50"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const handleCancel = (id) => {
    setCancelError("");
    cancelMutation.mutate(id);
  };

  const submittingReviewId = reviewMutation.isPending
    ? reviewMutation.variables?.id
    : null;

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-page">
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
                    onClick={() => setExpandedId(nextBooking.id)}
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
                  <p className="mt-0.5 text-[10px] text-body">You are all set</p>
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </section>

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
                  onClick={() => setActiveFilter(filter)}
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

        {appointmentsQuery.isError ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {appointmentsQuery.error?.message || "Failed to load bookings."}
          </div>
        ) : null}

        {visible.length > 0 ? (
          <div className="mt-8 grid items-start gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((booking) => {
              const isExpanded = expandedId === booking.id;
              const isUpcoming = isUpcomingStatus(booking.rawStatus);
              const isCompleted = isCompletedStatus(booking.rawStatus);
              const isCancelled = isCancelledStatus(booking.rawStatus);

              return (
                <article
                  key={booking.id}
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
                        <span className="truncate">
                          Clinic visit
                        </span>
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
                        onClick={() =>
                          setExpandedId(isExpanded ? null : booking.id)
                        }
                        aria-expanded={isExpanded}
                        className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-brand transition hover:bg-booking-raised dark:text-brand-accent"
                      >
                        {isExpanded ? "Hide details" : "View details"}
                        <ArrowRightIcon
                          className={
                            "transition-transform " +
                            (isExpanded ? "rotate-90" : "")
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
                        {isUpcoming && pendingCancelId !== booking.id ? (
                          <button
                            type="button"
                            onClick={() => {
                              setCancelError("");
                              setPendingCancelId(booking.id);
                            }}
                            className="text-xs font-semibold text-red-600 transition hover:text-red-700 hover:underline dark:text-red-300 dark:hover:text-red-200"
                          >
                            Cancel booking
                          </button>
                        ) : null}

                        {isCompleted && !booking.hasReview ? (
                          <button
                            type="button"
                            onClick={() => {
                              setReviewError("");
                              setReviewingId(booking.id);
                            }}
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

                      {pendingCancelId === booking.id ? (
                        <div
                          className="mt-4 rounded-xl border border-red-400/20 bg-red-400/10 p-3"
                          role="alert"
                        >
                          <p className="text-xs font-semibold text-red-700 dark:text-red-200">
                            Are you sure you want to cancel this appointment?
                          </p>
                          {cancelError ? (
                            <p className="mt-2 text-xs text-red-700">
                              {cancelError}
                            </p>
                          ) : null}
                          <div className="mt-3 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setPendingCancelId(null)}
                              className="rounded-lg px-3 py-2 text-xs font-semibold text-booking-muted transition hover:bg-booking"
                            >
                              Keep
                            </button>
                            <button
                              type="button"
                              disabled={cancelMutation.isPending}
                              onClick={() => handleCancel(booking.id)}
                              className="rounded-lg bg-red-500 px-3 py-2 text-xs font-bold text-white transition hover:bg-red-600 disabled:opacity-60"
                            >
                              {cancelMutation.isPending
                                ? "Cancelling…"
                                : "Yes, cancel"}
                            </button>
                          </div>
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              );
            })}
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
            <h3 className="text-lg font-bold text-ink">Need another appointment?</h3>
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

      {reviewingId
        ? (() => {
            const appt = enriched.find((a) => a.id === reviewingId);
            if (!appt) return null;
            return (
              <ReviewModal
                appointment={appt}
                onClose={() => {
                  setReviewingId(null);
                  setReviewError("");
                }}
                onSubmit={(payload) => {
                  setReviewError("");
                  reviewMutation.mutate({
                    id: appt.id,
                    payload: {
                      rating: payload.rating,
                      comment: payload.comment || undefined,
                    },
                  });
                }}
                isPending={submittingReviewId === appt.id}
                error={reviewError}
              />
            );
          })()
        : null}
    </main>
  );
}

export default Bookings;
