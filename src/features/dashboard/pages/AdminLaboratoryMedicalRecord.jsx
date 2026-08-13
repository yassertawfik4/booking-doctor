import { useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import MedicalRecordForm from "../components/MedicalRecordForm";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import { ArrowLeftIcon, InfoIcon } from "../../../components/icons";
import { formatDateLong } from "../../../lib/format";
import { getUserErrorMessage } from "../../../lib/notifications";
import {
  createAdminLaboratoryMedicalRecord,
  getAdminLaboratoryBooking,
  getAdminLaboratoryMedicalRecord,
  updateAdminLaboratoryMedicalRecord,
  uploadLaboratoryMedicalRecordImage,
} from "../api/adminLaboratoryBookingsApi";

const emptyForm = () => ({ notes: "", attachmentUrls: [""] });

export default function AdminLaboratoryMedicalRecord() {
  const { laboratoryBookingId } = useParams();
  const queryClient = useQueryClient();
  const initialised = useRef(false);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [editing, setEditing] = useState(false);

  const bookingQuery = useQuery({
    queryKey: ["admin", "laboratory-booking", laboratoryBookingId],
    queryFn: () => getAdminLaboratoryBooking(laboratoryBookingId),
    enabled: Boolean(laboratoryBookingId),
    retry: (count, error) => (error?.isNotFound() ? false : count < 1),
  });
  const recordQuery = useQuery({
    queryKey: ["admin", "laboratory-medical-record", laboratoryBookingId],
    queryFn: () => getAdminLaboratoryMedicalRecord(laboratoryBookingId),
    enabled: Boolean(laboratoryBookingId),
    retry: (count, error) => (error?.isNotFound() ? false : count < 1),
  });

  useEffect(() => {
    if (!recordQuery.data || initialised.current) return;
    initialised.current = true;
    setForm({
      notes: recordQuery.data.notes || "",
      attachmentUrls:
        recordQuery.data.attachmentUrls?.length > 0
          ? recordQuery.data.attachmentUrls
          : [""],
    });
  }, [recordQuery.data]);

  const onSaved = () => {
    setEditing(false);
    setFormError("");
    queryClient.invalidateQueries({
      queryKey: ["admin", "laboratory-medical-record", laboratoryBookingId],
    });
  };
  const createMutation = useMutation({
    mutationFn: (payload) =>
      createAdminLaboratoryMedicalRecord(laboratoryBookingId, payload),
    meta: { successMessage: "Laboratory record saved." },
    onSuccess: onSaved,
    onError: (error) =>
      setFormError(getUserErrorMessage(error, "We couldn't save this laboratory record.")),
  });
  const updateMutation = useMutation({
    mutationFn: (payload) =>
      updateAdminLaboratoryMedicalRecord(laboratoryBookingId, payload),
    meta: { successMessage: "Laboratory record updated." },
    onSuccess: onSaved,
    onError: (error) =>
      setFormError(getUserErrorMessage(error, "We couldn't update this laboratory record.")),
  });
  const uploadMutation = useMutation({
    mutationFn: (file) => uploadLaboratoryMedicalRecordImage(laboratoryBookingId, file),
    meta: { errorMessage: "We couldn't upload this image. Please try again." },
    onSuccess: (attachmentUrl) => {
      if (!attachmentUrl) return;
      setForm((current) => ({
        ...current,
        attachmentUrls: [
          ...current.attachmentUrls.filter(Boolean),
          attachmentUrl,
        ],
      }));
    },
    onError: (error) =>
      setFormError(getUserErrorMessage(error, "We couldn't upload this image.")),
  });

  const booking = bookingQuery.data;
  const record = recordQuery.data;
  const isNew = record === null || (recordQuery.isError && recordQuery.error?.isNotFound());
  const completed = booking?.status === "COMPLETED";
  const readOnly = Boolean(record) && !editing;
  const cannotCreate = Boolean(booking) && !completed && !record;

  const updateUrl = (index, value) =>
    setForm((current) => ({
      ...current,
      attachmentUrls: current.attachmentUrls.map((url, itemIndex) =>
        itemIndex === index ? value : url,
      ),
    }));
  const removeUrl = (index) =>
    setForm((current) => ({
      ...current,
      attachmentUrls: current.attachmentUrls.filter((_, itemIndex) => itemIndex !== index),
    }));
  const resetToRecord = () => {
    setEditing(false);
    setFormError("");
    setForm({
      notes: record?.notes || "",
      attachmentUrls: record?.attachmentUrls?.length ? record.attachmentUrls : [""],
    });
  };
  const submit = (event) => {
    event.preventDefault();
    setFormError("");
    const attachmentUrls = form.attachmentUrls.map((url) => url.trim()).filter(Boolean);
    if (!completed) {
      setFormError("Laboratory records can only be added after the visit is completed.");
    } else if (!form.notes.trim() && attachmentUrls.length === 0) {
      setFormError("Add notes or at least one attachment.");
    } else if (isNew) {
      createMutation.mutate({ notes: form.notes.trim() || undefined, attachmentUrls });
    } else {
      updateMutation.mutate({ notes: form.notes.trim() || undefined, attachmentUrls });
    }
  };

  if (bookingQuery.isLoading) {
    return <DashboardLayout title="Laboratory medical record"><Loader /></DashboardLayout>;
  }
  if (bookingQuery.isError) {
    return <DashboardLayout title="Laboratory medical record"><PageError error={bookingQuery.error} /></DashboardLayout>;
  }

  return (
    <DashboardLayout
      title={isNew ? "New laboratory record" : "Laboratory medical record"}
      subtitle={`Laboratory visit ${laboratoryBookingId}`}
      action={record && !editing ? (
        <button type="button" onClick={() => setEditing(true)} className="rounded-xl bg-brand px-3 py-2 text-xs font-bold text-on-brand">Edit</button>
      ) : null}
    >
      <Link to="/admin/appointments" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-body transition hover:text-brand">
        <ArrowLeftIcon /> Back to laboratory visits
      </Link>

      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        <Summary label="Patient" value={booking?.user?.name || "Patient"} />
        <Summary label="Laboratory" value={booking?.laboratory?.name || "—"} />
        <Summary label="Visit date" value={formatDateLong(booking?.reservationDate)} />
        <Summary label="Status" value={booking?.status || "—"} />
      </div>

      {cannotCreate ? (
        <div className="mb-6 flex gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-800">
          <InfoIcon />
          <div><p className="text-sm font-bold">Visit not completed yet</p><p className="mt-1 text-xs">Complete this laboratory visit before adding its medical record.</p></div>
        </div>
      ) : null}
      {recordQuery.isError && !recordQuery.error?.isNotFound() ? <PageError error={recordQuery.error} /> : null}
      {recordQuery.isLoading ? <Loader /> : (
        <MedicalRecordForm
          form={form}
          readOnly={readOnly}
          cannotCreate={cannotCreate}
          hasRecord={Boolean(record)}
          isNew={isNew}
          error={formError}
          isPending={createMutation.isPending || updateMutation.isPending}
          isUploadingImage={uploadMutation.isPending}
          onChange={setForm}
          onUpdateUrl={updateUrl}
          onRemoveUrl={removeUrl}
          onAddUrl={() => setForm((current) => ({ ...current, attachmentUrls: [...current.attachmentUrls, ""] }))}
          onUploadImage={
            cannotCreate ? undefined : (file) => uploadMutation.mutate(file)
          }
          onCancel={resetToRecord}
          onSubmit={submit}
        />
      )}
    </DashboardLayout>
  );
}

function Summary({ label, value }) {
  return <div className="rounded-2xl border border-line/25 bg-card p-4"><p className="text-[11px] font-semibold tracking-[0.08em] text-muted uppercase">{label}</p><p className="mt-1 truncate text-sm font-bold text-ink">{value}</p></div>;
}
