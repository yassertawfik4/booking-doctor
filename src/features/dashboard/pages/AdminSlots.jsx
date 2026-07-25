import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../DashboardLayout";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import { Select } from "../components/FormFields";
import { RefreshIcon, ShieldIcon, TrashIcon } from "../../../components/icons";
import {
  blockAdminSlot,
  deleteAdminSlot,
  listAdminSlots,
} from "../api/adminSlotsApi";
import { listAdminDoctors } from "../api/adminDoctorsApi";
import {
  formatBookingDate,
  formatTime,
} from "../../../lib/format";

const STATUS_FILTERS = ["ALL", "AVAILABLE", "BOOKED", "BLOCKED"];

const STATUS_STYLES = {
  AVAILABLE: "bg-emerald-100 text-emerald-700",
  BOOKED: "bg-amber-100 text-amber-700",
  BLOCKED: "bg-red-50 text-red-600",
};

export default function AdminSlots() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const [doctorId, setDoctorId] = useState("");
  const [confirm, setConfirm] = useState(null);

  const slotsQuery = useQuery({
    queryKey: ["admin", "slots", { status, doctorId, page }],
    queryFn: () =>
      listAdminSlots({
        status: status === "ALL" ? undefined : status,
        doctorId: doctorId || undefined,
        page,
        pageSize: 25,
      }),
    placeholderData: (prev) => prev,
  });

  const doctorsQuery = useQuery({
    queryKey: ["admin", "doctors", "options"],
    queryFn: () => listAdminDoctors({ pageSize: 100, status: "ACTIVE" }),
    staleTime: 60_000,
  });

  const blockMutation = useMutation({
    mutationFn: blockAdminSlot,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "slots"] });
    },
  });
  const deleteMutation = useMutation({
    mutationFn: deleteAdminSlot,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "slots"] });
    },
  });

  const slots = slotsQuery.data?.slots ?? [];
  const doctorLookup = useMemo(() => {
    const map = new Map();
    for (const d of doctorsQuery.data?.doctors ?? []) {
      map.set(d.id, d);
    }
    return map;
  }, [doctorsQuery.data]);

  const total = slotsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 25));

  return (
    <DashboardLayout
      title="Slots"
      subtitle={`${total} total`}
      action={
        <button
          type="button"
          onClick={() => slotsQuery.refetch()}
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
              onClick={() => {
                setStatus(s);
                setPage(1);
              }}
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

      {slotsQuery.isError ? <PageError error={slotsQuery.error} /> : null}

      {slotsQuery.isLoading ? (
        <Loader />
      ) : slots.length === 0 ? (
        <EmptyState title="No slots" description="Try a different filter." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-surface text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">When</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {slots.map((s) => {
                  const d = formatBookingDate(s.startsAt);
                  const doc = doctorLookup.get(s.doctorId);
                  return (
                    <tr
                      key={s.id}
                      className="border-t border-line/15 transition hover:bg-surface/60"
                    >
                      <td className="px-4 py-3">
                        <p className="font-semibold text-ink">
                          {doc?.name || s.doctorId}
                        </p>
                        <p className="text-[11px] text-muted">
                          {doc?.category?.name || "—"}
                        </p>
                      </td>
                      <td className="px-4 py-3 text-body">
                        {d.weekday}, {d.month} {d.shortDate} •{" "}
                        {formatTime(s.startsAt)} – {formatTime(s.endsAt)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={
                            "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                            (STATUS_STYLES[s.status] || "")
                          }
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-1">
                          {s.status === "AVAILABLE" ? (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirm({ kind: "block", slot: s })
                              }
                              className="rounded-lg p-1.5 text-body transition hover:bg-amber-50 hover:text-amber-600"
                              title="Block"
                            >
                              <ShieldIcon />
                            </button>
                          ) : null}
                          {s.status !== "BOOKED" ? (
                            <button
                              type="button"
                              onClick={() =>
                                setConfirm({ kind: "delete", slot: s })
                              }
                              className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                              title="Delete"
                            >
                              <TrashIcon />
                            </button>
                          ) : null}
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
        open={confirm?.kind === "block"}
        title="Block slot"
        message={`Block the slot at ${formatTime(confirm?.slot?.startsAt)}? Patients won't be able to book it.`}
        confirmLabel="Block"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.slot?.id;
          if (id) blockMutation.mutate(id);
        }}
        busy={blockMutation.isPending}
      />
      <ConfirmDialog
        open={confirm?.kind === "delete"}
        title="Delete slot"
        message={`Delete the slot at ${formatTime(confirm?.slot?.startsAt)}? Only AVAILABLE slots can be deleted.`}
        confirmLabel="Delete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.slot?.id;
          if (id) deleteMutation.mutate(id);
        }}
        busy={deleteMutation.isPending}
      />
    </DashboardLayout>
  );
}
