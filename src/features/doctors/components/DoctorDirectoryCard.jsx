import { Link } from "react-router-dom";
import {
  BadgeCheckIcon,
  CalendarIcon,
  MapPinIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import {
  getDoctorLocationLabel,
  getDoctorMapsUrl,
} from "../lib/doctorLocation";
import DoctorRating from "./DoctorRating";

export default function DoctorDirectoryCard({ doctor }) {
  const mapsUrl = getDoctorMapsUrl(doctor.location);
  const locationLabel = getDoctorLocationLabel(doctor.location);

  return (
    <article className="group/card relative flex flex-col rounded-2xl border border-line/20 bg-card p-8 transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-xl hover:shadow-brand/10">
      <Link
        to={`/doctors/${doctor.id}`}
        className="flex flex-col items-center text-center"
      >
        <div className="relative">
          <div className="size-24 overflow-hidden rounded-full border-2 border-brand/10 bg-surface p-0.5 shadow-sm">
            <ImageOrFallback
              src={doctor.imageUrl}
              name={doctor.name}
              alt={doctor.name}
              className="size-full rounded-full object-cover"
              fallbackClassName="size-full rounded-full"
            />
          </div>
          <span className="absolute right-0 bottom-0 flex size-7 items-center justify-center rounded-full border border-line/20 bg-card text-brand shadow-sm">
            <BadgeCheckIcon />
          </span>
        </div>

        <h3 className="mt-4 text-2xl font-semibold text-ink transition-colors group-hover/card:text-brand">
          {doctor.name}
        </h3>
        <p className="mt-1 flex items-center gap-1 text-sm font-semibold text-brand">
          <StethoscopeIcon />
          {doctor.category?.name || "Specialist"}
        </p>
        <DoctorRating
          averageRating={doctor.averageRating}
          reviewCount={doctor.reviewCount}
          className="mt-3"
        />
      </Link>

      {locationLabel ? (
        mapsUrl ? (
          <a
            href={mapsUrl}
            target="_blank"
            rel="noreferrer"
            className="mt-4 flex min-h-11 items-start justify-center gap-1.5 rounded-xl bg-brand/5 px-3 py-2.5 text-center text-sm leading-5 text-body transition hover:bg-brand/10 hover:text-brand"
            aria-label={`Open ${doctor.name}'s clinic location in Google Maps`}
          >
            <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand" />
            <span className="line-clamp-2 font-medium">{locationLabel}</span>
          </a>
        ) : (
          <p className="mt-4 flex min-h-11 items-start justify-center gap-1.5 rounded-xl bg-brand/5 px-3 py-2.5 text-center text-sm leading-5 text-body">
            <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand" />
            <span className="line-clamp-2 font-medium">{locationLabel}</span>
          </p>
        )
      ) : null}

      <div className="mt-auto pt-6">
        <Link
          to={`/doctors/${doctor.id}`}
          className="mx-auto flex w-4/5 max-w-56 items-center justify-center gap-2 rounded-xl bg-brand px-5 py-3 text-sm font-bold text-white shadow-md transition group-hover/card:bg-brand-dark"
        >
          View Profile
          <CalendarIcon />
        </Link>
      </div>
    </article>
  );
}
