import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  BadgeCheckIcon,
  ShieldCheckIcon,
} from "../../../components/icons";
import Loader from "../../../components/ui/Loader";
import { useAuth } from "../../auth/hooks/useAuth";
import {
  bookLaboratoryService,
  getLaboratory,
  listLaboratoryReviews,
} from "../api/laboratoriesApi";
import LaboratoryBookingPanel from "../components/LaboratoryBookingPanel";
import LaboratoryProfileHero from "../components/LaboratoryProfileHero";
import LaboratoryReviews from "../components/LaboratoryReviews";
import LaboratoryServices from "../components/LaboratoryServices";
import {
  LAB_OPENING_TIME,
  getLaboratoryDateRange,
  isWithinLaboratoryHours,
} from "../lib/bookingHours";

export default function LaboratoryDetails() {
  const { laboratoryId } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    () => getLaboratoryDateRange().min,
  );
  const [selectedTime, setSelectedTime] = useState(LAB_OPENING_TIME);
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);

  const laboratoryQuery = useQuery({
    queryKey: ["laboratory", laboratoryId],
    queryFn: () => getLaboratory(laboratoryId),
    enabled: Boolean(laboratoryId),
    staleTime: Infinity,
  });

  const reviewsQuery = useQuery({
    queryKey: ["laboratory", laboratoryId, "reviews"],
    queryFn: () => listLaboratoryReviews(laboratoryId),
    enabled: Boolean(laboratoryId),
    staleTime: Infinity,
  });

  const bookMutation = useMutation({
    mutationFn: bookLaboratoryService,
    meta: {
      successMessage: "Laboratory visit booked successfully.",
      errorMessage: "We couldn't confirm your laboratory visit.",
    },
    onSuccess: (confirmedBooking) => {
      setBooking(confirmedBooking);
      setError("");
    },
  });

  if (laboratoryQuery.isLoading) return <Loader />;
  if (!laboratoryQuery.data) return <Navigate to="/laboratories" replace />;

  const laboratory = laboratoryQuery.data;
  const selectedService =
    laboratory.services.find((service) => service.id === selectedServiceId) ?? null;

  const selectService = (service) => {
    setSelectedServiceId(service?.id ?? null);
    setBooking(null);
    setError("");
  };

  const confirmBooking = () => {
    if (!selectedService) {
      setError("Please select a laboratory service first.");
      return;
    }
    if (!isWithinLaboratoryHours(selectedTime)) {
      setError("Please choose a time between 1:00 PM and 8:00 PM.");
      return;
    }
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/laboratories/${laboratoryId}` } });
      return;
    }

    setError("");
    bookMutation.mutate({
      laboratoryId: laboratory.id,
      laboratoryName: laboratory.name,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      price: selectedService.price,
      date: selectedDate,
      time: selectedTime,
      notes: notes.trim(),
      userId: user?.id ?? null,
    });
  };

  return (
    <main className="min-h-screen bg-page">
      <LaboratoryProfileHero laboratory={laboratory} />

      <section className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_25rem] lg:items-start lg:py-14">
        <div className="grid min-w-0 gap-6">
          <LaboratoryServices
            services={laboratory.services}
            selectedServiceId={selectedServiceId}
            onSelect={selectService}
          />

          <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <BadgeCheckIcon />
              </span>
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">Patient comfort</p>
                <h2 className="mt-1 text-xl font-bold text-ink">Available facilities</h2>
              </div>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {laboratory.facilities.map((facility) => (
                <p key={facility} className="flex items-center gap-2 rounded-2xl bg-surface px-4 py-3 text-sm font-semibold text-body">
                  <BadgeCheckIcon /> {facility}
                </p>
              ))}
            </div>
          </article>

          <div className="flex items-center gap-3 rounded-2xl border border-brand/15 bg-brand/5 p-5 text-sm text-body">
            <span className="shrink-0 text-brand"><ShieldCheckIcon /></span>
            Booking information is stored locally for this dummy-data experience.
            No clinical or payment information is transmitted.
          </div>

          <LaboratoryReviews
            reviews={reviewsQuery.data?.reviews ?? []}
            averageRating={reviewsQuery.data?.averageRating ?? laboratory.rating}
            reviewCount={reviewsQuery.data?.total ?? laboratory.reviewCount}
            isLoading={reviewsQuery.isLoading}
            isError={reviewsQuery.isError}
          />
        </div>

        <LaboratoryBookingPanel
          selectedService={selectedService}
          selectedDate={selectedDate}
          selectedTime={selectedTime}
          notes={notes}
          error={error}
          booking={booking}
          isAuthenticated={isAuthenticated}
          isPending={bookMutation.isPending}
          onDateChange={(date) => {
            setSelectedDate(date);
            setBooking(null);
          }}
          onTimeChange={(time) => {
            setSelectedTime(time);
            setBooking(null);
            setError("");
          }}
          onNotesChange={setNotes}
          onRemoveService={() => selectService(null)}
          onConfirm={confirmBooking}
        />
      </section>
    </main>
  );
}
