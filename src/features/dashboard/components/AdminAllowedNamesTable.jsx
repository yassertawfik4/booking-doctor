import {
  EditIcon,
  ShieldBanIcon,
  TrashIcon,
} from "../../../components/icons";
import { formatDateLong } from "../../../lib/format";

const STATUS_STYLES = {
  ACTIVE: "bg-emerald-100 text-emerald-700",
  USED: "bg-slate-200 text-slate-700",
  DEACTIVATED: "bg-red-50 text-red-600",
};

export default function AdminAllowedNamesTable({
  allowedNames,
  onEdit,
  onDeactivate,
  onDelete,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-surface text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
            <tr>
              <th className="px-4 py-3">Full name</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Used by</th>
              <th className="px-4 py-3">Added</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {allowedNames.map((entry) => (
              <tr
                key={entry.id}
                className="border-t border-line/15 transition hover:bg-surface/60"
              >
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{entry.name}</p>
                  <p className="text-[11px] text-muted">{entry.id}</p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                      (STATUS_STYLES[entry.status] ?? STATUS_STYLES.DEACTIVATED)
                    }
                  >
                    {entry.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-body">
                  {entry.usedByEmail ? (
                    <>
                      <p className="text-ink">{entry.usedByEmail}</p>
                      {entry.usedAt ? (
                        <p className="text-[11px] text-muted">
                          {formatDateLong(entry.usedAt)}
                        </p>
                      ) : null}
                    </>
                  ) : (
                    <span className="text-muted">—</span>
                  )}
                </td>
                <td className="px-4 py-3 text-body">
                  {formatDateLong(entry.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(entry)}
                      className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink"
                      title="Edit"
                      aria-label="Edit"
                    >
                      <EditIcon />
                    </button>
                    {entry.status === "ACTIVE" ? (
                      <button
                        type="button"
                        onClick={() => onDeactivate(entry)}
                        className="rounded-lg p-1.5 text-body transition hover:bg-amber-50 hover:text-amber-600"
                        title="Deactivate"
                        aria-label="Deactivate"
                      >
                        <ShieldBanIcon />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onDelete(entry)}
                      className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                      title="Delete"
                      aria-label="Delete"
                    >
                      <TrashIcon />
                    </button>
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
