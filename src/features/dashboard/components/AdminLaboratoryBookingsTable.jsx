import {
  CheckIcon,
  FlaskIcon,
  MapPinIcon,
  PhoneIcon,
  TrashIcon,
  EditIcon,
} from "../../../components/icons";
import { Link } from "react-router-dom";
import { formatDateLong, formatPrice } from "../../../lib/format";

const STATUS_STYLES = {
  CONFIRMED: "bg-brand/10 text-brand",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-600",
};

export default function AdminLaboratoryBookingsTable({
  bookings,
  onComplete,
  onCancel,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-[980px] w-full text-sm">
          <thead className="bg-surface text-left text-[11px] font-bold tracking-[0.08em] text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3">Laboratory & service</th>
              <th className="px-4 py-3">Visit</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Notes</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr
                key={booking.id}
                className="border-t border-line/15 align-top transition hover:bg-surface/60"
              >
                <td className="px-4 py-3">
                  <p className="font-semibold text-ink">
                    {booking.user?.name || "Patient"}
                  </p>
                  <a
                    href={`mailto:${booking.user?.email}`}
                    className="mt-0.5 block text-[11px] text-muted hover:text-brand"
                  >
                    {booking.user?.email || "No email"}
                  </a>
                  {booking.user?.phoneNumber ? (
                    <a
                      href={`tel:${booking.user.phoneNumber}`}
                      className="mt-1 flex items-center gap-1 text-[11px] text-body hover:text-brand"
                    >
                      <PhoneIcon /> {booking.user.phoneNumber}
                    </a>
                  ) : (
                    <p className="mt-1 text-[11px] text-muted">No phone number</p>
                  )}
                </td>
                <td className="px-4 py-3">
                  <p className="flex items-center gap-2 font-semibold text-ink">
                    <span className="text-brand"><FlaskIcon className="size-4" /></span>
                    {booking.laboratory?.name}
                  </p>
                  <p className="mt-1 text-xs text-body">{booking.service?.name}</p>
                  <p className="mt-1 text-[11px] font-semibold text-brand">
                    {formatPrice(booking.service?.price, { whole: true })}
                  </p>
                </td>
                <td className="px-4 py-3 text-body">
                  <p className="font-semibold text-ink">
                    {formatDateLong(booking.reservationDate)}
                  </p>
                  <p className="mt-1 text-xs font-bold text-brand">
                    Queue #{booking.queueNumber}
                  </p>
                  <p className="mt-1 flex max-w-56 items-start gap-1 text-[11px] text-muted">
                    <MapPinIcon className="mt-0.5 size-3.5 shrink-0" />
                    <span className="line-clamp-2">
                      {[booking.laboratory?.area, booking.laboratory?.city]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </p>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${STATUS_STYLES[booking.status] || ""}`}
                  >
                    {booking.status}
                  </span>
                </td>
                <td className="max-w-56 px-4 py-3 text-xs leading-5 text-body">
                  <span className="line-clamp-3">{booking.notes || "—"}</span>
                </td>
                <td className="px-4 py-3 text-right">
                  {booking.status === "CONFIRMED" ? (
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onComplete(booking)}
                        className="rounded-lg p-1.5 text-body transition hover:bg-emerald-50 hover:text-emerald-700"
                        title="Mark completed"
                      >
                        <CheckIcon />
                      </button>
                      <button
                        type="button"
                        onClick={() => onCancel(booking)}
                        className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                        title="Cancel reservation"
                      >
                        <TrashIcon />
                      </button>
                      <Link
                        to={`/admin/laboratory-bookings/${booking.id}/record`}
                        className="rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-body"
                        title="Laboratory medical record"
                      >
                        <EditIcon />
                      </Link>
                    </div>
                  ) : (
                    <Link
                      to={`/admin/laboratory-bookings/${booking.id}/record`}
                      className="inline-flex rounded-lg p-1.5 text-muted transition hover:bg-surface hover:text-body"
                      title="Laboratory medical record"
                    >
                      <EditIcon />
                    </Link>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
