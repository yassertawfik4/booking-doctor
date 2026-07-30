import { Link } from "react-router-dom";
import {
  CheckIcon,
  EditIcon,
  TrashIcon,
} from "../../../components/icons";
import {
  formatBookingDate,
  formatRelative,
  formatTime,
} from "../../../lib/format";

const STATUS_STYLES = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-brand/10 text-brand",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-600",
};

export default function AdminAppointmentsTable({
  appointments,
  doctorLookup,
  patientLookup,
  currentTime,
  onConfirm,
  onComplete,
  onCancel,
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-surface text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
            <tr>
              <th className="px-4 py-3">Doctor</th>
              <th className="px-4 py-3">When</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Patient</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {appointments.map((appointment) => {
              const date = formatBookingDate(appointment.scheduledAt);
              const appointmentTime = new Date(
                appointment.scheduledAt,
              ).getTime();
              const canComplete =
                Number.isFinite(appointmentTime) &&
                appointmentTime <= currentTime;
              const patient = patientLookup.get(
                appointment.patient?.id ||
                  appointment.patientId ||
                  appointment.user?.id ||
                  appointment.userId,
              );
              const patientName =
                appointment.patient?.name ||
                appointment.user?.name ||
                patient?.name ||
                "Patient";

              return (
                <tr
                  key={appointment.id}
                  className="border-t border-line/15 transition hover:bg-surface/60"
                >
                  <td className="px-4 py-3">
                    <p className="font-semibold text-ink">
                      {appointment.doctor?.name ||
                        doctorLookup.get(appointment.doctorId)?.name}
                    </p>
                    <p className="text-[11px] text-muted">
                      {appointment.doctor?.category?.name}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-body">
                    {date.weekday}, {date.month} {date.shortDate} •{" "}
                    {formatTime(appointment.scheduledAt)}
                    {appointment.cancelledAt ? (
                      <p className="text-[11px] text-red-600">
                        Cancelled {formatRelative(appointment.cancelledAt)}
                        {appointment.cancelledBy
                          ? ` by ${appointment.cancelledBy.toLowerCase()}`
                          : ""}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                        (STATUS_STYLES[appointment.status] || "")
                      }
                    >
                      {appointment.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-body">
                    <p className="font-semibold text-ink">{patientName}</p>
                    {appointment.patientNotes ? (
                      <p className="mt-1 max-w-xs truncate text-xs text-body">
                        {appointment.patientNotes}
                      </p>
                    ) : null}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {appointment.status === "PENDING" ? (
                        <button
                          type="button"
                          onClick={() => onConfirm(appointment)}
                          className="rounded-lg p-1.5 text-body transition hover:bg-emerald-50 hover:text-emerald-700"
                          title="Confirm"
                        >
                          <CheckIcon />
                        </button>
                      ) : null}
                      {appointment.status === "CONFIRMED" ? (
                        <button
                          type="button"
                          onClick={() => onComplete(appointment)}
                          disabled={!canComplete}
                          className="rounded-lg p-1.5 text-body transition hover:bg-emerald-50 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent disabled:hover:text-body"
                          title={
                            canComplete
                              ? "Mark complete"
                              : "Available after the appointment time"
                          }
                        >
                          <CheckIcon />
                        </button>
                      ) : null}
                      {appointment.status !== "CANCELLED" &&
                      appointment.status !== "COMPLETED" ? (
                        <button
                          type="button"
                          onClick={() => onCancel(appointment)}
                          className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                          title="Cancel"
                        >
                          <TrashIcon />
                        </button>
                      ) : null}
                      <Link
                        to={`/admin/appointments/${appointment.id}/record`}
                        className={
                          "rounded-lg p-1.5 transition " +
                          (appointment.status === "COMPLETED"
                            ? "text-body hover:bg-surface hover:text-ink"
                            : "text-muted hover:bg-surface hover:text-body")
                        }
                        title={
                          appointment.status === "COMPLETED"
                            ? "Medical record"
                            : `Medical record (appointment ${appointment.status})`
                        }
                      >
                        <EditIcon />
                      </Link>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
