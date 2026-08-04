import { Link } from "react-router-dom";
import sectionTitleUnderline from "../../../assets/underline-BulfA0bs.svg";
import { MapPinIcon, StethoscopeIcon } from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import DoctorRating from "../../doctors/components/DoctorRating";
import {
  getDoctorLocationLabel,
  getDoctorMapsUrl,
} from "../../doctors/lib/doctorLocation";

export default function FeaturedDoctors({ doctors }) {
  return (
    <section
      id="featured-doctors"
      aria-labelledby="featured-doctors-heading"
      className="mx-auto max-w-7xl px-6 py-16 lg:py-24"
    >
      <div className="mb-12 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <h2 id="featured-doctors-heading" className="text-3xl font-semibold tracking-tight text-ink">
            Featured Doctors
          </h2>
          <img
            src={sectionTitleUnderline}
            alt=""
            className="mt-2 h-3 w-auto [filter:hue-rotate(132deg)_saturate(.82)_brightness(.93)]"
          />
          <p className="mt-4 text-base text-body">
            We partner with board-certified physicians who prioritize patient
            experience and clinical excellence. Filter by specialty or
            availability.
          </p>
        </div>
        <Link
          to="/doctors"
          className="shrink-0 text-sm font-bold tracking-[0.035em] text-brand hover:underline"
        >
          See All
        </Link>
      </div>

      {doctors.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line/50 bg-surface/50 px-6 py-12 text-center text-sm text-body">
          Doctors will appear here once the admin adds them.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {doctors.map((doctor) => {
            const mapsUrl = getDoctorMapsUrl(doctor.location);
            const locationLabel = getDoctorLocationLabel(doctor.location);

            return (
              <div
                key={doctor.id}
                className="rounded-3xl border border-line/10 p-[17px]"
              >
                <div className="relative h-80 w-full overflow-hidden rounded-2xl bg-surface">
                  <ImageOrFallback
                    src={doctor.imageUrl}
                    name={doctor.name}
                    alt={doctor.name}
                    className="size-full object-cover"
                    fallbackClassName="size-full"
                  />
                  <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-card/90 px-3 py-1 backdrop-blur-md">
                    <span className="size-1.5 rounded-full bg-brand" />
                    <span className="text-[10px] font-bold text-brand">
                      Available
                    </span>
                  </span>
                </div>

                <div className="flex flex-col gap-1 px-2 pt-4">
                  <p className="flex items-center gap-1 text-xs font-semibold text-brand">
                    <StethoscopeIcon className="size-3.5" />
                    {doctor.category?.name || "Specialist"}
                  </p>
                  <h3 className="text-lg font-bold text-ink">{doctor.name}</h3>
                  <DoctorRating
                    averageRating={doctor.averageRating}
                    reviewCount={doctor.reviewCount}
                    className="mt-1"
                  />
                  {locationLabel ? (
                    mapsUrl ? (
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 flex items-start gap-1.5 rounded-lg bg-brand/5 px-2.5 py-2 text-xs leading-5 text-body transition hover:bg-brand/10 hover:text-brand"
                        aria-label={`Open ${doctor.name}'s clinic location in Google Maps`}
                      >
                        <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-brand" />
                        <span className="line-clamp-2">{locationLabel}</span>
                      </a>
                    ) : (
                      <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-brand/5 px-2.5 py-2 text-xs leading-5 text-body">
                        <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-brand" />
                        <span className="line-clamp-2">{locationLabel}</span>
                      </p>
                    )
                  ) : null}

                  <Link
                    to={`/doctors/${doctor.id}`}
                    className="mt-3 w-full rounded-xl bg-surface py-3 text-center text-sm font-bold tracking-[0.035em] text-brand transition hover:bg-line"
                  >
                    View Profile
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
