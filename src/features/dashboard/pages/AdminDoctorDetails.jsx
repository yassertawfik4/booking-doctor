import { useEffect, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import ConfirmDialog from "../components/ConfirmDialog";
import AdminDoctorEditModal from "../components/AdminDoctorEditModal";
import PageError from "../components/PageError";
import AdminDoctorServices from "../components/AdminDoctorServices";
import AdminDoctorSlots from "../components/AdminDoctorSlots";
import AdminDoctorSummary from "../components/AdminDoctorSummary";
import AdminServiceModal from "../components/AdminServiceModal";
import AdminSlotModal from "../components/AdminSlotModal";
import Loader from "../../../components/ui/Loader";
import { ArrowLeftIcon } from "../../../components/icons";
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
import { formatTime } from "../../../lib/format";
import { getUserErrorMessage } from "../../../lib/notifications";
import {
  doctorLocationFields,
  EMPTY_DOCTOR_LOCATION_FIELDS,
  parseDoctorLocation,
} from "../lib/doctorLocationForm";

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
  const [doctorForm, setDoctorForm] = useState({
    name: "",
    categoryId: "",
    bio: "",
    imageFile: null,
    imagePreview: "",
    ...EMPTY_DOCTOR_LOCATION_FIELDS,
  });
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
      ...doctorLocationFields(doctorQuery.data),
    });
  }, [doctorQuery.data]);

  const updateDoctorMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminDoctor(id, payload),
    meta: {
      successMessage: "Doctor updated successfully.",
      errorMessage: "We couldn't update the doctor. Please try again.",
    },
    onSuccess: () => {
      setEditDoctorOpen(false);
      setDoctorError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
      queryClient.invalidateQueries({
        queryKey: ["admin", "doctors", doctorId],
      });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctor", doctorId] });
    },
    onError: (err) =>
      setDoctorError(
        getUserErrorMessage(
          err,
          "We couldn't update the doctor. Please try again.",
        ),
      ),
  });

  const createServiceMutation = useMutation({
    mutationFn: (payload) => createAdminService(doctorId, payload),
    meta: {
      successMessage: "Service added successfully.",
      errorMessage: "We couldn't add the service. Please try again.",
    },
    onSuccess: () => {
      setServiceModalOpen(false);
      setServiceForm(emptyServiceForm);
      setServiceError("");
      queryClient.invalidateQueries({
        queryKey: ["admin", "doctors", doctorId, "services"],
      });
    },
    onError: (err) =>
      setServiceError(
        getUserErrorMessage(
          err,
          "We couldn't add the service. Please try again.",
        ),
      ),
  });

  const updateServiceMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminService(doctorId, id, payload),
    meta: {
      successMessage: "Service updated successfully.",
      errorMessage: "We couldn't update the service. Please try again.",
    },
    onSuccess: () => {
      setServiceModalOpen(false);
      setEditingService(null);
      setServiceForm(emptyServiceForm);
      setServiceError("");
      queryClient.invalidateQueries({
        queryKey: ["admin", "doctors", doctorId, "services"],
      });
    },
    onError: (err) =>
      setServiceError(
        getUserErrorMessage(
          err,
          "We couldn't update the service. Please try again.",
        ),
      ),
  });

  const deleteServiceMutation = useMutation({
    mutationFn: (id) => deleteAdminService(doctorId, id),
    meta: {
      successMessage: "Service deleted.",
      errorMessage: "We couldn't delete the service. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({
        queryKey: ["admin", "doctors", doctorId, "services"],
      });
    },
  });

  const deactivateServiceMutation = useMutation({
    mutationFn: (id) => deactivateAdminService(doctorId, id),
    meta: {
      successMessage: "Service deactivated.",
      errorMessage: "We couldn't deactivate the service. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({
        queryKey: ["admin", "doctors", doctorId, "services"],
      });
    },
  });

  const createSlotMutation = useMutation({
    mutationFn: (payload) => createAdminSlot(doctorId, payload),
    meta: {
      successMessage: "Appointment slot added.",
      errorMessage: "We couldn't add the appointment slot. Please try again.",
    },
    onSuccess: () => {
      setSlotModalOpen(false);
      setSlotForm(emptySlotForm);
      setSlotError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "slots"] });
    },
    onError: (err) =>
      setSlotError(
        getUserErrorMessage(
          err,
          "We couldn't add the appointment slot. Please try again.",
        ),
      ),
  });

  const deleteSlotMutation = useMutation({
    mutationFn: (id) => deleteAdminSlot(id),
    meta: {
      successMessage: "Appointment slot deleted.",
      errorMessage:
        "We couldn't delete the appointment slot. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "slots"] });
    },
  });

  if (doctorQuery.isLoading)
    return (
      <DashboardLayout title="Doctor">
        <Loader />
      </DashboardLayout>
    );
  if (doctorQuery.isError) {
    if (doctorQuery.error?.isNotFound())
      return <Navigate to="/admin/doctors" replace />;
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
    if (
      serviceForm.discountPercent === "" ||
      serviceForm.discountPercent === null
    ) {
      base.discountPercent = null;
    } else {
      const d = Number(serviceForm.discountPercent);
      if (Number.isNaN(d) || d < 0 || d > 100) {
        setServiceError("Discount must be 0-100.");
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
    const parsedLocation = parseDoctorLocation(doctorForm);
    if (parsedLocation.error) {
      setDoctorError(parsedLocation.error);
      return;
    }
    const payload = {
      name: doctorForm.name,
      categoryId: doctorForm.categoryId,
      bio: doctorForm.bio || null,
      ...parsedLocation.location,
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
    >
      <Link
        to="/admin/doctors"
        className="mb-4 inline-flex items-center gap-2 text-xs font-semibold text-body transition hover:text-brand"
      >
        <ArrowLeftIcon />
        Back to doctors
      </Link>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <AdminDoctorSummary
          doctor={doctor}
          onEdit={() => setEditDoctorOpen(true)}
        />
        <AdminDoctorServices
          services={services}
          isLoading={servicesQuery.isLoading}
          onCreate={openCreateService}
          onEdit={openEditService}
          onDeactivate={(service) =>
            setConfirm({ kind: "deactivate-service", service })
          }
          onDelete={(service) =>
            setConfirm({ kind: "delete-service", service })
          }
        />
      </div>

      <AdminDoctorSlots
        slots={slots}
        isLoading={slotsQuery.isLoading}
        onRefresh={() => slotsQuery.refetch()}
        onCreate={() => {
          setSlotForm(emptySlotForm);
          setSlotError("");
          setSlotModalOpen(true);
        }}
        onDelete={(slot) => setConfirm({ kind: "delete-slot", slot })}
      />

      <AdminServiceModal
        open={serviceModalOpen}
        editingService={editingService}
        form={serviceForm}
        error={serviceError}
        isPending={
          createServiceMutation.isPending || updateServiceMutation.isPending
        }
        onClose={() => {
          setServiceModalOpen(false);
          setEditingService(null);
        }}
        onChange={setServiceForm}
        onSubmit={handleServiceSubmit}
      />

      <AdminSlotModal
        open={slotModalOpen}
        form={slotForm}
        error={slotError}
        isPending={createSlotMutation.isPending}
        onClose={() => setSlotModalOpen(false)}
        onChange={setSlotForm}
        onSubmit={handleSlotSubmit}
      />

      <AdminDoctorEditModal
        open={editDoctorOpen}
        form={doctorForm}
        categories={categoriesQuery.data}
        error={doctorError}
        isPending={updateDoctorMutation.isPending}
        onClose={() => setEditDoctorOpen(false)}
        onChange={setDoctorForm}
        onSubmit={handleDoctorSubmit}
      />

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
        message={`Delete the ${formatTime(confirm?.slot?.startsAt)} – ${formatTime(confirm?.slot?.endsAt)} slot? Available and blocked slots can be deleted.`}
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
