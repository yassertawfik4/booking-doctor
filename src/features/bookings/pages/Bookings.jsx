import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { CalendarIcon, FlaskIcon, StethoscopeIcon } from "../../../components/icons";
import Loader from "../../../components/ui/Loader";
import {
  formatBookingDate,
  isUpcomingStatus,
  mapAppointmentStatus,
} from "../../../lib/format";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { listDoctors } from "../../doctors/api/doctorsApi";
import {
  listMyAppointments,
  listMyLaboratoryBookings,
} from "../api/bookingsApi";
import BookingsHero from "../components/BookingsHero";
import BookingsHistory from "../components/BookingsHistory";
import LaboratoryBookingsHistory from "../components/LaboratoryBookingsHistory";

function Bookings() {
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [activeFilter, setActiveFilter] = useState("All");
  const [bookingType, setBookingType] = useState("doctors");
  const [laboratoryFilter, setLaboratoryFilter] = useState("ALL");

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

  const laboratoryBookingsQuery = useQuery({
    queryKey: ["my-laboratory-bookings"],
    queryFn: () => listMyLaboratoryBookings({ pageSize: 100 }),
    enabled: isAuthenticated,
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

  const appointments = useMemo(() => {
    const items = appointmentsQuery.data?.appointments ?? [];

    return items.map((appointment) => {
      const doctorFromDirectory = doctorsById.get(appointment.doctor?.id);
      return {
        ...appointment,
        doctor: appointment.doctor
          ? {
              ...doctorFromDirectory,
              ...appointment.doctor,
              imageUrl:
                appointment.doctor.imageUrl ||
                doctorFromDirectory?.imageUrl ||
                "",
            }
          : appointment.doctor,
        displayStatus: mapAppointmentStatus(appointment.status),
        rawStatus: appointment.status,
        ...formatBookingDate(appointment.scheduledAt),
      };
    });
  }, [appointmentsQuery.data?.appointments, doctorsById]);

  const visibleAppointments =
    activeFilter === "All"
      ? appointments
      : appointments.filter(
          (appointment) => appointment.displayStatus === activeFilter,
        );

  const counts = appointments.reduce(
    (current, appointment) => {
      current.All += 1;
      current[appointment.displayStatus] =
        (current[appointment.displayStatus] || 0) + 1;
      return current;
    },
    { All: 0, Upcoming: 0, Completed: 0, Cancelled: 0 },
  );

  const nextBooking = appointments.find((appointment) =>
    isUpcomingStatus(appointment.rawStatus),
  );

  const laboratoryBookings = laboratoryBookingsQuery.data?.bookings ?? [];
  const visibleLaboratoryBookings =
    laboratoryFilter === "ALL"
      ? laboratoryBookings
      : laboratoryBookings.filter(
          (booking) => booking.status === laboratoryFilter,
        );
  const laboratoryCounts = laboratoryBookings.reduce(
    (current, booking) => {
      current.ALL += 1;
      current[booking.status] = (current[booking.status] || 0) + 1;
      return current;
    },
    { ALL: 0, CONFIRMED: 0, COMPLETED: 0, CANCELLED: 0 },
  );

  if (
    authLoading ||
    (isAuthenticated &&
      (appointmentsQuery.isLoading || laboratoryBookingsQuery.isLoading))
  ) {
    return <Loader />;
  }

  if (!isAuthenticated) {
    return (
      <main id="main-content" className="flex min-h-[60vh] items-center justify-center bg-page px-6">
        <div className="w-full max-w-md rounded-2xl border border-line/30 bg-card p-8 text-center shadow-sm">
          <span className="mx-auto mb-4 flex size-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
            <CalendarIcon className="size-6" />
          </span>
          <h2 className="text-2xl font-bold text-ink">
            Sign in to view bookings
          </h2>
          <p className="mt-2 text-sm text-body">
            Your appointments live in your account. Sign in to see them and
            manage upcoming visits.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <Link
              to="/login"
              state={{ from: "/bookings" }}
              className="rounded-xl bg-brand px-5 py-2.5 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
            >
              Sign in
            </Link>
            <Link
              to="/register"
              className="rounded-xl border border-line bg-card px-5 py-2.5 text-sm font-semibold text-ink transition hover:bg-surface"
            >
              Create account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main id="main-content" className="min-h-[calc(100vh-5rem)] bg-page">
      <BookingsHero counts={counts} nextBooking={nextBooking} />
      <div className="mx-auto max-w-7xl px-6 pt-8">
        <div className="grid gap-2 rounded-2xl border border-line/25 bg-card p-1.5 shadow-sm sm:inline-grid sm:grid-cols-2">
          <button
            type="button"
            aria-pressed={bookingType === "doctors"}
            onClick={() => setBookingType("doctors")}
            className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              bookingType === "doctors"
                ? "bg-brand text-on-brand shadow-md shadow-brand/15"
                : "text-body hover:bg-surface hover:text-brand"
            }`}
          >
            <StethoscopeIcon /> Doctor appointments
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px]">
              {counts.All}
            </span>
          </button>
          <button
            type="button"
            aria-pressed={bookingType === "laboratories"}
            onClick={() => setBookingType("laboratories")}
            className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition ${
              bookingType === "laboratories"
                ? "bg-brand text-on-brand shadow-md shadow-brand/15"
                : "text-body hover:bg-surface hover:text-brand"
            }`}
          >
            <FlaskIcon /> Laboratory visits
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px]">
              {laboratoryCounts.ALL}
            </span>
          </button>
        </div>
      </div>

      {bookingType === "doctors" ? (
        <BookingsHistory
          bookings={visibleAppointments}
          counts={counts}
          activeFilter={activeFilter}
          error={appointmentsQuery.isError ? appointmentsQuery.error : null}
          onFilterChange={setActiveFilter}
        />
      ) : (
        <LaboratoryBookingsHistory
          bookings={visibleLaboratoryBookings}
          counts={laboratoryCounts}
          activeFilter={laboratoryFilter}
          error={
            laboratoryBookingsQuery.isError
              ? laboratoryBookingsQuery.error
              : null
          }
          onFilterChange={setLaboratoryFilter}
        />
      )}
    </main>
  );
}

export default Bookings;
