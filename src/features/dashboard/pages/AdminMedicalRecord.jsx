import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../DashboardLayout";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import { Field, Textarea } from "../components/FormFields";
import {
  ArrowLeftIcon,
  InfoIcon,
  LinkIcon,
  PlusIcon,
  TrashIcon,
} from "../../../components/icons";
import {
  createAdminMedicalRecord,
  getAdminMedicalRecord,
  updateAdminMedicalRecord,
} from "../api/adminMedicalRecordsApi";
import { getAdminAppointment } from "../api/adminAppointmentsApi";
import { formatDateLong } from "../../../lib/format";

function emptyForm() {
  return { notes: "", attachmentUrls: [""] };
}

const STATUS_HINTS = {
  PENDING: "This appointment is still pending. Complete it first before adding a medical record.",
  CONFIRMED: "This appointment is confirmed. Complete it first before adding a medical record.",
  CANCELLED: "This appointment was cancelled. Medical records cannot be added to cancelled appointments.",
};

export default function AdminMedicalRecord() {
  const { appointmentId } = useParams();
  const queryClient = useQueryClient();
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [editing, setEditing] = useState(false);

  const appointmentQuery = useQuery({
    queryKey: ["admin", "appointment", appointmentId],
    queryFn: () => getAdminAppointment(appointmentId),
    enabled: !!appointmentId,
    retry: (count, err) => (err?.isNotFound() ? false : count < 1),
  });

  const recordQuery = useQuery({
    queryKey: ["admin", "medical-record", appointmentId],
    queryFn: () => getAdminMedicalRecord(appointmentId),
    enabled: !!appointmentId,
    retry: (count, err) => {
      if (err?.isNotFound()) return false;
      if (err?.statusCode === 409) return false;
      return count < 1;
    },
  });

  const initRef = useRef(false);
  useEffect(() => {
    if (!recordQuery.data || initRef.current) return;
    initRef.current = true;
    setForm({
      notes: recordQuery.data.notes || "",
      attachmentUrls:
        recordQuery.data.attachmentUrls?.length > 0
          ? recordQuery.data.attachmentUrls
          : [""],
    });
  }, [recordQuery.data]);

  const createMutation = useMutation({
    mutationFn: (payload) => createAdminMedicalRecord(appointmentId, payload),
    onSuccess: () => {
      setEditing(false);
      setFormError("");
      queryClient.invalidateQueries({
        queryKey: ["admin", "medical-record", appointmentId],
      });
    },
    onError: (err) => {
      setFormError(err?.message || "Failed to save.");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload) => updateAdminMedicalRecord(appointmentId, payload),
    onSuccess: () => {
      setEditing(false);
      setFormError("");
      queryClient.invalidateQueries({
        queryKey: ["admin", "medical-record", appointmentId],
      });
    },
    onError: (err) => setFormError(err?.message || "Failed to save."),
  });

  const appointment = appointmentQuery.data;
  const appointmentStatus = appointment?.status;
  const patientName =
    appointment?.patient?.name ||
    appointment?.user?.name ||
    appointment?.patientName ||
    "Patient";
  const record = recordQuery.data;
  const isNew =
    recordQuery.data === null ||
    (recordQuery.isError && recordQuery.error?.isNotFound());
  const isNotCompleted = appointmentStatus && appointmentStatus !== "COMPLETED";
  const readOnly = !!record && !editing;
  const hasExistingRecord = !!record && !recordQuery.error;
  const cannotCreate = isNotCompleted && !hasExistingRecord;

  if (appointmentQuery.isLoading) {
    return (
      <DashboardLayout title="Medical record">
        <Loader />
      </DashboardLayout>
    );
  }

  if (appointmentQuery.isError && !appointmentQuery.error?.isNotFound()) {
    return (
      <DashboardLayout title="Medical record">
        <PageError error={appointmentQuery.error} />
      </DashboardLayout>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    if (isNotCompleted) {
      setFormError("Medical records can only be added to COMPLETED appointments.");
      return;
    }
    const urls = form.attachmentUrls
      .map((u) => u.trim())
      .filter(Boolean);
    if (!form.notes?.trim() && urls.length === 0) {
      setFormError("Provide notes or at least one attachment URL.");
      return;
    }
    const payload = {
      notes: form.notes?.trim() || null,
      attachmentUrls: urls,
    };
    if (isNew) {
      createMutation.mutate(payload);
    } else {
      updateMutation.mutate(payload);
    }
  };

  const addUrlField = () => {
    setForm((f) => ({ ...f, attachmentUrls: [...f.attachmentUrls, ""] }));
  };
  const removeUrlField = (index) => {
    setForm((f) => ({
      ...f,
      attachmentUrls: f.attachmentUrls.filter((_, i) => i !== index),
    }));
  };
  const updateUrl = (index, value) => {
    setForm((f) => ({
      ...f,
      attachmentUrls: f.attachmentUrls.map((u, i) => (i === index ? value : u)),
    }));
  };

  return (
    <DashboardLayout
      title={isNew ? "New medical record" : "Medical record"}
      subtitle={`Appointment ${appointmentId}`}
      action={
        record && !editing && !cannotCreate ? (
          <button
            type="button"
            onClick={() => setEditing(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-bold text-white"
          >
            Edit
          </button>
        ) : null
      }
    >
      <Link
        to="/admin/appointments"
        className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-body transition hover:text-brand"
      >
        <ArrowLeftIcon />
        Back to appointments
      </Link>

      {appointment ? (
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-line/25 bg-card p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Patient
            </p>
            <p className="mt-1 text-sm font-bold text-ink">
              {patientName}
            </p>
          </div>
          <div className="rounded-2xl border border-line/25 bg-card p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Doctor
            </p>
            <p className="mt-1 text-sm font-bold text-ink">
              {appointment.doctor?.name}
            </p>
          </div>
          <div className="rounded-2xl border border-line/25 bg-card p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Scheduled
            </p>
            <p className="mt-1 text-sm font-bold text-ink">
              {formatDateLong(appointment.scheduledAt)}
            </p>
          </div>
          <div className="rounded-2xl border border-line/25 bg-card p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
              Status
            </p>
            <p className="mt-1">
              <span
                className={
                  "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                  (appointmentStatus === "COMPLETED"
                    ? "bg-emerald-100 text-emerald-700"
                    : appointmentStatus === "CANCELLED"
                      ? "bg-red-50 text-red-600"
                      : "bg-amber-100 text-amber-700")
                }
              >
                {appointmentStatus}
              </span>
            </p>
          </div>
        </div>
      ) : null}

      {isNotCompleted && !hasExistingRecord ? (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <span className="mt-0.5 text-amber-600">
            <InfoIcon />
          </span>
          <div>
            <p className="text-sm font-bold text-amber-800">
              Appointment not completed yet
            </p>
            <p className="mt-1 text-xs leading-5 text-amber-700">
              {STATUS_HINTS[appointmentStatus] ||
                `Appointment status is "${appointmentStatus}". A medical record can only be added after the appointment is marked COMPLETED.`}
            </p>
            {appointmentStatus === "CONFIRMED" ? (
              <Link
                to="/admin/appointments"
                className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-amber-800 underline"
              >
                Mark as completed
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}

      {appointmentStatus === "CANCELLED" && !hasExistingRecord ? (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-4">
          <span className="mt-0.5 text-red-600">
            <InfoIcon />
          </span>
          <div>
            <p className="text-sm font-bold text-red-800">
              Appointment cancelled
            </p>
            <p className="mt-1 text-xs leading-5 text-red-700">
              Medical records cannot be added to cancelled appointments.
            </p>
          </div>
        </div>
      ) : null}

      {recordQuery.isError && !recordQuery.error?.isNotFound() && !recordQuery.error?.isConflict() ? (
        <PageError error={recordQuery.error} />
      ) : null}

      {recordQuery.isLoading ? (
        <Loader />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-2xl border border-line/25 bg-card p-5 shadow-sm"
        >
          <Field
            label="Clinical notes"
            hint={readOnly ? "" : "Up to 10,000 characters"}
          >
            <Textarea
              rows={8}
              disabled={readOnly}
              value={form.notes}
              onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
              placeholder="Diagnosis, treatment plan, observations…"
            />
          </Field>

          <div>
            <p className="mb-2 text-xs font-semibold tracking-[0.05em] text-body uppercase">
              Attachments
            </p>
            <div className="space-y-2">
              {form.attachmentUrls.map((url, i) => (
                <div key={i} className="flex items-center gap-2">
                  <span className="text-muted">
                    <LinkIcon className="size-4" />
                  </span>
                  <input
                    type="url"
                    disabled={readOnly}
                    value={url}
                    onChange={(e) => updateUrl(i, e.target.value)}
                    placeholder="https://example.com/lab-result.pdf"
                    className="flex-1 rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-brand disabled:bg-surface"
                  />
                  {!readOnly ? (
                    <button
                      type="button"
                      onClick={() => removeUrlField(i)}
                      className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                      aria-label="Remove"
                    >
                      <TrashIcon />
                    </button>
                  ) : null}
                </div>
              ))}
              {!readOnly ? (
                <button
                  type="button"
                  onClick={addUrlField}
                  className="inline-flex items-center gap-1 rounded-lg border border-line/30 bg-card px-3 py-1.5 text-xs font-semibold text-body transition hover:bg-gray-50"
                >
                  <PlusIcon />
                  Add URL
                </button>
              ) : null}
            </div>
          </div>

          {formError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
              {formError}
            </p>
          ) : null}

          {!readOnly && !cannotCreate ? (
            <div className="flex items-center justify-end gap-2">
              {record ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditing(false);
                    setFormError("");
                    if (record) {
                      setForm({
                        notes: record.notes || "",
                        attachmentUrls:
                          record.attachmentUrls?.length > 0
                            ? record.attachmentUrls
                            : [""],
                      });
                    }
                  }}
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface"
                >
                  Cancel
                </button>
              ) : null}
              <button
                type="submit"
                disabled={createMutation.isPending || updateMutation.isPending}
                className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
              >
                {createMutation.isPending || updateMutation.isPending
                  ? "Saving…"
                  : isNew
                    ? "Create record"
                    : "Save changes"}
              </button>
            </div>
          ) : null}
        </form>
      )}

      {cannotCreate && readOnly ? (
        <div className="mt-4 rounded-2xl border border-amber-200 bg-amber-50 p-4">
          <p className="text-sm font-bold text-amber-800">
            Cannot create new records for this appointment.
          </p>
          <p className="mt-1 text-xs text-amber-700">
            Only completed appointments allow medical records. The existing record is shown above in read-only mode.
          </p>
        </div>
      ) : null}
    </DashboardLayout>
  );
}
