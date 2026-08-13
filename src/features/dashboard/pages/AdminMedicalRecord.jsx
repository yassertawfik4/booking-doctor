import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import MedicalRecordForm from "../components/MedicalRecordForm";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import {
  ArrowLeftIcon,
  InfoIcon,
} from "../../../components/icons";
import {
  createAdminMedicalRecord,
  getAdminMedicalRecord,
  updateAdminMedicalRecord,
} from "../api/adminMedicalRecordsApi";
import { getAdminAppointment } from "../api/adminAppointmentsApi";
import { formatDateLong } from "../../../lib/format";
import { getUserErrorMessage } from "../../../lib/notifications";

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
    meta: {
      successMessage: "Medical record saved.",
      errorMessage: "We couldn't save the medical record. Please try again.",
    },
    onSuccess: () => {
      setEditing(false);
      setFormError("");
      queryClient.invalidateQueries({
        queryKey: ["admin", "medical-record", appointmentId],
      });
    },
    onError: (err) => {
      setFormError(
        getUserErrorMessage(
          err,
          "We couldn't save the medical record. Please try again.",
        ),
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: (payload) => updateAdminMedicalRecord(appointmentId, payload),
    meta: {
      successMessage: "Medical record updated.",
      errorMessage: "We couldn't update the medical record. Please try again.",
    },
    onSuccess: () => {
      setEditing(false);
      setFormError("");
      queryClient.invalidateQueries({
        queryKey: ["admin", "medical-record", appointmentId],
      });
    },
    onError: (err) =>
      setFormError(
        getUserErrorMessage(
          err,
          "We couldn't update the medical record. Please try again.",
        ),
      ),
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
            className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-bold text-on-brand"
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
        <MedicalRecordForm
          form={form}
          readOnly={readOnly}
          cannotCreate={cannotCreate}
          hasRecord={!!record}
          isNew={isNew}
          error={formError}
          isPending={
            createMutation.isPending || updateMutation.isPending
          }
          onChange={setForm}
          onUpdateUrl={updateUrl}
          onRemoveUrl={removeUrlField}
          onAddUrl={addUrlField}
          onCancel={() => {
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
          onSubmit={handleSubmit}
        />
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
