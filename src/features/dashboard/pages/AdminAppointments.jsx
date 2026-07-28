import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../DashboardLayout";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import { Select } from "../components/FormFields";
import { CheckIcon, EditIcon, RefreshIcon, TrashIcon } from "../../../components/icons";
import {
  cancelAdminAppointment,
  completeAdminAppointment,
  confirmAdminAppointment,
  listAdminAppointments,
} from "../api/adminAppointmentsApi";
import { listAdminDoctors } from "../api/adminDoctorsApi";
import { listAdminUsers } from "../api/adminUsersApi";
import {
  formatBookingDate,
  formatRelative,
  formatTime,
} from "../../../lib/format";

const STATUS_FILTERS = ["ALL", "PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"];

const STATUS_STYLES = {
  PENDING: "bg-amber-100 text-amber-700",
  CONFIRMED: "bg-brand/10 text-brand",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-600",
};

export default function AdminAppointments() {
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const initialStatus = searchParams.get("status") || "ALL";
  const [status, setStatus] = useState(initialStatus);
  const [doctorId, setDoctorId] = useState("");
  const [confirm, setConfirm] = useState(null);
  const [currentTime, setCurrentTime] = useState(() => Date.now());

  useEffect(() => {
    const intervalId = window.setInterval(() => setCurrentTime(Date.now()), 60_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const appointmentsQuery = useQuery({
    queryKey: ["admin", "appointments", { status, doctorId, page }],
    queryFn: () =>
      listAdminAppointments({
        status: status === "ALL" ? undefined : status,
        doctorId: doctorId || undefined,
        page,
        pageSize: 20,
      }),
    placeholderData: (prev) => prev,
  });

  const doctorsQuery = useQuery({
    queryKey: ["admin", "doctors", "options"],
    queryFn: () => listAdminDoctors({ pageSize: 100, status: "ACTIVE" }),
    staleTime: 60_000,
  });

  const usersQuery = useQuery({
    queryKey: ["admin", "users", "appointment-patients"],
    queryFn: () => listAdminUsers({ pageSize: 100 }),
    staleTime: 60_000,
  });

  const confirmMutation = useMutation({
    mutationFn: confirmAdminAppointment,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "appointments"] });
    },
  });
  const cancelMutation = useMutation({
    mutationFn: cancelAdminAppointment,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "appointments"] });
    },
  });
  const completeMutation = useMutation({
    mutationFn: completeAdminAppointment,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "appointments"] });
    },
    onError: (err) => {
      setConfirm((current) =>
        current?.kind === "complete"
          ? {
              ...current,
              error:
                err?.message ||
                "This appointment cannot be completed yet.",
            }
          : current,
      );
    },
  });

  const appointments = appointmentsQuery.data?.appointments ?? [];
  const total = appointmentsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 20));

  const doctorLookup = useMemo(() => {
    const map = new Map();
    for (const d of doctorsQuery.data?.doctors ?? []) map.set(d.id, d);
    return map;
  }, [doctorsQuery.data]);

  const patientLookup = useMemo(() => {
    const map = new Map();
    for (const user of usersQuery.data?.users ?? []) map.set(user.id, user);
    return map;
  }, [usersQuery.data]);

  const setStatusAndUrl = (s) => {
    setStatus(s);
    setPage(1);
    if (s === "ALL") {
      searchParams.delete("status");
    } else {
      searchParams.set("status", s);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <DashboardLayout
      title="Appointments"
      subtitle={`${total} total`}
      action={
        <button
          type="button"
          onClick={() => appointmentsQuery.refetch()}
          className="rounded-lg border border-line/30 bg-card p-2 text-body transition hover:bg-surface"
          aria-label="Refresh"
        >
          <RefreshIcon />
        </button>
      }
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-72">
          <Select
            value={doctorId}
            onChange={(e) => {
              setDoctorId(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All doctors</option>
            {doctorsQuery.data?.doctors?.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name}
              </option>
            ))}
          </Select>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusAndUrl(s)}
              className={
                "rounded-lg border px-3 py-1.5 text-xs font-semibold transition " +
                (status === s
                  ? "border-brand bg-brand text-white"
                  : "border-line/30 bg-card text-body hover:border-brand/40")
              }
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {appointmentsQuery.isError ? (
        <PageError error={appointmentsQuery.error} />
      ) : null}

      {appointmentsQuery.isLoading ? (
        <Loader />
      ) : appointments.length === 0 ? (
        <EmptyState
          title="No appointments"
          description="Try a different filter or date range."
        />
      ) : (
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
                {appointments.map((a) => {
                  const d = formatBookingDate(a.scheduledAt);
                  const appointmentTime = new Date(a.scheduledAt).getTime();
                  const canComplete =
                    Number.isFinite(appointmentTime) && appointmentTime <= currentTime;
                  const patient = patientLookup.get(
                    a.patient?.id || a.patientId || a.user?.id || a.userId,
                  );
                  const patientName =
                    a.patient?.name || a.user?.name || patient?.name || "Patient";
                  return (
                    <tr
                      key={a.id}
                      className="border-t border-line/15 transition hover:bg-surface/60"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">
                          {a.doctor?.name || doctorLookup.get(a.doctorId)?.name}
                        </p>
                        <p className="text-[11px] text-muted">
                          {a.doctor?.category?.name}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-body">
                        {d.weekday}, {d.month} {d.shortDate} • {formatTime(a.scheduledAt)}
                        {a.cancelledAt ? (
                          <p className="text-[11px] text-red-600">
                            Cancelled {formatRelative(a.cancelledAt)}
                            {a.cancelledBy ? ` by ${a.cancelledBy.toLowerCase()}` : ""}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                            (STATUS_STYLES[a.status] || "")
                          }
                        >
                          {a.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-body">
                        <p className="font-semibold text-ink">
                          {patientName}
                        </p>
                        {a.patientNotes ? (
                          <p className="mt-1 max-w-xs truncate text-xs text-body">
                            {a.patientNotes}
                          </p>
                        ) : null}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {a.status === "PENDING" ? (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirm({ kind: "confirm", appointment: a })
                              }
                              className="rounded-lg p-1.5 text-body transition hover:bg-emerald-50 hover:text-emerald-700"
                              title="Confirm"
                            >
                              <CheckIcon />
                            </button>
                          ) : null}
                          {a.status === "CONFIRMED" ? (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirm({ kind: "complete", appointment: a })
                              }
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
                          {a.status !== "CANCELLED" && a.status !== "COMPLETED" ? (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirm({ kind: "cancel", appointment: a })
                              }
                              className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                              title="Cancel"
                            >
                              <TrashIcon />
                            </button>
                          ) : null}
                          <Link
                            to={`/admin/appointments/${a.id}/record`}
                            className={
                              "rounded-lg p-1.5 transition " +
                              (a.status === "COMPLETED"
                                ? "text-body hover:bg-surface hover:text-ink"
                                : "text-muted hover:bg-surface hover:text-body")
                            }
                            title={
                              a.status === "COMPLETED"
                                ? "Medical record"
                                : `Medical record (appointment ${a.status})`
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
      )}

      {totalPages > 1 ? (
        <div className="mt-4 flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-line/30 bg-card px-3 py-1.5 text-xs font-semibold text-body transition hover:bg-surface disabled:opacity-50"
          >
            Prev
          </button>
          <span className="text-xs text-body">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-line/30 bg-card px-3 py-1.5 text-xs font-semibold text-body transition hover:bg-surface disabled:opacity-50"
          >
            Next
          </button>
        </div>
      ) : null}

      <ConfirmDialog
        open={confirm?.kind === "confirm"}
        title="Confirm appointment"
        message={`Confirm the appointment for ${confirm?.appointment?.doctor?.name}?`}
        confirmLabel="Confirm"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.appointment?.id;
          if (id) confirmMutation.mutate(id);
        }}
        busy={confirmMutation.isPending}
        tone="brand"
      />
      <ConfirmDialog
        open={confirm?.kind === "complete"}
        title="Mark as completed"
        message={`Mark the appointment for ${confirm?.appointment?.doctor?.name} as completed?`}
        confirmLabel="Mark complete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.appointment?.id;
          if (id) completeMutation.mutate(id);
        }}
        busy={completeMutation.isPending}
        tone="brand"
        error={confirm?.error}
      />
      <ConfirmDialog
        open={confirm?.kind === "cancel"}
        title="Cancel appointment"
        message={`Cancel the appointment for ${confirm?.appointment?.doctor?.name}? The slot will be released.`}
        confirmLabel="Cancel appointment"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.appointment?.id;
          if (id) cancelMutation.mutate(id);
        }}
        busy={cancelMutation.isPending}
      />
    </DashboardLayout>
  );
}
