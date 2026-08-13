import {
  PlusIcon,
  TrashIcon,
} from "../../../components/icons";
import Loader from "../../../components/ui/Loader";
import {
  formatBookingDate,
  formatTime,
} from "../../../lib/format";
import EmptyState from "./EmptyState";
import RefreshButton from "./RefreshButton";

const STATUS_STYLES = {
  AVAILABLE: "bg-emerald-100 text-emerald-700",
  BOOKED: "bg-amber-100 text-amber-700",
  BLOCKED: "bg-red-50 text-red-600",
};

export default function AdminDoctorSlots({
  slots,
  isLoading,
  onRefresh,
  onCreate,
  onDelete,
}) {
  return (
    <article className="mt-6 rounded-2xl border border-line/25 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
            Availability
          </p>
          <h2 className="mt-1 text-lg font-bold text-ink">Slots</h2>
        </div>
        <div className="flex items-center gap-2">
          <RefreshButton onClick={onRefresh} />
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex items-center gap-1 rounded-xl bg-brand px-3 py-1.5 text-xs font-bold text-on-brand"
          >
            <PlusIcon />
            Add slot
          </button>
        </div>
      </div>

      {isLoading ? (
        <Loader />
      ) : slots.length === 0 ? (
        <EmptyState
          title="No slots"
          description="Add available time windows patients can book."
        />
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
              <tr>
                <th className="py-2 pr-3">Date</th>
                <th className="py-2 pr-3">Time</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {slots.map((slot) => {
                const date = formatBookingDate(slot.startsAt);
                return (
                  <tr key={slot.id} className="border-t border-line/15">
                    <td className="py-2 pr-3 text-body">
                      {date.weekday}, {date.month} {date.shortDate}
                    </td>
                    <td className="py-2 pr-3 text-body">
                      {formatTime(slot.startsAt)} – {formatTime(slot.endsAt)}
                    </td>
                    <td className="py-2 pr-3">
                      <span
                        className={
                          "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                          (STATUS_STYLES[slot.status] || "")
                        }
                      >
                        {slot.status}
                      </span>
                    </td>
                    <td className="py-2 pr-3 text-right">
                      {slot.status === "AVAILABLE" ? (
                        <button
                          type="button"
                          onClick={() => onDelete(slot)}
                          className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                        >
                          <TrashIcon />
                        </button>
                      ) : (
                        <span className="text-[11px] text-muted">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </article>
  );
}
