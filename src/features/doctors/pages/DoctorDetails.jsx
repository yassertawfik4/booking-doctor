import { useMemo, useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  InfoIcon,
  StarFillIcon,
  StarOutlineIcon,
  StethoscopeIcon,
  ShieldCheckIcon,
} from "../../../components/icons";
import {
  getDoctor,
  listDoctorReviews,
  listDoctorSlots,
} from "../api/doctorsApi";
import { bookAppointment } from "../../bookings/api/bookingsApi";
import { useAuth } from "../../auth/hooks/useAuth.js";
import Loader from "../../../components/ui/Loader";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import {
  formatDateLong,
  formatPrice,
  formatRelative,
  formatTime,
  discountLabel,
  getStartOfDayKey,
} from "../../../lib/format";

function groupSlotsByDay(slots) {
  const groups = new Map();
  for (const slot of slots) {
    const key = getStartOfDayKey(slot.startsAt);
    if (!groups.has(key)) {
      const d = new Date(slot.startsAt);
      groups.set(key, {
        key,
        date: d,
        label: d.toLocaleDateString("en-US", { weekday: "short" }),
        day: d.getDate(),
        weekday: d.toLocaleDateString("en-US", { weekday: "long" }),
        month: d.toLocaleDateString("en-US", { month: "long" }),
        shortMonth: d.toLocaleDateString("en-US", { month: "short" }).toUpperCase(),
        slots: [],
      });
    }
    groups.get(key).slots.push(slot);
  }
  return Array.from(groups.values()).sort(
    (a, b) => a.date.getTime() - b.date.getTime(),
  );
}

