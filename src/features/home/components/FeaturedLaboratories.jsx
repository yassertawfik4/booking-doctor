import { Link } from "react-router-dom";
import sectionTitleUnderline from "../../../assets/underline-BulfA0bs.svg";
import { MapPinIcon } from "../../../components/icons";
import DoctorRating from "../../doctors/components/DoctorRating";
import LaboratoryMark from "../../laboratories/components/LaboratoryMark";

export default function FeaturedLaboratories({ laboratories }) {
  return (
    <section
      id="featured-laboratories"
      aria-labelledby="featured-laboratories-heading"
      className="mx-auto max-w-7xl px-6 py-16 lg:py-24"
    >
      <div className="mb-12 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
        <div className="max-w-xl">
          <h2 id="featured-laboratories-heading" className="text-3xl font-semibold tracking-tight text-ink">
            Featured Labs
          </h2>
          <img
            src={sectionTitleUnderline}
            alt=""
            className="mt-2 h-3 w-auto [filter:hue-rotate(132deg)_saturate(.82)_brightness(.93)]"
          />
          <p className="mt-4 text-base text-body">
            Explore trusted medical laboratories with transparent pricing,
            convenient locations, and dependable diagnostic services.
          </p>
        </div>
        <Link
          to="/laboratories"
          className="shrink-0 text-sm font-bold tracking-[0.035em] text-brand hover:underline"
        >
          See All
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {laboratories.map((laboratory) => (
          <div
            key={laboratory.id}
            className="rounded-3xl border border-line/10 p-[17px]"
          >
            <div className="relative h-80 w-full overflow-hidden rounded-2xl bg-surface">
              <LaboratoryMark
                laboratory={laboratory}
                className="size-full rounded-2xl"
              />
              <span className="absolute top-3 left-3 flex items-center gap-1 rounded-full bg-card/90 px-3 py-1 backdrop-blur-md">
                <span className="size-1.5 rounded-full bg-brand" />
                <span className="text-[10px] font-bold text-brand">
                  Open daily
                </span>
              </span>
            </div>

            <div className="flex flex-col gap-1 px-2 pt-4">
              <p className="flex items-center gap-1 text-xs font-semibold text-brand">
                <MapPinIcon className="size-3.5" />
                {laboratory.area}, {laboratory.city}
              </p>
              <h3 className="truncate text-lg font-bold text-ink">
                {laboratory.name}
              </h3>
              <DoctorRating
                averageRating={laboratory.rating}
                reviewCount={laboratory.reviewCount}
                className="mt-1"
              />

              <Link
                to={`/laboratories/${laboratory.id}`}
                className="mt-3 w-full rounded-xl bg-surface py-3 text-center text-sm font-bold tracking-[0.035em] text-brand transition hover:bg-line"
              >
                View Laboratory
              </Link>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
