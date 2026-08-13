import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import AdminLaboratoryModal from "../components/AdminLaboratoryModal";
import AdminLaboratoryServiceModal from "../components/AdminLaboratoryServiceModal";
import ConfirmDialog from "../components/ConfirmDialog";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import {
  ArrowLeftIcon,
  EditIcon,
  FlaskIcon,
  MapPinIcon,
  PhoneIcon,
  PlusIcon,
  ShieldBanIcon,
  ShieldCheckIcon,
  StarFillIcon,
  TrashIcon,
  ClockIcon,
} from "../../../components/icons";
import LaboratoryMark from "../../laboratories/components/LaboratoryMark";
import { discountLabel, formatDateLong, formatPrice } from "../../../lib/format";
import { getUserErrorMessage } from "../../../lib/notifications";
import {
  createAdminLaboratoryService,
  deleteAdminLaboratory,
  deleteAdminLaboratoryService,
  getAdminLaboratory,
  updateAdminLaboratory,
  updateAdminLaboratoryService,
} from "../api/adminLaboratoriesApi";
import {
  EMPTY_LABORATORY_FORM,
  laboratoryPayload,
} from "../lib/laboratoryForm";
import { formatLaboratorySchedule } from "../../laboratories/lib/bookingHours";

const emptyServiceForm = {
  name: "",
  description: "",
  price: "",
  discountPercent: "",
  turnaround: "",
  preparation: "",
  status: "ACTIVE",
};

function laboratoryForm(laboratory) {
  return {
    ...EMPTY_LABORATORY_FORM,
    name: laboratory.name || "",
    shortName: laboratory.shortName || "",
    city: laboratory.city || "",
    area: laboratory.area || "",
    address: laboratory.address || "",
    latitude:
      laboratory.location?.latitude === null ||
      laboratory.location?.latitude === undefined
        ? ""
        : String(laboratory.location.latitude),
    longitude:
      laboratory.location?.longitude === null ||
      laboratory.location?.longitude === undefined
        ? ""
        : String(laboratory.location.longitude),
    imageFile: null,
    imagePreview: laboratory.imageUrl || "",
    existingImageUrl: laboratory.imageUrl || "",
    phone: laboratory.phone || "",
    accreditation: laboratory.accreditation || "",
    turnaround: laboratory.turnaround || "",
    workingDays:
      laboratory.workingDays || EMPTY_LABORATORY_FORM.workingDays,
    opensAt: laboratory.opensAt || "10:00",
    closesAt: laboratory.closesAt || "20:00",
    tone: laboratory.tone || "emerald",
    about: laboratory.about || "",
    facilitiesText: (laboratory.facilities ?? []).join("\n"),
    status: laboratory.status || "ACTIVE",
  };
}

function servicePayload(form) {
  const required = [
    form.name,
    form.description,
    form.turnaround,
    form.preparation,
  ];
  if (required.some((value) => !value.trim())) {
    return { error: "Complete all required service fields." };
  }
  const price = form.price === "" ? null : Number(form.price);
  if (price !== null && (!Number.isFinite(price) || price < 0)) {
    return { error: "Price must be a non-negative number." };
  }
  const discountPercent =
    form.discountPercent === "" ? null : Number(form.discountPercent);
  if (
    discountPercent !== null &&
    (!Number.isInteger(discountPercent) || discountPercent < 0 || discountPercent > 100)
  ) {
    return { error: "Discount must be a whole number between 0 and 100." };
  }
  return {
    payload: {
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      discountPercent,
      turnaround: form.turnaround.trim(),
      preparation: form.preparation.trim(),
      status: form.status,
    },
  };
}