function DoctorDetails() {
  const { doctorId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const [selectedDayKey, setSelectedDayKey] = useState(null);
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [patientNotes, setPatientNotes] = useState("");
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [serverError, setServerError] = useState("");

  const doctorQuery = useQuery({
    queryKey: ["doctor", doctorId],
    queryFn: () => getDoctor(doctorId),
    enabled: !!doctorId,
  });

  const slotsQuery = useQuery({
    queryKey: ["doctor", doctorId, "slots"],
    queryFn: () => listDoctorSlots(doctorId),
    enabled: !!doctorId,
  });

  const reviewsQuery = useQuery({
    queryKey: ["doctor", doctorId, "reviews"],
    queryFn: () => listDoctorReviews(doctorId, { pageSize: 5 }),
    enabled: !!doctorId,
    staleTime: 60_000,
  });

  const dayGroups = useMemo(
    () => groupSlotsByDay(slotsQuery.data ?? []),
    [slotsQuery.data],
  );

  const activeDay =
    dayGroups.find((g) => g.key === selectedDayKey) ?? dayGroups[0] ?? null;

  const selectedSlot = useMemo(() => {
    if (!activeDay || !selectedSlotId) return null;
    return activeDay.slots.find((s) => s.id === selectedSlotId) ?? null;
  }, [activeDay, selectedSlotId]);

  const selectedService = useMemo(() => {
    if (!doctorQuery.data || !selectedServiceId) return null;
    return (
      doctorQuery.data.services?.find((s) => s.id === selectedServiceId) ??
      null
    );
  }, [doctorQuery.data, selectedServiceId]);

  const bookMutation = useMutation({
    mutationFn: bookAppointment,
    onSuccess: () => {
      setBookingConfirmed(true);
      setServerError("");
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      queryClient.invalidateQueries({
        queryKey: ["doctor", doctorId, "slots"],
      });
    },
    onError: (err) => {
      if (err?.isConflict()) {
        setServerError(
          "This slot was just taken. Please pick another time.",
        );
        queryClient.invalidateQueries({
          queryKey: ["doctor", doctorId, "slots"],
        });
      } else if (err?.isUnauthorized()) {
        navigate("/login", { state: { from: `/doctors/${doctorId}` } });
      } else {
        setServerError(err?.message || "Could not confirm your booking.");
      }
    },
  });

  if (doctorQuery.isLoading || slotsQuery.isLoading) {
    return <Loader />;
  }

  if (doctorQuery.isError) {
    if (doctorQuery.error?.isNotFound()) {
      return <Navigate to="/doctors" replace />;
    }
    return (
      <main className="flex min-h-screen items-center justify-center bg-page px-6">
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {doctorQuery.error?.message || "Failed to load doctor."}
        </div>
      </main>
    );
  }

  const doctor = doctorQuery.data;
  const services = doctor?.services ?? [];
  const reviews = reviewsQuery.data?.reviews ?? [];
  const averageRating = reviewsQuery.data?.averageRating ?? null;
  const reviewCount = reviewsQuery.data?.total ?? 0;

  const chooseSlot = (slot) => {
    setSelectedSlotId(slot.id);
    setBookingConfirmed(false);
    setServerError("");
  };

  const chooseDay = (key) => {
    setSelectedDayKey(key);
    setSelectedSlotId(null);
    setBookingConfirmed(false);
    setServerError("");
  };

  const chooseService = (service) => {
    setSelectedServiceId(service?.id ?? null);
    setBookingConfirmed(false);
  };

  const confirmBooking = () => {
    if (!selectedSlot) return;
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/doctors/${doctorId}` } });
      return;
    }
    setServerError("");
    const notes = [
      selectedService?.name ? `Service: ${selectedService.name}` : null,
      patientNotes.trim() || null,
    ]
      .filter(Boolean)
      .join("\n");
    bookMutation.mutate({ slotId: selectedSlot.id, patientNotes: notes });
  };

  return (
    <main className="min-h-screen bg-page">
      <section className="border-b border-line/20 bg-surface">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:py-12">
          <Link
            to="/doctors"
            className="inline-flex items-center gap-2 text-sm font-semibold text-body transition hover:text-brand"
          >
            <ArrowLeftIcon />
            Back to doctors
          </Link>

          <div className="mt-7 grid gap-8 lg:grid-cols-[22rem_1fr] lg:items-stretch">
            <div className="relative min-h-[24rem] overflow-hidden rounded-[2rem] bg-card shadow-[0_20px_45px_-18px_rgba(0,107,86,0.24)]">
              <ImageOrFallback
                src={doctor.imageUrl}
                name={doctor.name}
                alt={doctor.name}
                className="absolute inset-0 size-full object-cover object-top"
                fallbackClassName="absolute inset-0 size-full"
              />
              <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute top-5 left-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/80 px-3 py-2 text-xs font-bold text-brand shadow-lg backdrop-blur-md dark:bg-black/45 dark:text-brand-accent">
                <BadgeCheckIcon />
                Verified specialist
              </span>
              <div className="absolute right-5 bottom-5 left-5 flex items-center justify-between gap-4 rounded-2xl border border-white/20 bg-black/35 p-4 text-white backdrop-blur-md">
                <div>
                  <p className="text-xs text-white/65">
                    {doctor.category?.name}
                  </p>
                  <p className="mt-1 text-sm font-semibold">
                    Book your next visit
                  </p>
                </div>
                {averageRating !== null ? (
                  <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-2 text-sm font-bold">
                    <StarFillIcon />
                    {Number(averageRating).toFixed(1)}
                  </span>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/15 bg-brand/10 px-4 py-2 text-xs font-bold tracking-[0.08em] text-brand uppercase">
                <StethoscopeIcon />
                {doctor.category?.name || "Specialist"}
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                {doctor.name}
              </h1>

              <div className="mt-7">
                <h2 className="text-lg font-bold text-ink">About Doctor</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-body">
                  {doctor.bio || "This specialist has not added a bio yet."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_25rem] lg:items-start lg:py-14">
        <div className="grid gap-6">
          <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <StethoscopeIcon />
              </span>
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                  Clinic services
                </p>
                <h2 className="mt-1 text-xl font-bold text-ink">
                  Services &amp; Offers
                </h2>
              </div>
            </div>

            {services.length === 0 ? (
              <p className="mt-6 text-sm text-body">
                This doctor has no listed services yet.
              </p>
            ) : (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {services.map((service) => {
                  const isSelected = selectedServiceId === service.id;
                  const hasDiscount =
                    typeof service.discountPercent === "number" &&
                    service.discountPercent > 0;

                  return (
                    <button
                      key={service.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => chooseService(service)}
                      className={
                        "group relative overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 " +
                        (isSelected
                          ? "border-brand bg-brand/5 shadow-md shadow-brand/10 ring-1 ring-brand/15"
                          : "border-line/25 bg-page hover:-translate-y-0.5 hover:border-brand/25 hover:shadow-lg")
                      }
                    >
                      {hasDiscount ? (
                        <span
                          className={
                            "absolute top-4 right-4 rounded-full px-2.5 py-1 text-[9px] font-extrabold tracking-[0.06em] uppercase " +
                            (isSelected
                              ? "bg-brand text-white"
                              : "bg-brand/10 text-brand")
                          }
                        >
                          {discountLabel(service.discountPercent)}
                        </span>
                      ) : null}

                      <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-105">
                        <BadgeCheckIcon />
                      </span>
                      <h3 className="mt-4 pr-20 text-base font-bold text-ink">
                        {service.name}
                      </h3>

                      <div className="mt-5 flex items-end justify-between gap-4 border-t border-line/20 pt-4">
                        <div>
                          {hasDiscount && service.price ? (
                            <p className="text-[10px] text-muted line-through">
                              {formatPrice(service.price)}
                            </p>
                          ) : null}
                          <p className="mt-0.5 text-lg font-extrabold text-brand">
                            {formatPrice(
                              service.finalPrice ?? service.price,
                            )}
                          </p>
                        </div>
                        <span className="flex items-center gap-1.5 text-xs font-bold text-brand">
                          {isSelected ? "Selected" : "Select offer"}
                          <ArrowRightIcon />
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </article>

          <article className="overflow-hidden rounded-3xl border border-line/25 bg-card shadow-sm">
            <div className="flex flex-col gap-5 border-b border-line/20 bg-brand/5 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/15">
                  <StarFillIcon />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                    Patient reviews
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-ink">
                    What patients say
                  </h2>
                </div>
              </div>

              {averageRating !== null ? (
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-extrabold text-ink">
                    {Number(averageRating).toFixed(1)}
                  </span>
                  <div>
                    <div
                      className="flex items-center gap-0.5 text-brand"
                      aria-label={`${Number(averageRating).toFixed(1)} out of 5`}
                    >
                      {Array.from({ length: 5 }, (_, index) =>
                        index < Math.round(Number(averageRating)) ? (
                          <StarFillIcon key={index} className="size-4" />
                        ) : (
                          <StarOutlineIcon
                            key={index}
                            className="size-4 text-line"
                          />
                        ),
                      )}
                    </div>
                    <p className="mt-1 text-[11px] text-muted">
                      {reviewCount} review{reviewCount === 1 ? "" : "s"}
                    </p>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="p-6 sm:p-8">
              {reviewsQuery.isLoading ? (
                <div className="grid gap-4 sm:grid-cols-2">
                  {Array.from({ length: 2 }, (_, index) => (
                    <div
                      key={index}
                      className="h-32 animate-pulse rounded-2xl bg-surface"
                    />
                  ))}
                </div>
              ) : reviewsQuery.isError ? (
                <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                  Reviews are unavailable right now. Please try again later.
                </p>
              ) : reviews.length === 0 ? (
                <div className="py-5 text-center">
                  <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                    <StarOutlineIcon />
                  </span>
                  <h3 className="mt-3 text-base font-bold text-ink">
                    No reviews yet
                  </h3>
                  <p className="mt-1 text-sm text-body">
                    Completed patients can leave the first review.
                  </p>
                </div>
              ) : (
                <ul className="grid gap-4 sm:grid-cols-2">
                  {reviews.map((review) => (
                    <li
                      key={review.id}
                      className="rounded-2xl border border-line/20 bg-page p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-extrabold text-brand">
                            {review.authorName?.[0]?.toUpperCase() || "P"}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-sm font-bold text-ink">
                              {review.authorName || "Patient"}
                            </p>
                            <p className="mt-0.5 text-[11px] text-muted">
                              {formatRelative(review.createdAt)}
                            </p>
                          </div>
                        </div>
                        <div
                          className="flex shrink-0 items-center gap-0.5 text-brand"
                          aria-label={`${review.rating} out of 5`}
                        >
                          {Array.from({ length: 5 }, (_, index) =>
                            index < review.rating ? (
                              <StarFillIcon key={index} className="size-3.5" />
                            ) : (
                              <StarOutlineIcon
                                key={index}
                                className="size-3.5 text-line"
                              />
                            ),
                          )}
                        </div>
                      </div>
                      {review.comment ? (
                        <p className="mt-4 text-sm leading-6 text-body">
                          “{review.comment}”
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </article>

          <div className="flex items-center gap-3 rounded-2xl border border-brand/15 bg-brand/5 p-5 text-sm text-body">
            <span className="shrink-0 text-brand">
              <ShieldCheckIcon />
            </span>
            Your appointment and personal health information are protected by
            secure session cookies.
          </div>
        </div>

        <aside className="rounded-3xl border border-line/25 bg-card p-6 shadow-[0_18px_45px_-20px_rgba(0,107,86,0.28)] lg:sticky lg:top-28">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                Available slots
              </p>
              <h2 className="mt-1 text-2xl font-bold text-ink">Book a visit</h2>
            </div>
            <span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/20">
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
                onClick={() => chooseService(null)}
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
                      onClick={() => chooseDay(day.key)}
                      className={
                        "rounded-2xl border px-2 py-3 text-center transition " +
                        (isSelected
                          ? "border-brand bg-brand text-white shadow-md shadow-brand/15"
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
                        onClick={() => chooseSlot(slot)}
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
              onChange={(e) => setPatientNotes(e.target.value)}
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
                className="mt-4 flex items-center justify-between rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
              >
                View my bookings
                <ArrowRightIcon />
              </Link>
            </div>
          ) : (
            <button
              type="button"
              disabled={!selectedSlot || bookMutation.isPending}
              onClick={confirmBooking}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-4 text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-45"
            >
              {bookMutation.isPending
                ? "Confirming…"
                : isAuthenticated
                  ? "Confirm appointment"
                  : "Sign in to book"}
              <ArrowRightIcon />
            </button>
          )}
        </aside>
      </section>
    </main>
  );
}

export default DoctorDetails;
