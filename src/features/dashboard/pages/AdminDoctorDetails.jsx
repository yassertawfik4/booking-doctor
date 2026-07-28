import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../DashboardLayout";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { Field, TextInput, Select } from "../components/FormFields";
import {
  ArrowLeftIcon,
  EditIcon,
  PlusIcon,
  RefreshIcon,
  ShieldBanIcon,
  TrashIcon,
} from "../../../components/icons";
import {
  createAdminSlot,
  deleteAdminSlot,
  listAdminSlots,
} from "../api/adminSlotsApi";
import {
  createAdminService,
  deactivateAdminService,
  deleteAdminService,
  listAdminServices,
  updateAdminService,
} from "../api/adminServicesApi";
import { getAdminDoctor, updateAdminDoctor } from "../api/adminDoctorsApi";
import { listActiveAdminCategories } from "../api/adminCategoriesApi";
import {
  formatBookingDate,
  formatDateLong,
  formatPrice,
  formatTime,
  discountLabel,
} from "../../../lib/format";

const STATUS_STYLES = {
  AVAILABLE: "bg-emerald-100 text-emerald-700",
  BOOKED: "bg-amber-100 text-amber-700",
  BLOCKED: "bg-red-50 text-red-600",
};

const emptyServiceForm = {
  name: "",
  price: "",
  discountPercent: "",
  status: "ACTIVE",
};

const emptySlotForm = {
  date: "",
  startTime: "",
  endTime: "",
};

function isoFromLocal(date, time) {
  if (!date || !time) return "";
  const d = new Date(`${date}T${time}:00`);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString();
}

