import {
  EditIcon,
  FlaskIcon,
  MapPinIcon,
  ShieldBanIcon,
  ShieldCheckIcon,
  StarFillIcon,
} from "../../../components/icons";
import { formatDateLong } from "../../../lib/format";
import LaboratoryMark from "../../laboratories/components/LaboratoryMark";

export default function AdminLaboratoriesTable({
  laboratories,
  onManage,
  onDeactivate,
  onActivate,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-surface text-left text-[11px] font-bold tracking-[0.08em] text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Laboratory</th>
              <th className="px-4 py-3">Location</th>
              <th className="px-4 py-3">Rating</th>
              <th className="px-4 py-3">Services</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {laboratories.map((laboratory) => (
              <tr
                key={laboratory.id}
                className="border-t border-line/15 transition hover:bg-surface/60"
              >
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <LaboratoryMark
                      laboratory={laboratory}
                      compact
                      className="size-10 shrink-0 rounded-xl"
                    />
                    <div className="min-w-40">
                      <p className="font-semibold text-ink">{laboratory.name}</p>
                      <p className="text-[11px] text-muted">{laboratory.phone}</p>
                    </div>
                  </div>
                </td>
                <td className="max-w-64 px-4 py-3 text-body">
                  <span className="flex items-start gap-1.5">
                    <MapPinIcon className="mt-0.5 size-3.5 shrink-0 text-brand" />
                    <span className="line-clamp-2 text-xs leading-5">
                      {laboratory.area}, {laboratory.city}
                    </span>
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className="inline-flex items-center gap-1 text-body">
                    <StarFillIcon className="size-3.5" />
                    <strong className="text-ink">{laboratory.rating.toFixed(1)}</strong>
                    <span className="text-xs text-muted">({laboratory.reviewCount})</span>
                  </span>
                </td>
                <td className="px-4 py-3 text-body">
                  <span className="inline-flex items-center gap-1.5">
                    <FlaskIcon className="size-3.5 text-brand" />
                    {laboratory.services?.length ?? 0}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${laboratory.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" : "bg-red-50 text-red-600"}`}>
                    {laboratory.status}
                  </span>
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-body">
                  {formatDateLong(laboratory.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onManage(laboratory)}
                      className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink"
                      title="Manage laboratory and tests"
                      aria-label={`Manage ${laboratory.name}`}
                    >
                      <EditIcon />
                    </button>
                    {laboratory.status === "ACTIVE" ? (
                      <button
                        type="button"
                        onClick={() => onDeactivate(laboratory)}
                        className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                        title="Deactivate"
                        aria-label={`Deactivate ${laboratory.name}`}
                      >
                        <ShieldBanIcon />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onActivate(laboratory)}
                        className="rounded-lg p-1.5 text-body transition hover:bg-emerald-50 hover:text-emerald-700"
                        title="Activate"
                        aria-label={`Activate ${laboratory.name}`}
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
