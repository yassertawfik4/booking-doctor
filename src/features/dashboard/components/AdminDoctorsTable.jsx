import {
  EditIcon,
  MapPinIcon,
  ShieldBanIcon,
  ShieldCheckIcon,
} from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { formatDateLong } from "../../../lib/format";

export default function AdminDoctorsTable({
  doctors,
  onManage,
  onDeactivate,
  onActivate,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-surface text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
            <tr>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">Category</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Services</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map((doctor) => (
              <tr
                key={doctor.id}
                className="border-t border-line/15 transition hover:bg-surface/60"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <ImageOrFallback
                      src={doctor.imageUrl}
                      name={doctor.name}
                      alt=""
                      className="size-9 rounded-full border border-line/20 object-cover"
                      fallbackClassName="size-9 rounded-full border border-line/20 text-xs"
                    />
                    <div>
                      <p className="font-semibold text-ink">{doctor.name}</p>
                      <p className="text-[11px] text-muted">{doctor.id}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-body">
                  {doctor.category?.name || "—"}
                </td>
                <td className="max-w-60 px-4 py-3 text-body">
                  {doctor.location?.address ? (
                    <span className="flex items-start gap-1.5">
                      <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-brand" />
                      <span className="line-clamp-2 text-xs leading-5">
                        {doctor.location.address}
                      </span>
                    </span>
                  ) : doctor.location?.googleMapsUrl ? (
                    <span className="text-xs text-brand">Map pin added</span>
                  ) : (
                    <span className="text-xs text-muted">Not added</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                      (doctor.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-50 text-red-600")
                    }
                  >
                    {doctor.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-body">
                  {doctor.serviceCount ?? doctor.services?.length ?? 0}
                </td>
                <td className="px-4 py-3 text-body">
                  {formatDateLong(doctor.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onManage(doctor)}
                      className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink"
                      title="Manage services & offers"
                    >
                      <EditIcon />
                    </button>
                    {doctor.status === "ACTIVE" ? (
                      <button
                        type="button"
                        onClick={() => onDeactivate(doctor)}
                        className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                        title="Deactivate"
                      >
                        <ShieldBanIcon />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onActivate(doctor)}
                        className="rounded-lg p-1.5 text-body transition hover:bg-emerald-50 hover:text-emerald-700"
                        title="Activate"
                      >
                        <ShieldCheckIcon />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
