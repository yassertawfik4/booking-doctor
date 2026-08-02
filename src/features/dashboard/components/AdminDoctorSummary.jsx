import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { EditIcon, MapPinIcon } from "../../../components/icons";
import { formatDateLong } from "../../../lib/format";
import { getDoctorMapsUrl } from "../../doctors/lib/doctorLocation";

export default function AdminDoctorSummary({ doctor, onEdit }) {
  const mapsUrl = getDoctorMapsUrl(doctor.location);

  return (
    <article className="rounded-2xl border border-line/25 bg-card p-5 shadow-sm lg:col-span-1">
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-center gap-4">
          <ImageOrFallback
            src={doctor.imageUrl}
            name={doctor.name}
            alt=""
            className="size-16 shrink-0 rounded-full border border-line/20 object-cover"
            fallbackClassName="size-16 shrink-0 rounded-full border border-line/20 text-xl"
          />
          <div className="min-w-0">
            <p className="truncate text-base font-bold text-ink">
              {doctor.name}
            </p>
            <p className="truncate text-xs text-muted">
              {doctor.category?.name}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onEdit}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-line/30 bg-card px-2.5 py-2 text-xs font-semibold text-ink transition hover:border-brand/25 hover:bg-surface hover:text-brand"
          aria-label={`Edit ${doctor.name}`}
        >
          <EditIcon className="size-3.5" />
          Edit
        </button>
      </div>
      {doctor.bio ? (
        <p className="mt-4 text-sm leading-6 text-body">{doctor.bio}</p>
      ) : (
        <p className="mt-4 text-sm italic text-muted">No bio yet.</p>
      )}
      {doctor.location?.address || mapsUrl ? (
        <div className="mt-4 rounded-xl border border-brand/15 bg-brand/5 p-3">
          <p className="flex items-start gap-2 text-xs leading-5 text-body">
            <MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand" />
            <span>{doctor.location.address || "Exact clinic pin added"}</span>
          </p>
          {mapsUrl ? (
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-2 inline-flex text-xs font-bold text-brand hover:text-brand-dark"
            >
              View on Google Maps
            </a>
          ) : null}
        </div>
      ) : null}
      <dl className="mt-4 space-y-1.5 text-xs">
        <div className="flex items-center justify-between">
          <dt className="text-muted">Status</dt>
          <dd className="font-semibold text-ink">{doctor.status}</dd>
        </div>
        <div className="flex items-center justify-between">
          <dt className="text-muted">Created</dt>
          <dd className="font-semibold text-ink">
            {formatDateLong(doctor.createdAt)}
          </dd>
        </div>
      </dl>
    </article>
  );
}
