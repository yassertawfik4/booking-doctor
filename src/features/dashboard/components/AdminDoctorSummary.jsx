import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { formatDateLong } from "../../../lib/format";

export default function AdminDoctorSummary({ doctor }) {
  return (
    <article className="rounded-2xl border border-line/25 bg-card p-5 shadow-sm lg:col-span-1">
      <div className="flex items-center gap-4">
        <ImageOrFallback
          src={doctor.imageUrl}
          name={doctor.name}
          alt=""
          className="size-16 rounded-full border border-line/20 object-cover"
          fallbackClassName="size-16 rounded-full border border-line/20 text-xl"
        />
        <div>
          <p className="text-base font-bold text-ink">{doctor.name}</p>
          <p className="text-xs text-muted">{doctor.category?.name}</p>
        </div>
      </div>
      {doctor.bio ? (
        <p className="mt-4 text-sm leading-6 text-body">{doctor.bio}</p>
      ) : (
        <p className="mt-4 text-sm italic text-muted">No bio yet.</p>
      )}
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
