import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  ClockIcon,
  MapPinIcon,
  StarFillIcon,
} from "../../../components/icons";
import LaboratoryMark from "./LaboratoryMark";

export default function LaboratoryDirectoryCard({ laboratory }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-line/20 bg-card p-2 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-brand/25 hover:shadow-xl hover:shadow-brand/10">
      <LaboratoryMark laboratory={laboratory} />

      <div className="flex flex-1 flex-col px-5 pt-5 pb-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold text-ink transition group-hover:text-brand">
              {laboratory.name}
            </h2>
            <p className="mt-1 flex items-start gap-1.5 text-sm leading-5 text-body">
              <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand" />
              <span>{laboratory.area}, {laboratory.city}</span>
            </p>
          </div>
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-700 dark:bg-amber-400/10 dark:text-amber-300">
            <StarFillIcon className="size-3.5" />
            {laboratory.rating}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-2 border-y border-line/20 py-4 text-xs text-body">
          <span className="flex items-center gap-2">
            <ClockIcon />
            Daily, 1–8 PM
          </span>
          <span className="flex items-center justify-end gap-2 text-right">
            <BadgeCheckIcon />
            {laboratory.turnaround}
          </span>
        </div>

        <Link
          to={`/laboratories/${laboratory.id}`}
          className="mt-4 flex items-center justify-between rounded-xl bg-brand px-4 py-3 text-sm font-bold text-white transition hover:bg-brand-dark"
        >
          View tests &amp; book
          <ArrowRightIcon className="transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}
