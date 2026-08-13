import { Link } from "react-router-dom";
import {
  ArrowLeftIcon,
  BadgeCheckIcon,
  ClockIcon,
  MapPinIcon,
  PhoneIcon,
  StarFillIcon,
} from "../../../components/icons";
import LaboratoryMark from "./LaboratoryMark";
import { formatLaboratorySchedule } from "../lib/bookingHours";
import { getLaboratoryMapsUrl } from "../lib/laboratoryLocation";

export default function LaboratoryProfileHero({ laboratory }) {
  const mapsUrl = getLaboratoryMapsUrl(laboratory.location);
  return (
    <section id="laboratory-profile" aria-labelledby="laboratory-profile-heading" className="border-b border-line/20 bg-surface">
      <div className="mx-auto max-w-7xl px-6 py-8 lg:py-12">
        <Link
          to="/laboratories"
          className="inline-flex items-center gap-2 text-sm font-semibold text-body transition hover:text-brand"
        >
          <ArrowLeftIcon />
          Back to laboratories
        </Link>

        <div className="mt-7 grid gap-8 lg:grid-cols-[22rem_1fr] lg:items-stretch">
          <div className="relative overflow-hidden rounded-[2rem] border border-line/15 bg-card p-3 shadow-[0_20px_45px_-18px_rgba(47,52,56,0.24)]">
            <LaboratoryMark laboratory={laboratory} />
            <div className="grid grid-cols-2 gap-2 p-3 pt-5">
              <div className="rounded-2xl bg-surface p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-brand">
                  <StarFillIcon className="size-4" /> {laboratory.rating}
                </p>
                <p className="mt-1 text-[11px] text-muted">
                  {laboratory.reviewCount} reviews
                </p>
              </div>
              <div className="rounded-2xl bg-surface p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-brand">
                  <ClockIcon /> Working hours
                </p>
                <p className="mt-1 text-[11px] leading-4 text-muted">{formatLaboratorySchedule(laboratory)}</p>
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-center">
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-brand/15 bg-brand/10 px-4 py-2 text-xs font-bold tracking-[0.08em] text-brand uppercase">
              <BadgeCheckIcon />
              {laboratory.accreditation}
            </span>
            <h1 id="laboratory-profile-heading" className="mt-5 text-4xl font-extrabold tracking-tight text-ink sm:text-5xl">
              {laboratory.name}
            </h1>
            <p className="mt-5 max-w-3xl text-sm leading-7 text-body">
              {laboratory.about}
            </p>

            <div className="mt-7 grid gap-3 text-sm text-body sm:grid-cols-2">
              <div className="flex items-start justify-between gap-3 rounded-2xl border border-line/20 bg-card p-4">
                <div className="flex min-w-0 items-start gap-2.5">
                <MapPinIcon className="mt-0.5 size-5 shrink-0 text-brand" />
                  <span>{laboratory.location?.address || laboratory.address}</span>
                </div>
                {mapsUrl ? (
                  <a
                    href={mapsUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="shrink-0 text-xs font-bold text-brand hover:underline"
                  >
                    Map
                  </a>
                ) : null}
              </div>
              <a
                href={`tel:${laboratory.phone.replace(/\s/g, "")}`}
                className="flex items-center gap-2.5 rounded-2xl border border-line/20 bg-card p-4 transition hover:border-brand/30 hover:text-brand"
              >
                <span className="text-brand"><PhoneIcon /></span>
                {laboratory.phone}
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
