import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { CalendarIcon } from "../../../components/icons";
import Loader from "../../../components/ui/Loader";
import {
  formatBookingDate,
  isUpcomingStatus,
  mapAppointmentStatus,
} from "../../../lib/format";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { listDoctors } from "../../doctors/api/doctorsApi";
import {
  cancelAppointment,
  listMyAppointments,
  reviewAppointment,
} from "../api/bookingsApi";
import BookingsHero from "../components/BookingsHero";
import BookingsHistory from "../components/BookingsHistory";
import ReviewModal from "../components/ReviewModal";
import { getUserErrorMessage } from "../../../lib/notifications";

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
    meta: {
      successMessage: "Appointment cancelled.",
      errorMessage: "We couldn't cancel the appointment. Please try again.",
    },
    onSuccess: () => {
      setCancelError("");
      setPendingCancelId(null);
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      queryClient.invalidateQueries({ queryKey: ["doctor"] });
    },
    onError: (error) => {
      setCancelError(
        getUserErrorMessage(
          error,
          "We couldn't cancel the appointment. Please try again.",
        ),
      );
    },
  });

  const reviewMutation = useMutation({
    mutationFn: ({ id, payload }) => reviewAppointment(id, payload),
    meta: {
      successMessage: "Thank you. Your review was submitted.",
      errorMessage: "We couldn't submit your review. Please try again.",
    },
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
    onError: (error) => {
      setReviewError(
        getUserErrorMessage(
          error,
          "We couldn't submit your review. Please try again.",
        ),
      );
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

  const reviewingAppointment = appointments.find(
    (appointment) => appointment.id === reviewingId,
  );
  const submittingReviewId = reviewMutation.isPending
    ? reviewMutation.variables?.id
    : null;

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-page">
      <BookingsHero
        counts={counts}
        nextBooking={nextBooking}
        onViewDetails={setExpandedId}
      />
      <BookingsHistory
        bookings={visibleAppointments}
        counts={counts}
        activeFilter={activeFilter}
        error={appointmentsQuery.isError ? appointmentsQuery.error : null}
        expandedId={expandedId}
        pendingCancelId={pendingCancelId}
        cancelError={cancelError}
        cancelPending={cancelMutation.isPending}
        onFilterChange={setActiveFilter}
        onToggle={setExpandedId}
        onRequestCancel={(id) => {
          setCancelError("");
          setPendingCancelId(id);
        }}
        onKeep={() => setPendingCancelId(null)}
        onCancel={(id) => {
          setCancelError("");
          cancelMutation.mutate(id);
        }}
        onReview={(id) => {
          setReviewError("");
          setReviewingId(id);
        }}
      />

      {reviewingAppointment ? (
        <ReviewModal
          appointment={reviewingAppointment}
          onClose={() => {
            setReviewingId(null);
            setReviewError("");
          }}
          onSubmit={(payload) => {
            setReviewError("");
            reviewMutation.mutate({
              id: reviewingAppointment.id,
              payload: {
                rating: payload.rating,
                comment: payload.comment || undefined,
              },
            });
          }}
          isPending={submittingReviewId === reviewingAppointment.id}
          error={reviewError}
        />
      ) : null}
    </main>
  );
}

export default Bookings;