export default function AdminLaboratoryDetails() {
  const { laboratoryId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_LABORATORY_FORM);
  const [formError, setFormError] = useState("");
  const [serviceOpen, setServiceOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState(emptyServiceForm);
  const [serviceError, setServiceError] = useState("");
  const [confirm, setConfirm] = useState(null);

  const laboratoryQuery = useQuery({
    queryKey: ["admin", "laboratories", laboratoryId],
    queryFn: () => getAdminLaboratory(laboratoryId),
    enabled: Boolean(laboratoryId),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "laboratories"] });
    queryClient.invalidateQueries({ queryKey: ["laboratories"] });
    queryClient.invalidateQueries({ queryKey: ["laboratory", laboratoryId] });
  };

  const updateMutation = useMutation({
    mutationFn: (payload) => updateAdminLaboratory(laboratoryId, payload),
    meta: { successMessage: "Laboratory updated successfully." },
    onSuccess: () => {
      setEditOpen(false);
      setFormError("");
      invalidate();
    },
    onError: (error) =>
      setFormError(
        getUserErrorMessage(error, "We couldn't update the laboratory."),
      ),
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteAdminLaboratory(laboratoryId),
    meta: { successMessage: "Laboratory deleted." },
    onError: (error) =>
      setConfirm((current) => ({
        ...current,
        error: getUserErrorMessage(
          error,
          "This laboratory cannot be deleted. Deactivate it instead.",
        ),
      })),
    onSuccess: () => {
      invalidate();
      navigate("/admin/laboratories", { replace: true });
    },
  });

  const createServiceMutation = useMutation({
    mutationFn: (payload) =>
      createAdminLaboratoryService(laboratoryId, payload),
    meta: { successMessage: "Laboratory service added." },
    onSuccess: () => {
      setServiceOpen(false);
      setServiceForm(emptyServiceForm);
      setServiceError("");
      invalidate();
    },
    onError: (error) =>
      setServiceError(
        getUserErrorMessage(error, "We couldn't add the laboratory service."),
      ),
  });

  const updateServiceMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      updateAdminLaboratoryService(laboratoryId, id, payload),
    meta: { successMessage: "Laboratory service updated." },
    onSuccess: () => {
      setServiceOpen(false);
      setEditingService(null);
      setServiceError("");
      setConfirm(null);
      invalidate();
    },
    onError: (error) => {
      const message = getUserErrorMessage(
        error,
        "We couldn't update the laboratory service.",
      );
      setServiceError(message);
      setConfirm((current) =>
        current ? { ...current, error: message } : current,
      );
    },
  });

  const deleteServiceMutation = useMutation({
    mutationFn: (serviceId) =>
      deleteAdminLaboratoryService(laboratoryId, serviceId),
    meta: { successMessage: "Laboratory service deleted." },
    onSuccess: () => {
      setConfirm(null);
      invalidate();
    },
    onError: (error) =>
      setConfirm((current) => ({
        ...current,
        error: getUserErrorMessage(
          error,
          "This service cannot be deleted. Deactivate it instead.",
        ),
      })),
  });

  if (laboratoryQuery.isLoading) {
    return <DashboardLayout title="Laboratory"><Loader /></DashboardLayout>;
  }
  if (laboratoryQuery.isError) {
    if (laboratoryQuery.error?.isNotFound()) {
      return <Navigate to="/admin/laboratories" replace />;
    }
    return <DashboardLayout title="Laboratory"><PageError error={laboratoryQuery.error} /></DashboardLayout>;
  }

  const laboratory = laboratoryQuery.data;
  const services = laboratory.services ?? [];

  const openEdit = () => {
    setForm(laboratoryForm(laboratory));
    setFormError("");
    setEditOpen(true);
  };

  const openService = (service = null) => {
    setEditingService(service);
    setServiceForm(
      service
        ? {
            name: service.name || "",
            description: service.description || "",
            price: String(service.price ?? ""),
            discountPercent: String(service.discountPercent ?? ""),
            turnaround: service.turnaround || "",
            preparation: service.preparation || "",
            status: service.status || "ACTIVE",
          }
        : emptyServiceForm,
    );
    setServiceError("");
    setServiceOpen(true);
  };

  const submitLaboratory = (event) => {
    event.preventDefault();
    const result = laboratoryPayload(form, true);
    if (result.error) {
      setFormError(result.error);
      return;
    }
    updateMutation.mutate(result.payload);
  };

  const submitService = (event) => {
    event.preventDefault();
    const result = servicePayload(serviceForm);
    if (result.error) {
      setServiceError(result.error);
      return;
    }
    if (editingService) {
      updateServiceMutation.mutate({
        id: editingService.id,
        payload: result.payload,
      });
    } else {
      createServiceMutation.mutate(result.payload);
    }
  };

  const changeServiceStatus = (service) => {
    const payload = {
      name: service.name,
      description: service.description,
      price: service.price === null || service.price === undefined ? null : Number(service.price),
      discountPercent:
        service.discountPercent === null || service.discountPercent === undefined
          ? null
          : Number(service.discountPercent),
      turnaround: service.turnaround,
      preparation: service.preparation,
      status: service.status === "ACTIVE" ? "DEACTIVATED" : "ACTIVE",
    };
    updateServiceMutation.mutate({ id: service.id, payload });
  };

  return (
    <DashboardLayout title={laboratory.name} subtitle={laboratory.status}>
      <Link to="/admin/laboratories" className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-body transition hover:text-brand">
        <ArrowLeftIcon /> Back to laboratories
      </Link>

      <div className="grid gap-6 xl:grid-cols-[22rem_1fr]">
        <article className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
          <div className="p-3"><LaboratoryMark laboratory={laboratory} /></div>
          <div className="p-5 pt-2">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">{laboratory.accreditation}</p>
                <h2 className="mt-1 text-xl font-bold text-ink">{laboratory.name}</h2>
              </div>
              <button type="button" onClick={openEdit} className="rounded-lg border border-line/25 p-2 text-body transition hover:bg-surface hover:text-brand" aria-label={`Edit ${laboratory.name}`}>
                <EditIcon />
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm text-body">
              <p className="flex items-start gap-2"><MapPinIcon className="mt-0.5 size-4 shrink-0 text-brand" />{laboratory.address}</p>
              <p className="flex items-center gap-2"><PhoneIcon /><span>{laboratory.phone}</span></p>
              <p className="flex items-center gap-2"><ClockIcon /><span>{formatLaboratorySchedule(laboratory)}</span></p>
              <p className="flex items-center gap-2"><StarFillIcon className="size-4" /><strong className="text-ink">{laboratory.rating.toFixed(1)}</strong><span className="text-xs text-muted">({laboratory.reviewCount} reviews)</span></p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2">
              {laboratory.facilities.map((facility) => (
                <span key={facility} className="rounded-full bg-brand/7 px-2.5 py-1 text-[10px] font-semibold text-brand">{facility}</span>
              ))}
            </div>
            <div className="mt-5 border-t border-line/20 pt-4">
              <button type="button" onClick={() => setConfirm({ kind: "delete-laboratory", error: "" })} className="inline-flex items-center gap-2 text-xs font-semibold text-red-600 transition hover:text-red-700">
                <TrashIcon /> Delete laboratory
              </button>
            </div>
          </div>
        </article>

        <section className="rounded-2xl border border-line/25 bg-card p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">Catalog</p>
              <h2 className="mt-1 text-xl font-bold text-ink">Tests and packages</h2>
            </div>
            <button type="button" onClick={() => openService()} className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-3 py-2 text-xs font-bold text-on-brand transition hover:bg-brand-dark">
              <PlusIcon /> Add service
            </button>
          </div>

          {services.length === 0 ? (
            <div className="mt-5 flex min-h-52 flex-col items-center justify-center rounded-2xl border border-dashed border-line/40 bg-surface/40 text-center">
              <FlaskIcon className="size-7 text-brand" />
              <h3 className="mt-3 font-bold text-ink">No laboratory services</h3>
              <p className="mt-1 text-xs text-body">Add the first test or health package.</p>
            </div>
          ) : (
            <div className="mt-5 divide-y divide-line/15">
              {services.map((service) => (
                <article key={service.id} className="flex flex-col gap-4 py-4 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-ink">{service.name}</h3>
                      {discountLabel(service.discountPercent) ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[9px] font-bold text-amber-800 uppercase">{discountLabel(service.discountPercent)}</span> : null}
                      <span className={`rounded-full px-2 py-0.5 text-[9px] font-bold ${service.status === "ACTIVE" ? "bg-emerald-100 text-emerald-700" : "bg-red-50 text-red-600"}`}>{service.status}</span>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs leading-5 text-body">{service.description}</p>
                    <p className="mt-1 text-xs text-muted">{service.preparation} • {service.turnaround}</p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <strong className="mr-2 text-sm text-brand">{service.price === null || service.price === undefined ? "Price on request" : formatPrice(service.price)}</strong>
                    <button type="button" onClick={() => openService(service)} className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink" title="Edit service"><EditIcon /></button>
                    <button type="button" onClick={() => setConfirm({ kind: "toggle-service", service })} className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-brand" title={service.status === "ACTIVE" ? "Deactivate" : "Activate"}>
                      {service.status === "ACTIVE" ? <ShieldBanIcon /> : <ShieldCheckIcon />}
                    </button>
                    <button type="button" onClick={() => setConfirm({ kind: "delete-service", service, error: "" })} className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600" title="Delete service"><TrashIcon /></button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-line/25 bg-card p-5 shadow-sm sm:p-6">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
              Patient feedback
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink">
              Laboratory reviews
            </h2>
          </div>
          <p className="text-xs font-semibold text-muted">
            {laboratory.reviews?.length ?? 0} stored
          </p>
        </div>
        {laboratory.reviews?.length ? (
          <div className="mt-5 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {laboratory.reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-2xl border border-line/20 bg-surface/55 p-4"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="font-bold text-ink">{review.authorName}</p>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-brand">
                    <StarFillIcon className="size-3.5" /> {review.rating}.0
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-body">
                  {review.comment}
                </p>
                <p className="mt-3 text-[10px] text-muted">
                  {formatDateLong(review.createdAt)}
                </p>
              </article>
            ))}
          </div>
        ) : (
          <p className="mt-5 rounded-2xl border border-dashed border-line/35 bg-surface/40 px-4 py-8 text-center text-sm text-body">
            This laboratory has no stored reviews yet.
          </p>
        )}
      </section>

      <AdminLaboratoryModal open={editOpen} editing form={form} error={formError} isPending={updateMutation.isPending} onClose={() => setEditOpen(false)} onChange={setForm} onSubmit={submitLaboratory} />
      <AdminLaboratoryServiceModal open={serviceOpen} editing={Boolean(editingService)} form={serviceForm} error={serviceError} isPending={createServiceMutation.isPending || updateServiceMutation.isPending} onClose={() => { setServiceOpen(false); setEditingService(null); }} onChange={setServiceForm} onSubmit={submitService} />

      <ConfirmDialog open={confirm?.kind === "toggle-service"} title={`${confirm?.service?.status === "ACTIVE" ? "Deactivate" : "Activate"} service`} message={confirm?.error || `${confirm?.service?.status === "ACTIVE" ? "Hide" : "Publish"} “${confirm?.service?.name}” in the public laboratory catalog?`} confirmLabel={confirm?.service?.status === "ACTIVE" ? "Deactivate" : "Activate"} tone={confirm?.service?.status === "ACTIVE" ? "danger" : "brand"} busy={updateServiceMutation.isPending} onCancel={() => setConfirm(null)} onConfirm={() => { const service = confirm?.service; if (service) changeServiceStatus(service); }} />
      <ConfirmDialog open={confirm?.kind === "delete-service"} title="Delete laboratory service" message={confirm?.error || `Delete “${confirm?.service?.name}” permanently?`} confirmLabel="Delete" busy={deleteServiceMutation.isPending} onCancel={() => setConfirm(null)} onConfirm={() => { const id = confirm?.service?.id; if (id) deleteServiceMutation.mutate(id); }} />
      <ConfirmDialog open={confirm?.kind === "delete-laboratory"} title="Delete laboratory" message={confirm?.error || `Delete ${laboratory.name} permanently? Laboratories with bookings must be deactivated instead.`} confirmLabel="Delete" busy={deleteMutation.isPending} onCancel={() => setConfirm(null)} onConfirm={() => deleteMutation.mutate()} />
    </DashboardLayout>
  );
}
