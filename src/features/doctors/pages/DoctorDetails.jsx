import { useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  ShieldCheckIcon,
  StarFillIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import { BOOKING_STORAGE_KEY } from "../../bookings/data/storage";
import { getDoctorById, getServicesForSpecialty } from "../data/doctors";

const appointmentDays = [
  { label: "Today", day: "19", weekday: "Sunday", month: "July", shortMonth: "JUL" },
  { label: "Mon", day: "20", weekday: "Monday", month: "July", shortMonth: "JUL" },
  { label: "Tue", day: "21", weekday: "Tuesday", month: "July", shortMonth: "JUL" },
  { label: "Wed", day: "22", weekday: "Wednesday", month: "July", shortMonth: "JUL" },
];

function DoctorDetails() {
  const { doctorId } = useParams();
  const doctor = getDoctorById(doctorId);
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [selectedService, setSelectedService] = useState(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  if (!doctor) {
    return <Navigate to="/doctors" replace />;
  }

  const selectedDay = appointmentDays[selectedDayIndex];
  const services = getServicesForSpecialty(doctor.specialty);

  const chooseDay = (index) => {
    setSelectedDayIndex(index);
    setSelectedSlot(null);
    setBookingConfirmed(false);
  };

  const chooseSlot = (slot) => {
    setSelectedSlot(slot);
    setBookingConfirmed(false);
  };

  const chooseService = (service) => {
    setSelectedService(service);
    setBookingConfirmed(false);
  };

  const confirmBooking = () => {
    if (!selectedSlot) {
      return;
    }

    const newBooking = {
      id:
        (
          "HS-" +
          doctor.id +
          "-" +
          selectedDay.shortMonth +
          selectedDay.day +
          "-" +
          selectedSlot
        )
          .replaceAll(":", "")
          .replaceAll(" ", "")
          .toUpperCase(),
      doctor: doctor.name,
      specialty: doctor.specialty,
      image: doctor.image,
      date:
        selectedDay.weekday +
        ", " +
        selectedDay.month +
        " " +
        selectedDay.day,
      shortDate: selectedDay.day,
      month: selectedDay.shortMonth,
      time: selectedSlot,
      location: doctor.address,
      type: "In-clinic visit",
      status: "Upcoming",
      fee: selectedService ? selectedService.offerPrice : doctor.fee,
      note: selectedService
        ? selectedService.name +
          " offer selected. Please arrive 15 minutes early."
        : "Your appointment is confirmed. Please arrive 15 minutes early.",
    };

    try {
      const storedValue = window.localStorage.getItem(BOOKING_STORAGE_KEY);
      const storedBookings = storedValue ? JSON.parse(storedValue) : [];
      const currentBookings = Array.isArray(storedBookings)
        ? storedBookings
        : [];

      window.localStorage.setItem(
        BOOKING_STORAGE_KEY,
        JSON.stringify([newBooking, ...currentBookings]),
      );
    } catch {
      // The confirmation still works in memory when storage is unavailable.
    }

    setBookingConfirmed(true);
  };

  const stats = [
    { value: doctor.experience, label: "Experience" },
    { value: doctor.patients, label: "Patients" },
    { value: doctor.reviews, label: "Reviews" },
  ];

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
              <img
                src={doctor.image}
                alt={doctor.name}
                className="absolute inset-0 size-full object-cover object-top"
              />
              <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/70 to-transparent" />
              <span className="absolute top-5 left-5 inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/80 px-3 py-2 text-xs font-bold text-brand shadow-lg backdrop-blur-md dark:bg-black/45 dark:text-brand-accent">
                <BadgeCheckIcon />
                Verified specialist
              </span>
              <div className="absolute right-5 bottom-5 left-5 flex items-center justify-between gap-4 rounded-2xl border border-white/20 bg-black/35 p-4 text-white backdrop-blur-md">
                <div>
                  <p className="text-xs text-white/65">Consultation fee</p>
                  <p className="mt-1 text-xl font-extrabold">{doctor.fee}</p>
                </div>
                <span className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-2 text-sm font-bold">
                  <StarFillIcon />
                  {doctor.rating}
                </span>
              </div>
            </div>

            <div className="flex flex-col justify-center">
              <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/15 bg-brand/10 px-4 py-2 text-xs font-bold tracking-[0.08em] text-brand uppercase">
                <StethoscopeIcon />
                {doctor.specialty}
              </span>
              <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
                {doctor.name}
              </h1>
              <p className="mt-3 flex items-center gap-2 text-base text-body">
                <MapPinIcon />
                {doctor.location}
              </p>

              <div className="mt-7 grid grid-cols-3 gap-3">
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-line/25 bg-card p-4 shadow-sm"
                  >
                    <p className="text-lg font-extrabold text-ink sm:text-xl">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[11px] font-medium text-muted">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-7">
                <h2 className="text-lg font-bold text-ink">About Doctor</h2>
                <p className="mt-3 max-w-3xl text-sm leading-7 text-body">
                  {doctor.about}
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
                <ClockIcon />
              </span>
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                  Availability
                </p>
                <h2 className="mt-1 text-xl font-bold text-ink">Working Hours</h2>
              </div>
            </div>
            <div className="mt-6 grid gap-4 rounded-2xl bg-surface p-5 sm:grid-cols-2">
              <div className="flex items-center gap-3">
                <span className="text-brand">
                  <CalendarIcon />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-muted">Days</p>
                  <p className="mt-1 text-sm font-bold text-ink">
                    {doctor.workingDays}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-brand">
                  <ClockIcon />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-muted">Hours</p>
                  <p className="mt-1 text-sm font-bold text-ink">
                    {doctor.workingHours}
                  </p>
                </div>
              </div>
            </div>
          </article>

          <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <MapPinIcon className="size-5" />
              </span>
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                  Get in touch
                </p>
                <h2 className="mt-1 text-xl font-bold text-ink">
                  Contact &amp; Location
                </h2>
              </div>
            </div>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div className="flex items-start gap-3 rounded-2xl border border-line/20 p-5">
                <span className="mt-0.5 text-brand">
                  <MapPinIcon className="size-5" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-muted">
                    Clinic Address
                  </p>
                  <p className="mt-1 text-sm leading-6 font-semibold text-ink">
                    {doctor.address}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 rounded-2xl border border-line/20 p-5">
                <span className="mt-0.5 text-brand">
                  <PhoneIcon />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-muted">
                    Phone Number
                  </p>
                  <a
                    href={"tel:" + doctor.phoneHref}
                    className="mt-1 inline-block text-sm font-semibold text-ink underline decoration-brand/40 underline-offset-4 transition hover:text-brand"
                  >
                    {doctor.phone}
                  </a>
                </div>
              </div>
            </div>
          </article>

          <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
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
              <p className="text-xs text-muted">
                Select an offer to include it in your booking
              </p>
            </div>

            <div className="mt-6 grid gap-4 md:grid-cols-2">
              {services.map((service) => {
                const isSelected = selectedService?.name === service.name;

                return (
                  <button
                    key={service.name}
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
                    <span
                      className={
                        "absolute top-4 right-4 rounded-full px-2.5 py-1 text-[9px] font-extrabold tracking-[0.06em] uppercase " +
                        (isSelected
                          ? "bg-brand text-white"
                          : "bg-brand/10 text-brand")
                      }
                    >
                      {service.offer}
                    </span>

                    <span className="flex size-9 items-center justify-center rounded-xl bg-brand/10 text-brand transition-transform duration-300 group-hover:scale-105">
                      <BadgeCheckIcon />
                    </span>
                    <h3 className="mt-4 pr-20 text-base font-bold text-ink">
                      {service.name}
                    </h3>
                    <p className="mt-2 min-h-10 text-xs leading-5 text-body">
                      {service.description}
                    </p>

                    <div className="mt-5 flex items-end justify-between gap-4 border-t border-line/20 pt-4">
                      <div>
                        <p className="text-[10px] text-muted line-through">
                          {service.regularPrice}
                        </p>
                        <p className="mt-0.5 text-lg font-extrabold text-brand">
                          {service.offerPrice}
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
          </article>

          <div className="flex items-center gap-3 rounded-2xl border border-brand/15 bg-brand/5 p-5 text-sm text-body">
            <span className="shrink-0 text-brand">
              <ShieldCheckIcon />
            </span>
            Your appointment and personal health information are protected by
            HealthSync&apos;s secure booking system.
          </div>
        </div>

        <aside className="rounded-3xl border border-line/25 bg-card p-6 shadow-[0_18px_45px_-20px_rgba(0,107,86,0.28)] lg:sticky lg:top-28">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                Available slots
              </p>
              <h2 className="mt-1 text-2xl font-bold text-ink">
                Book a visit
              </h2>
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

          <div className="mt-6 grid grid-cols-4 gap-2">
            {appointmentDays.map((day, index) => {
              const isSelected = selectedDayIndex === index;

              return (
                <button
                  key={day.day}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => chooseDay(index)}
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

          <div className="mt-6 grid grid-cols-3 gap-2">
            {doctor.slots.map((slot, index) => {
              const isUnavailable = index === 2;
              const isSelected = selectedSlot === slot;

              return (
                <button
                  key={slot}
                  type="button"
                  disabled={isUnavailable}
                  aria-pressed={isSelected}
                  onClick={() => chooseSlot(slot)}
                  className={
                    "rounded-xl border px-2 py-3 text-xs font-semibold transition " +
                    (isSelected
                      ? "border-brand bg-brand/10 text-brand ring-1 ring-brand/20"
                      : "border-line/30 text-body hover:border-brand/30 hover:text-brand") +
                    (isUnavailable
                      ? " cursor-not-allowed bg-surface text-muted opacity-45"
                      : "")
                  }
                >
                  {slot}
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-line/25 pt-5">
            <span className="text-sm text-body">
              {selectedService ? "Service offer" : "Consultation fee"}
            </span>
            <span className="text-lg font-extrabold text-ink">
              {selectedService ? selectedService.offerPrice : doctor.fee}
            </span>
          </div>

          {bookingConfirmed ? (
            <div className="mt-5 rounded-2xl border border-brand/20 bg-brand/10 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-brand">
                <BadgeCheckIcon />
                Appointment confirmed
              </p>
              <p className="mt-2 text-xs leading-5 text-body">
                {selectedDay.weekday} at {selectedSlot}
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
              disabled={!selectedSlot}
              onClick={confirmBooking}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-5 py-4 text-sm font-bold text-white shadow-lg shadow-brand/20 transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-45"
            >
              Confirm appointment
              <ArrowRightIcon />
            </button>
          )}
        </aside>
      </section>
    </main>
  );
}

export default DoctorDetails;
