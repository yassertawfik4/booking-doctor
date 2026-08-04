import { useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheckIcon,
  ShieldCheckIcon,
} from "../../../components/icons";
import Loader from "../../../components/ui/Loader";
import Seo from "../../../components/seo/Seo";
import { getAbsoluteUrl } from "../../../components/seo/siteMetadata";
import { getUserErrorMessage } from "../../../lib/notifications";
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
import { getLaboratoryAvailableDates } from "../lib/bookingHours";

export default function LaboratoryDetails() {
  const { laboratoryId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [booking, setBooking] = useState(null);

  const laboratoryQuery = useQuery({
    queryKey: ["laboratory", laboratoryId],
    queryFn: () => getLaboratory(laboratoryId),
    enabled: Boolean(laboratoryId),
    staleTime: 5 * 60 * 1000,
  });

  const reviewsQuery = useQuery({
    queryKey: ["laboratory", laboratoryId, "reviews"],
    queryFn: () => listLaboratoryReviews(laboratoryId),
    enabled: Boolean(laboratoryId),
    staleTime: 5 * 60 * 1000,
  });

  const bookMutation = useMutation({
    mutationFn: bookLaboratoryService,
    meta: {
      successMessage: (confirmedBooking) =>
        `Laboratory visit confirmed${
          confirmedBooking?.queueNumber
            ? ` — your queue number is #${confirmedBooking.queueNumber}`
            : ""
        }.`,
      errorMessage: "We couldn't confirm your laboratory visit.",
    },
    onSuccess: (confirmedBooking) => {
      setBooking(confirmedBooking);
      setError("");
      queryClient.invalidateQueries({ queryKey: ["my-laboratory-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
    onError: (requestError) => {
      setError(
        getUserErrorMessage(
          requestError,
          "We couldn't confirm your laboratory visit. Please try again.",
        ),
      );
    },
  });

  if (laboratoryQuery.isLoading) {
    return (
      <>
        <Seo title="Laboratory Profile" path={`/laboratories/${laboratoryId}`} />
        <Loader />
      </>
    );
  }
  if (laboratoryQuery.isError) {
    if (laboratoryQuery.error?.isNotFound()) {
      return <Navigate to="/laboratories" replace />;
    }
    return (
      <main id="main-content" className="min-h-screen bg-page px-6 py-20 text-center">
        <Seo
          title="Laboratory Unavailable"
          path={`/laboratories/${laboratoryId}`}
          noIndex
        />
        <h1 className="text-2xl font-bold text-ink">Laboratory unavailable</h1>
        <p className="mt-2 text-sm text-body">
          We couldn't load this laboratory. Please try again shortly.
        </p>
      </main>
    );
  }

  const laboratory = laboratoryQuery.data;
  const availableDates = getLaboratoryAvailableDates(laboratory.workingDays);
  const effectiveSelectedDate = selectedDate || availableDates[0]?.value || "";
  const selectedService =
    laboratory.services.find((service) => service.id === selectedServiceId) ?? null;
  const description = laboratory.about
    ? `${laboratory.about}`.slice(0, 155)
    : `View tests, health packages, facilities, and booking information for ${laboratory.name} on Mokamel.`;
  const laboratoryUrl = getAbsoluteUrl(`/laboratories/${laboratoryId}`);
  const ratingValue = Number(
    reviewsQuery.data?.averageRating ?? laboratory.rating,
  );
  const reviewCount = reviewsQuery.data?.total ?? laboratory.reviewCount;
  const latitude = Number(laboratory.location?.latitude);
  const longitude = Number(laboratory.location?.longitude);
  const laboratorySchema = {
    "@context": "https://schema.org",
    "@type": "DiagnosticLab",
    "@id": `${laboratoryUrl}#laboratory`,
    name: laboratory.name,
    url: laboratoryUrl,
    description,
    telephone: laboratory.phone,
    ...(laboratory.imageUrl
      ? { image: getAbsoluteUrl(laboratory.imageUrl) }
      : {}),
    ...(laboratory.location?.address || laboratory.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress:
              laboratory.location?.address || laboratory.address,
            addressLocality: laboratory.city,
            addressCountry: "EG",
          },
        }
      : {}),
    ...(laboratory.location?.latitude != null &&
    laboratory.location?.longitude != null &&
    Number.isFinite(latitude) &&
    Number.isFinite(longitude)
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude,
            longitude,
          },
        }
      : {}),
    ...(reviewCount > 0 && Number.isFinite(ratingValue)
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue,
            ratingCount: reviewCount,
            bestRating: 5,
          },
        }
      : {}),
    ...(laboratory.services.length
      ? {
          availableTest: laboratory.services.map((service) => ({
            "@type": "MedicalTest",
            name: service.name,
          })),
        }
      : {}),
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Laboratories",
        item: getAbsoluteUrl("/laboratories"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: laboratory.name,
        item: laboratoryUrl,
      },
    ],
  };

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
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/laboratories/${laboratoryId}` } });
      return;
    }

    setError("");
    bookMutation.mutate({
      laboratoryId: laboratory.id,
      serviceId: selectedService.id,
      date: effectiveSelectedDate,
      notes: notes.trim(),
    });
  };

  return (
    <main id="main-content" className="min-h-screen bg-page">
      <Seo
        title={`${laboratory.name} – Lab Tests & Booking`}
        description={description}
        path={`/laboratories/${laboratoryId}`}
        image={laboratory.imageUrl || undefined}
        structuredData={[laboratorySchema, breadcrumbSchema]}
      />
      <LaboratoryProfileHero laboratory={laboratory} />

      <section
        id="laboratory-booking-details"
        aria-label={`Services, facilities, reviews, and booking for ${laboratory.name}`}
        className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_25rem] lg:items-start lg:py-14"
      >
        <div className="grid min-w-0 gap-6">
          <LaboratoryServices
            services={laboratory.services}
            selectedServiceId={selectedServiceId}
            onSelect={selectService}
          />

          <article id="laboratory-facilities" aria-labelledby="laboratory-facilities-heading" className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                <BadgeCheckIcon />
              </span>
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">Patient comfort</p>
                <h2 id="laboratory-facilities-heading" className="mt-1 text-xl font-bold text-ink">Available facilities</h2>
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
            Your reservation is saved securely to your account. The laboratory
            will assign a queue number when the booking is confirmed.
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
          selectedDate={effectiveSelectedDate}
          availableDates={availableDates}
          laboratory={laboratory}
          notes={notes}
          error={error}
          booking={booking}
          isAuthenticated={isAuthenticated}
          isPending={bookMutation.isPending}
          onDateChange={(date) => {
            setSelectedDate(date);
            setBooking(null);
          }}
          onNotesChange={setNotes}
          onRemoveService={() => selectService(null)}
          onConfirm={confirmBooking}
        />
      </section>
    </main>
  );
}
