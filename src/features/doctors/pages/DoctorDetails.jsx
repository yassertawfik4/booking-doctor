import { useMemo, useState } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ShieldCheckIcon } from "../../../components/icons";
import Seo from "../../../components/seo/Seo";
import { getAbsoluteUrl } from "../../../components/seo/siteMetadata";
import Loader from "../../../components/ui/Loader";
import { useAuth } from "../../auth/hooks/useAuth.js";
import { bookAppointment } from "../../bookings/api/bookingsApi";
import {
  getDoctor,
  listDoctorReviews,
  listDoctorSlots,
} from "../api/doctorsApi";
import DoctorBookingPanel from "../components/DoctorBookingPanel";
import DoctorProfileHero from "../components/DoctorProfileHero";
import DoctorReviews from "../components/DoctorReviews";
import DoctorServices from "../components/DoctorServices";
import { groupSlotsByDay } from "../lib/groupSlotsByDay";
import { getUserErrorMessage } from "../../../lib/notifications";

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
    dayGroups.find((group) => group.key === selectedDayKey) ??
    dayGroups[0] ??
    null;

  const selectedSlot = useMemo(() => {
    if (!activeDay || !selectedSlotId) return null;
    return (
      activeDay.slots.find((slot) => slot.id === selectedSlotId) ?? null
    );
  }, [activeDay, selectedSlotId]);

  const selectedService = useMemo(() => {
    if (!doctorQuery.data || !selectedServiceId) return null;
    return (
      doctorQuery.data.services?.find(
        (service) => service.id === selectedServiceId,
      ) ?? null
    );
  }, [doctorQuery.data, selectedServiceId]);

  const bookMutation = useMutation({
    mutationFn: bookAppointment,
    meta: {
      successMessage: "Appointment booked successfully.",
      errorMessage: "We couldn't confirm your booking. Please try again.",
    },
    onSuccess: () => {
      setBookingConfirmed(true);
      setServerError("");
      queryClient.invalidateQueries({ queryKey: ["my-appointments"] });
      queryClient.invalidateQueries({
        queryKey: ["doctor", doctorId, "slots"],
      });
    },
    onError: (error) => {
      if (error?.isConflict()) {
        setServerError(
          "This slot was just taken. Please pick another time.",
        );
        queryClient.invalidateQueries({
          queryKey: ["doctor", doctorId, "slots"],
        });
      } else if (error?.isUnauthorized()) {
        navigate("/login", { state: { from: `/doctors/${doctorId}` } });
      } else {
        setServerError(
          getUserErrorMessage(
            error,
            "We couldn't confirm your booking. Please try again.",
          ),
        );
      }
    },
  });

  if (doctorQuery.isLoading || slotsQuery.isLoading) {
    return (
      <>
        <Seo title="Doctor Profile" path={`/doctors/${doctorId}`} />
        <Loader />
      </>
    );
  }

  if (doctorQuery.isError) {
    if (doctorQuery.error?.isNotFound()) {
      return <Navigate to="/doctors" replace />;
    }
    return (
      <main id="main-content" className="flex min-h-screen items-center justify-center bg-page px-6">
        <Seo
          title="Doctor Unavailable"
          path={`/doctors/${doctorId}`}
          noIndex
        />
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {getUserErrorMessage(
            doctorQuery.error,
            "We couldn't load this doctor. Please try again.",
          )}
        </div>
      </main>
    );
  }

  const doctor = doctorQuery.data;
  const services = doctor?.services ?? [];
  const reviews = reviewsQuery.data?.reviews ?? [];
  const averageRating = reviewsQuery.data?.averageRating ?? null;
  const reviewCount = reviewsQuery.data?.total ?? 0;
  const specialty = doctor.category?.name || "Medical specialist";
  const description = doctor.bio
    ? `${doctor.bio}`.slice(0, 155)
    : `View ${doctor.name}'s profile, services, reviews, and available appointment times on Mokamel.`;
  const doctorUrl = getAbsoluteUrl(`/doctors/${doctorId}`);
  const ratingValue = Number(averageRating);
  const physicianSchema = {
    "@context": "https://schema.org",
    "@type": "Physician",
    "@id": `${doctorUrl}#physician`,
    name: doctor.name,
    url: doctorUrl,
    description,
    ...(doctor.imageUrl ? { image: getAbsoluteUrl(doctor.imageUrl) } : {}),
    ...(doctor.location?.address
      ? {
          address: {
            "@type": "PostalAddress",
            streetAddress: doctor.location.address,
            addressCountry: "EG",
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
    ...(services.length
      ? {
          availableService: services.map((service) => ({
            "@type": "MedicalProcedure",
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
        name: "Doctors",
        item: getAbsoluteUrl("/doctors"),
      },
      {
        "@type": "ListItem",
        position: 2,
        name: doctor.name,
        item: doctorUrl,
      },
    ],
  };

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
    bookMutation.mutate({
      slotId: selectedSlot.id,
      patientNotes: notes,
    });
  };

  return (
    <main id="main-content" className="min-h-screen bg-page">
      <Seo
        title={`${doctor.name} – ${specialty}`}
        description={description}
        path={`/doctors/${doctorId}`}
        image={doctor.imageUrl || undefined}
        type="profile"
        structuredData={[physicianSchema, breadcrumbSchema]}
      />
      <DoctorProfileHero doctor={doctor} averageRating={averageRating} />

      <section
        id="doctor-appointment-details"
        aria-label={`Services, reviews, and booking for ${doctor.name}`}
        className="mx-auto grid max-w-7xl gap-8 px-6 py-10 lg:grid-cols-[1fr_25rem] lg:items-start lg:py-14"
      >
        <div className="grid min-w-0 gap-6">
          <DoctorServices
            services={services}
            selectedServiceId={selectedServiceId}
            onSelect={chooseService}
          />
          <DoctorReviews
            reviews={reviews}
            averageRating={averageRating}
            reviewCount={reviewCount}
            isLoading={reviewsQuery.isLoading}
            isError={reviewsQuery.isError}
          />
          <div className="flex items-center gap-3 rounded-2xl border border-brand/15 bg-brand/5 p-5 text-sm text-body">
            <span className="shrink-0 text-brand">
              <ShieldCheckIcon />
            </span>
            Your appointment and personal health information are protected by
            secure session cookies.
          </div>
        </div>

        <DoctorBookingPanel
          dayGroups={dayGroups}
          activeDay={activeDay}
          selectedSlot={selectedSlot}
          selectedSlotId={selectedSlotId}
          selectedService={selectedService}
          patientNotes={patientNotes}
          serverError={serverError}
          bookingConfirmed={bookingConfirmed}
          isAuthenticated={isAuthenticated}
          isPending={bookMutation.isPending}
          onChooseDay={chooseDay}
          onChooseSlot={chooseSlot}
          onRemoveService={() => chooseService(null)}
          onNotesChange={setPatientNotes}
          onConfirm={confirmBooking}
        />
      </section>
    </main>
  );
}

export default DoctorDetails;
