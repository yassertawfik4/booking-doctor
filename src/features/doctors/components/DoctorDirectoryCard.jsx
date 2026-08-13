import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  MapPinIcon,
  StarFillIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import {
  getDoctorLocationLabel,
  getDoctorMapsUrl,
} from "../lib/doctorLocation";

export default function DoctorDirectoryCard({ doctor }) {
  const mapsUrl = getDoctorMapsUrl(doctor.location);
  const locationLabel = getDoctorLocationLabel(doctor.location);
  const numericRating = Number(doctor.averageRating);
  const hasReviews =
    doctor.reviewCount > 0 &&
    Number.isFinite(numericRating) &&
    numericRating > 0;

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-line/20 bg-card p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-xl hover:shadow-brand/10">
      <Link
        to={`/doctors/${doctor.id}`}
        className="relative h-60 overflow-hidden rounded-[1.35rem] bg-brand"
        aria-label={`View ${doctor.name}'s profile`}
      >
        <ImageOrFallback
          src={doctor.imageUrl}
          name={doctor.name}
          alt={doctor.name}
          className="absolute inset-0 size-full object-cover object-[center_30%] transition duration-500 group-hover:scale-105"
          fallbackClassName="absolute inset-0 size-full text-4xl"
        />
        <span className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
        <span className="absolute top-4 left-4 flex size-11 items-center justify-center rounded-2xl border border-white/20 bg-white/15 text-white shadow-xl backdrop-blur-sm">
          <StethoscopeIcon className="size-5" />
        </span>
        <span className="absolute right-4 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-2.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
          <BadgeCheckIcon />
          Verified doctor
        </span>
      </Link>

      <div className="flex flex-1 flex-col px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-ink transition group-hover:text-brand">
              {doctor.name}
            </h2>
            {mapsUrl ? (
              <a
                href={mapsUrl}
                target="_blank"
                rel="noreferrer"
                className="mt-1 flex items-start gap-1.5 text-sm leading-5 text-body transition hover:text-brand"
                aria-label={`Open ${doctor.name}'s clinic location in Google Maps`}
              >
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand" />
                <span className="line-clamp-2">{locationLabel}</span>
              </a>
            ) : (
              <p className="mt-1 flex items-start gap-1.5 text-sm leading-5 text-body">
                <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand" />
                <span className="line-clamp-2">
                  {locationLabel || "Location not listed"}
                </span>
              </p>
            )}
          </div>
          {hasReviews ? (
            <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
              <StarFillIcon className="size-3.5" />
              {numericRating.toFixed(1)}
            </span>
          ) : (
            <span className="shrink-0 rounded-full bg-surface px-2.5 py-1 text-xs font-bold text-muted">
              No reviews
            </span>
          )}
        </div>

        <div className="mt-5 grid gap-2.5 border-y border-line/20 py-4 text-xs text-body">
          <span className="flex items-center gap-2">
            <StethoscopeIcon />
            <span>{doctor.category?.name || "Specialist"}</span>
          </span>
          <span className="flex items-center gap-2">
            <BadgeCheckIcon />
            {doctor.reviewCount > 0
              ? `${doctor.reviewCount} patient review${doctor.reviewCount === 1 ? "" : "s"}`
              : "New to our platform"}
          </span>
        </div>

        <Link
          to={`/doctors/${doctor.id}`}
          className="mt-4 flex items-center justify-between rounded-xl bg-brand px-4 py-3 text-sm font-bold text-on-brand transition hover:bg-brand-dark"
        >
          View profile &amp; book
          <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}
