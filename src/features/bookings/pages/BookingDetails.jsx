import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Loader from "../../../components/ui/Loader";
import { CalendarIcon } from "../../../components/icons";
import { getUserErrorMessage } from "../../../lib/notifications";
import {
  cancelAppointment,
  getAppointmentMedicalRecord,
  getMyAppointment,
  reviewAppointment,
} from "../api/bookingsApi";
import AppointmentOverview from "../components/AppointmentOverview";
import BookingDetailHero from "../components/BookingDetailHero";
import MedicalRecordPanel from "../components/MedicalRecordPanel";
import ReviewModal from "../components/ReviewModal";

export default function BookingDetails() {
  const { appointmentId } = useParams();
  const queryClient = useQueryClient();
  const [confirmingCancel, setConfirmingCancel] = useState(false);
  const [cancelError, setCancelError] = useState("");
  const [reviewing, setReviewing] = useState(false);
  const [reviewError, setReviewError] = useState("");

  const appointmentQuery = useQuery({
    queryKey: ["my-appointment", appointmentId],
    queryFn: () => getMyAppointment(appointmentId),
    enabled: Boolean(appointmentId),
    retry: (count, error) => (error?.isNotFound() ? false : count < 1),
  });

  const recordQuery = useQuery({
    queryKey: ["my-medical-record", appointmentId],
    queryFn: () => getAppointmentMedicalRecord(appointmentId),
    enabled: Boolean(appointmentId),
    retry: (count, error) => (error?.isNotFound() ? false : count < 1),
  });

  const cancelMutation = useMutation({
    mutationFn: () => cancelAppointment(appointmentId),
    meta: {
      successMessage: "Appointment cancelled.",
      errorMessage: "We couldn't cancel the appointment. Please try again.",
    },
    onSuccess: (appointment) => {
      setConfirmingCancel(false);
      setCancelError("");
      queryClient.setQueryData(
        ["my-appointment", appointmentId],
        (current) => ({
          ...current,
          ...appointment,
          doctor: { ...current?.doctor, ...appointment?.doctor },
        }),
      );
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
    mutationFn: (payload) => reviewAppointment(appointmentId, payload),
    meta: {
      successMessage: "Thank you. Your review was submitted.",
      errorMessage: "We couldn't submit your review. Please try again.",
    },
    onSuccess: () => {
      setReviewing(false);
      setReviewError("");
      queryClient.setQueryData(
        ["my-appointment", appointmentId],
        (appointment) =>
          appointment ? { ...appointment, hasReview: true } : appointment,
      );
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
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

  if (appointmentQuery.isLoading) return <Loader />;

  if (appointmentQuery.isError) {
    const notFound = appointmentQuery.error?.isNotFound();
    return (
      <main id="main-content" className="flex min-h-[65vh] items-center justify-center bg-page px-6 py-16">
        <div className="w-full max-w-lg rounded-3xl border border-line/30 bg-card p-8 text-center shadow-sm">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <CalendarIcon className="size-6" />
          </span>
          <h1 className="mt-5 text-2xl font-bold text-ink">
            {notFound ? "Appointment not found" : "We couldn't load this appointment"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-body">
            {notFound
              ? "This booking may not exist, or it does not belong to your account."
              : getUserErrorMessage(
                  appointmentQuery.error,
                  "Please return to your bookings and try again.",
                )}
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

  const appointment = appointmentQuery.data;

  return (
    <main id="main-content" className="min-h-[calc(100vh-5rem)] bg-page">
      <BookingDetailHero appointment={appointment} />

      <div className="mx-auto grid max-w-7xl gap-6 px-6 py-9 lg:grid-cols-[minmax(0,1fr)_21rem] lg:py-12">
        <MedicalRecordPanel
          appointment={appointment}
          recordQuery={recordQuery}
        />
        <AppointmentOverview
          appointment={appointment}
          confirmingCancel={confirmingCancel}
          cancelPending={cancelMutation.isPending}
          cancelError={cancelError}
          onRequestCancel={() => {
            setCancelError("");
            setConfirmingCancel(true);
          }}
          onKeep={() => {
            setCancelError("");
            setConfirmingCancel(false);
          }}
          onCancel={() => cancelMutation.mutate()}
          onReview={() => {
            setReviewError("");
            setReviewing(true);
          }}
        />
      </div>

      {reviewing ? (
        <ReviewModal
          appointment={appointment}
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
