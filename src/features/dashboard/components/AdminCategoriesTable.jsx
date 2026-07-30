import {
  EditIcon,
  ShieldBanIcon,
  TrashIcon,
} from "../../../components/icons";
import { formatDateLong } from "../../../lib/format";

export default function AdminCategoriesTable({
  categories,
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
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {categories.map((category) => (
              <tr
                key={category.id}
                className="border-t border-line/15 transition hover:bg-surface/60"
              >
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">{category.name}</p>
                  <p className="text-[11px] text-muted">{category.id}</p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={
                      "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                      (category.status === "ACTIVE"
                        ? "bg-emerald-100 text-emerald-700"
                        : "bg-red-50 text-red-600")
                    }
                  >
                    {category.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-body">
                  {formatDateLong(category.createdAt)}
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => onEdit(category)}
                      className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink"
                    >
                      <EditIcon />
                    </button>
                    {category.status === "ACTIVE" ? (
                      <button
                        type="button"
                        onClick={() => onDeactivate(category)}
                        className="rounded-lg p-1.5 text-body transition hover:bg-amber-50 hover:text-amber-600"
                        title="Deactivate"
                        aria-label="Deactivate"
                      >
                        <ShieldBanIcon />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() => onDelete(category)}
                      className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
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