export default function AdminDoctorDetails() {
  const { doctorId } = useParams();
  const queryClient = useQueryClient();

  const [serviceModalOpen, setServiceModalOpen] = useState(false);
  const [editingService, setEditingService] = useState(null);
  const [serviceForm, setServiceForm] = useState(emptyServiceForm);
  const [serviceError, setServiceError] = useState("");

  const [slotModalOpen, setSlotModalOpen] = useState(false);
  const [slotForm, setSlotForm] = useState(emptySlotForm);
  const [slotError, setSlotError] = useState("");

  const [confirm, setConfirm] = useState(null);

  const [editDoctorOpen, setEditDoctorOpen] = useState(false);
  const [doctorForm, setDoctorForm] = useState({ name: "", categoryId: "", bio: "", imageFile: null, imagePreview: "" });
  const [doctorError, setDoctorError] = useState("");

  const doctorQuery = useQuery({
    queryKey: ["admin", "doctors", doctorId],
    queryFn: () => getAdminDoctor(doctorId),
    enabled: !!doctorId,
  });

  const servicesQuery = useQuery({
    queryKey: ["admin", "doctors", doctorId, "services"],
    queryFn: () => listAdminServices(doctorId, { pageSize: 50 }),
    enabled: !!doctorId,
  });

  const slotsQuery = useQuery({
    queryKey: ["admin", "slots", { doctorId }],
    queryFn: () => listAdminSlots({ doctorId, pageSize: 50 }),
    enabled: !!doctorId,
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin", "categories", "active-options"],
    queryFn: listActiveAdminCategories,
  });

  const doctorInitRef = useRef(false);
  useEffect(() => {
    if (!doctorQuery.data || doctorInitRef.current) return;
    doctorInitRef.current = true;
    setDoctorForm({
      name: doctorQuery.data.name || "",
      categoryId: doctorQuery.data.category?.id || "",
      bio: doctorQuery.data.bio || "",
      imageFile: null,
      imagePreview: doctorQuery.data.imageUrl || "",
    });
  }, [doctorQuery.data]);

  const updateDoctorMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminDoctor(id, payload),
    onSuccess: () => {
      setEditDoctorOpen(false);
      setDoctorError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors", doctorId] });
    },
    onError: (err) => setDoctorError(err?.message || "Failed to update."),
  });

  const createServiceMutation = useMutation({
    mutationFn: (payload) => createAdminService(doctorId, payload),
    onSuccess: () => {
      setServiceModalOpen(false);
      setServiceForm(emptyServiceForm);
      setServiceError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors", doctorId, "services"] });
    },
    onError: (err) => setServiceError(err?.message || "Failed to add service."),
  });

  const updateServiceMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminService(doctorId, id, payload),
    onSuccess: () => {
      setServiceModalOpen(false);
      setEditingService(null);
      setServiceForm(emptyServiceForm);
      setServiceError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors", doctorId, "services"] });
    },
    onError: (err) => setServiceError(err?.message || "Failed to update service."),
  });

  const deleteServiceMutation = useMutation({
    mutationFn: (id) => deleteAdminService(doctorId, id),
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors", doctorId, "services"] });
    },
  });

  const deactivateServiceMutation = useMutation({
    mutationFn: (id) => deactivateAdminService(doctorId, id),
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors", doctorId, "services"] });
    },
  });

  const createSlotMutation = useMutation({
    mutationFn: (payload) => createAdminSlot(doctorId, payload),
    onSuccess: () => {
      setSlotModalOpen(false);
      setSlotForm(emptySlotForm);
      setSlotError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "slots"] });
    },
    onError: (err) => setSlotError(err?.message || "Failed to add slot."),
  });

  const deleteSlotMutation = useMutation({
    mutationFn: (id) => deleteAdminSlot(id),
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "slots"] });
    },
  });

  if (doctorQuery.isLoading) return <DashboardLayout title="Doctor"><Loader /></DashboardLayout>;
  if (doctorQuery.isError) {
    if (doctorQuery.error?.isNotFound()) return <Navigate to="/admin/doctors" replace />;
    return (
      <DashboardLayout title="Doctor">
        <PageError error={doctorQuery.error} />
      </DashboardLayout>
    );
  }
  const doctor = doctorQuery.data;
  const services = servicesQuery.data?.services ?? [];
  const slots = slotsQuery.data?.slots ?? [];

  const openCreateService = () => {
    setEditingService(null);
    setServiceForm(emptyServiceForm);
    setServiceError("");
    setServiceModalOpen(true);
  };

  const openEditService = (svc) => {
    setEditingService(svc);
    setServiceForm({
      name: svc.name || "",
      price: svc.price ?? "",
      discountPercent: svc.discountPercent ?? "",
      status: svc.status || "ACTIVE",
    });
    setServiceError("");
    setServiceModalOpen(true);
  };

  const handleServiceSubmit = (e) => {
    e.preventDefault();
    setServiceError("");
    if (!serviceForm.name) {
      setServiceError("Name is required.");
      return;
    }
    const base = {
      name: serviceForm.name,
      status: serviceForm.status,
    };
    if (serviceForm.price === "" || serviceForm.price === null) {
      base.price = null;
    } else {
      const p = Number(serviceForm.price);
      if (Number.isNaN(p) || p < 0) {
        setServiceError("Price must be a non-negative number.");
        return;
      }
      base.price = p;
    }
    if (serviceForm.discountPercent === "" || serviceForm.discountPercent === null) {
      base.discountPercent = null;
    } else {
      const d = Number(serviceForm.discountPercent);
      if (Number.isNaN(d) || d < 0 || d > 100) {
        setServiceError("Discount must be 0-100.");
        return;
      }
      if (base.price === null || base.price === undefined) {
        setServiceError("Discount requires a price.");
        return;
      }
      base.discountPercent = d;
    }
    if (editingService) {
      updateServiceMutation.mutate({ id: editingService.id, payload: base });
    } else {
      createServiceMutation.mutate(base);
    }
  };

  const handleSlotSubmit = (e) => {
    e.preventDefault();
    setSlotError("");
    const startsAt = isoFromLocal(slotForm.date, slotForm.startTime);
    const endsAt = isoFromLocal(slotForm.date, slotForm.endTime);
    if (!startsAt || !endsAt) {
      setSlotError("Pick a date and a start/end time.");
      return;
    }
    if (new Date(endsAt) <= new Date(startsAt)) {
      setSlotError("End time must be after start time.");
      return;
    }
    createSlotMutation.mutate({ startsAt, endsAt });
  };

  const handleDoctorSubmit = (e) => {
    e.preventDefault();
    setDoctorError("");
    if (!doctorForm.name || !doctorForm.categoryId) {
      setDoctorError("Name and category are required.");
      return;
    }
    const payload = {
      name: doctorForm.name,
      categoryId: doctorForm.categoryId,
      bio: doctorForm.bio || null,
    };
    if (doctorForm.imageFile) payload.imageFile = doctorForm.imageFile;
    updateDoctorMutation.mutate({
      id: doctor.id,
      payload,
    });
  };

  return (
    <DashboardLayout
      title={doctor.name}
      subtitle={`${doctor.category?.name} • ${doctor.status}`}
      action={
        <button
          type="button"
          onClick={() => setEditDoctorOpen(true)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-line/30 bg-card px-3 py-2 text-xs font-semibold text-ink transition hover:bg-gray-50"
        >
          <EditIcon />
          Edit
        </button>
      }
    >
      <Link
        to="/admin/doctors"
        className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-body transition hover:text-brand"
      >
        <ArrowLeftIcon />
        Back to doctors
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <article className="rounded-2xl border border-line/25 bg-card p-5 shadow-sm lg:col-span-1">
          <div className="flex items-center gap-4">
            <ImageOrFallback
              src={doctor.imageUrl}
              name={doctor.name}
              alt=""
              className="size-16 rounded-full border border-line/20 object-cover"
              fallbackClassName="size-16 rounded-full border border-line/20 text-xl"
            />
            <div>
              <p className="text-base font-bold text-ink">{doctor.name}</p>
              <p className="text-xs text-muted">
                {doctor.category?.name}
              </p>
            </div>
          </div>
          {doctor.bio ? (
            <p className="mt-4 text-sm leading-6 text-body">{doctor.bio}</p>
          ) : (
            <p className="mt-4 text-sm italic text-muted">No bio yet.</p>
          )}
          <dl className="mt-4 space-y-1.5 text-xs">
            <div className="flex items-center justify-between">
              <dt className="text-muted">Status</dt>
              <dd className="font-semibold text-ink">{doctor.status}</dd>
            </div>
            <div className="flex items-center justify-between">
              <dt className="text-muted">Created</dt>
              <dd className="font-semibold text-ink">
                {formatDateLong(doctor.createdAt)}
              </dd>
            </div>
          </dl>
        </article>

        <article className="rounded-2xl border border-line/25 bg-card p-5 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
                Catalog
              </p>
              <h2 className="mt-1 text-lg font-bold text-ink">Services</h2>
            </div>
            <button
              type="button"
              onClick={openCreateService}
              className="inline-flex items-center gap-1 rounded-xl bg-brand px-3 py-1.5 text-xs font-bold text-white"
            >
              <PlusIcon />
              Add service
            </button>
          </div>

          {servicesQuery.isLoading ? (
            <Loader />
          ) : services.length === 0 ? (
            <EmptyState
              title="No services"
              description="Add a service to start showing prices on the public page."
            />
          ) : (
            <ul className="mt-4 divide-y divide-line/15">
              {services.map((s) => (
                <li
                  key={s.id}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">
                      {s.name}
                    </p>
                    <p className="text-[11px] text-muted">
                      {s.price !== null ? formatPrice(s.price) : "Free"}{" "}
                      {s.discountPercent > 0
                        ? `• ${discountLabel(s.discountPercent)} → ${formatPrice(s.finalPrice)}`
                        : ""}{" "}
                      • {s.status}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditService(s)}
                      className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink"
                    >
                      <EditIcon />
                    </button>
                    {s.status === "ACTIVE" ? (
                      <button
                        type="button"
                        onClick={() =>
                          setConfirm({ kind: "deactivate-service", service: s })
                        }
                        className="rounded-lg p-1.5 text-body transition hover:bg-amber-50 hover:text-amber-600"
                        title="Deactivate"
                      >
                        <ShieldBanIcon />
                      </button>
                    ) : null}
                    <button
                      type="button"
                      onClick={() =>
                        setConfirm({ kind: "delete-service", service: s })
                      }
                      className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                      title="Delete"
                    >
                      <TrashIcon />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>

      <article className="mt-6 rounded-2xl border border-line/25 bg-card p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
              Availability
            </p>
            <h2 className="mt-1 text-lg font-bold text-ink">Slots</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => slotsQuery.refetch()}
              className="rounded-lg border border-line/30 bg-card p-2 text-body transition hover:bg-surface"
              aria-label="Refresh"
            >
              <RefreshIcon />
            </button>
            <button
              type="button"
              onClick={() => {
                setSlotForm(emptySlotForm);
                setSlotError("");
                setSlotModalOpen(true);
              }}
              className="inline-flex items-center gap-1 rounded-xl bg-brand px-3 py-1.5 text-xs font-bold text-white"
            >
              <PlusIcon />
              Add slot
            </button>
          </div>
        </div>

        {slotsQuery.isLoading ? (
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
                {slots.map((s) => {
                  const d = formatBookingDate(s.startsAt);
                  return (
                    <tr key={s.id} className="border-t border-line/15">
                      <td className="py-2 pr-3 text-body">
                        {d.weekday}, {d.month} {d.shortDate}
                      </td>
                      <td className="py-2 pr-3 text-body">
                        {formatTime(s.startsAt)} – {formatTime(s.endsAt)}
                      </td>
                      <td className="py-2 pr-3">
                        <span
                          className={
                            "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                            (STATUS_STYLES[s.status] || "")
                          }
                        >
                          {s.status}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-right">
                        {s.status === "AVAILABLE" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirm({ kind: "delete-slot", slot: s })
                            }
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

      <Modal
        open={serviceModalOpen}
        onClose={() => {
          setServiceModalOpen(false);
          setEditingService(null);
        }}
        title={editingService ? "Edit service" : "Add service"}
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setServiceModalOpen(false);
                setEditingService(null);
              }}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="service-form"
              disabled={createServiceMutation.isPending || updateServiceMutation.isPending}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
            >
              {editingService ? "Save" : "Add"}
            </button>
          </>
        }
      >
        <form
          id="service-form"
          onSubmit={handleServiceSubmit}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <Field label="Name" required>
              <TextInput
                value={serviceForm.name}
                onChange={(e) =>
                  setServiceForm((f) => ({ ...f, name: e.target.value }))
                }
                placeholder="Consultation"
              />
            </Field>
          </div>
          <Field label="Price" hint="Leave blank for free / on-request">
            <TextInput
              type="number"
              min="0"
              step="0.01"
              value={serviceForm.price}
              onChange={(e) =>
                setServiceForm((f) => ({ ...f, price: e.target.value }))
              }
              placeholder="150.00"
            />
          </Field>
          <Field label="Discount %" hint="0-100, requires a price">
            <TextInput
              type="number"
              min="0"
              max="100"
              value={serviceForm.discountPercent}
              onChange={(e) =>
                setServiceForm((f) => ({
                  ...f,
                  discountPercent: e.target.value,
                }))
              }
              placeholder="10"
            />
          </Field>
          <Field label="Status">
            <Select
              value={serviceForm.status}
              onChange={(e) =>
                setServiceForm((f) => ({ ...f, status: e.target.value }))
              }
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="DEACTIVATED">DEACTIVATED</option>
            </Select>
          </Field>
          {serviceError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">
              {serviceError}
            </p>
          ) : null}
        </form>
      </Modal>

      <Modal
        open={slotModalOpen}
        onClose={() => setSlotModalOpen(false)}
        title="Add slot"
        footer={
          <>
            <button
              type="button"
              onClick={() => setSlotModalOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="slot-form"
              disabled={createSlotMutation.isPending}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
            >
              {createSlotMutation.isPending ? "Saving…" : "Add slot"}
            </button>
          </>
        }
      >
        <form
          id="slot-form"
          onSubmit={handleSlotSubmit}
          className="grid grid-cols-1 gap-4 sm:grid-cols-3"
        >
          <div className="sm:col-span-3">
            <Field label="Date" required>
              <TextInput
                type="date"
                value={slotForm.date}
                onChange={(e) =>
                  setSlotForm((f) => ({ ...f, date: e.target.value }))
                }
              />
            </Field>
          </div>
          <Field label="Start time" required>
            <TextInput
              type="time"
              value={slotForm.startTime}
              onChange={(e) =>
                setSlotForm((f) => ({ ...f, startTime: e.target.value }))
              }
            />
          </Field>
          <Field label="End time" required>
            <TextInput
              type="time"
              value={slotForm.endTime}
              onChange={(e) =>
                setSlotForm((f) => ({ ...f, endTime: e.target.value }))
              }
            />
          </Field>
          {slotError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-3">
              {slotError}
            </p>
          ) : null}
        </form>
      </Modal>

      <Modal
        open={editDoctorOpen}
        onClose={() => setEditDoctorOpen(false)}
        title="Edit doctor"
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setEditDoctorOpen(false)}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="doctor-edit-form"
              disabled={updateDoctorMutation.isPending}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
            >
              Save
            </button>
          </>
        }
      >
        <form
          id="doctor-edit-form"
          onSubmit={handleDoctorSubmit}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <Field label="Name" required>
            <TextInput
              value={doctorForm.name}
              onChange={(e) =>
                setDoctorForm((f) => ({ ...f, name: e.target.value }))
              }
            />
          </Field>
          <Field label="Category" required>
            <Select
              value={doctorForm.categoryId}
              onChange={(e) =>
                setDoctorForm((f) => ({ ...f, categoryId: e.target.value }))
              }
            >
              <option value="">Select…</option>
              {categoriesQuery.data?.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <div className="sm:col-span-2">
            <Field label="Image" hint="JPEG, PNG, GIF, or WebP. Max 5 MB.">
              <div className="flex items-center gap-4">
                {doctorForm.imagePreview ? (
                  <ImageOrFallback
                    src={doctorForm.imagePreview}
                    name={doctorForm.name}
                    alt="Preview"
                    className="size-16 rounded-full border border-line/20 object-cover"
                    fallbackClassName="size-16 rounded-full border border-line/20"
                  />
                ) : (
                  <span className="flex size-16 items-center justify-center rounded-full bg-brand/10 text-xl font-extrabold text-brand">
                    {doctorForm.name?.[0]?.toUpperCase() || "?"}
                  </span>
                )}
                <label className="cursor-pointer rounded-lg border border-dashed border-line/40 bg-surface px-4 py-2 text-xs font-semibold text-body transition hover:border-brand/50 hover:bg-surface/80">
                  Choose file
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        setDoctorForm((f) => ({
                          ...f,
                          imageFile: file,
                          imagePreview: URL.createObjectURL(file),
                        }));
                      }
                    }}
                  />
                </label>
                {doctorForm.imagePreview ? (
                  <button
                    type="button"
                    onClick={() =>
                      setDoctorForm((f) => ({
                        ...f,
                        imageFile: null,
                        imagePreview: "",
                      }))
                    }
                    className="rounded-lg px-3 py-1.5 text-xs font-semibold text-red-500 transition hover:bg-red-50"
                  >
                    Remove
                  </button>
                ) : null}
              </div>
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Bio">
              <textarea
                rows={4}
                value={doctorForm.bio}
                onChange={(e) =>
                  setDoctorForm((f) => ({ ...f, bio: e.target.value }))
                }
                className="w-full rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-brand"
              />
            </Field>
          </div>
          {doctorError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">
              {doctorError}
            </p>
          ) : null}
        </form>
      </Modal>

      <ConfirmDialog
        open={confirm?.kind === "deactivate-service"}
        title="Deactivate service"
        message={`Deactivate "${confirm?.service?.name}"? Existing appointments keep it but new patients won't see it.`}
        confirmLabel="Deactivate"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.service?.id;
          if (id) deactivateServiceMutation.mutate(id);
        }}
        busy={deactivateServiceMutation.isPending}
      />
      <ConfirmDialog
        open={confirm?.kind === "delete-service"}
        title="Delete service"
        message={`Delete "${confirm?.service?.name}" permanently?`}
        confirmLabel="Delete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.service?.id;
          if (id) deleteServiceMutation.mutate(id);
        }}
        busy={deleteServiceMutation.isPending}
      />
      <ConfirmDialog
        open={confirm?.kind === "delete-slot"}
        title="Delete slot"
        message={`Delete the ${formatTime(confirm?.slot?.startsAt)} – ${formatTime(confirm?.slot?.endsAt)} slot? Only AVAILABLE slots can be deleted.`}
        confirmLabel="Delete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.slot?.id;
          if (id) deleteSlotMutation.mutate(id);
        }}
        busy={deleteSlotMutation.isPending}
      />
    </DashboardLayout>
  );
}
