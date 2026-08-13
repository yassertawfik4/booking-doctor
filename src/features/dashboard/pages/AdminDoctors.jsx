import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import AdminDoctorEditModal from "../components/AdminDoctorEditModal";
import AdminDoctorsTable from "../components/AdminDoctorsTable";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import FilterChips from "../components/FilterChips";
import PageError from "../components/PageError";
import Pagination from "../components/Pagination";
import RefreshButton from "../components/RefreshButton";
import Loader from "../../../components/ui/Loader";
import { PlusIcon } from "../../../components/icons";
import {
  createAdminDoctor,
  activateAdminDoctor,
  deactivateAdminDoctor,
  deleteAdminDoctor,
  listAdminDoctors,
  updateAdminDoctor,
} from "../api/adminDoctorsApi";
import { listActiveAdminCategories } from "../api/adminCategoriesApi";
import { getUserErrorMessage } from "../../../lib/notifications";
import {
  EMPTY_DOCTOR_LOCATION_FIELDS,
  parseDoctorLocation,
} from "../lib/doctorLocationForm";

const STATUS_FILTERS = ["ALL", "ACTIVE", "DEACTIVATED"];

const emptyForm = {
  name: "",
  categoryId: "",
  bio: "",
  imageFile: null,
  imagePreview: "",
  status: "ACTIVE",
  ...EMPTY_DOCTOR_LOCATION_FIELDS,
};

export default function AdminDoctors() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setSearch(searchInput);
      setPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchInput]);

  const doctorsQuery = useQuery({
    queryKey: ["admin", "doctors", { status, search, page }],
    queryFn: () =>
      listAdminDoctors({
        status: status === "ALL" ? undefined : status,
        search: search || undefined,
        page,
        pageSize: 12,
      }),
    placeholderData: (prev) => prev,
  });

  const categoriesQuery = useQuery({
    queryKey: ["admin", "categories", "active-options"],
    queryFn: listActiveAdminCategories,
  });

  const formInitRef = useRef(false);
  useEffect(() => {
    if (!categoriesQuery.data || formInitRef.current) return;
    formInitRef.current = true;
    setForm((f) =>
      f.categoryId
        ? f
        : { ...f, categoryId: categoriesQuery.data[0]?.id || "" },
    );
  }, [categoriesQuery.data]);

  const createMutation = useMutation({
    mutationFn: createAdminDoctor,
    meta: {
      successMessage: "Doctor created successfully.",
      errorMessage: "We couldn't create the doctor. Please try again.",
    },
    onSuccess: () => {
      setFormOpen(false);
      setForm({
        ...emptyForm,
        categoryId: categoriesQuery.data?.[0]?.id || "",
      });
      setFormError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
    },
    onError: (err) =>
      setFormError(
        getUserErrorMessage(
          err,
          "We couldn't create the doctor. Please try again.",
        ),
      ),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminDoctor(id, payload),
    meta: {
      successMessage: "Doctor updated successfully.",
      errorMessage: "We couldn't update the doctor. Please try again.",
    },
    onSuccess: () => {
      setFormOpen(false);
      setEditing(null);
      setForm({
        ...emptyForm,
        categoryId: categoriesQuery.data?.[0]?.id || "",
      });
      setFormError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctor"] });
    },
    onError: (err) =>
      setFormError(
        getUserErrorMessage(
          err,
          "We couldn't update the doctor. Please try again.",
        ),
      ),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateAdminDoctor,
    meta: {
      successMessage: "Doctor deactivated.",
      errorMessage: "We couldn't deactivate the doctor. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctor"] });
    },
  });

  const activateMutation = useMutation({
    mutationFn: activateAdminDoctor,
    meta: {
      successMessage: "Doctor activated.",
      errorMessage: "We couldn't activate the doctor. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctors"] });
      queryClient.invalidateQueries({ queryKey: ["doctor"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminDoctor,
    meta: {
      successMessage: "Doctor deleted.",
      errorMessage: "We couldn't delete the doctor. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
    onError: (err) =>
      setConfirm((current) => ({
        ...current,
        error: getUserErrorMessage(
          err,
          "We couldn't delete the doctor. Please try again.",
        ),
      })),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.name || !form.categoryId) {
      setFormError("Name and category are required.");
      return;
    }
    const parsedLocation = parseDoctorLocation(form);
    if (parsedLocation.error) {
      setFormError(parsedLocation.error);
      return;
    }
    if (editing) {
      const payload = {
        name: form.name,
        categoryId: form.categoryId,
        bio: form.bio || null,
        status: form.status,
        ...parsedLocation.location,
      };
      if (form.imageFile) payload.imageFile = form.imageFile;
      updateMutation.mutate({ id: editing.id, payload });
    } else {
      const payload = {
        name: form.name,
        categoryId: form.categoryId,
        bio: form.bio || null,
        ...parsedLocation.location,
      };
      if (form.imageFile) payload.imageFile = form.imageFile;
      createMutation.mutate(payload);
    }
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, categoryId: categoriesQuery.data?.[0]?.id || "" });
    setFormError("");
    setFormOpen(true);
  };

  const doctors = doctorsQuery.data?.doctors ?? [];
  const total = doctorsQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 12));

  return (
    <DashboardLayout
      title="Doctors"
      subtitle={`${total} total • ${doctors.filter((d) => d.status === "ACTIVE").length} active`}
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand shadow-sm transition hover:bg-brand-dark"
        >
          <PlusIcon />
          New doctor
        </button>
      }
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex-1">
          <input
            type="text"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by name or category…"
            className="w-full rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-brand"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <FilterChips
            items={STATUS_FILTERS}
            value={status}
            className="contents"
            onChange={(nextStatus) => {
              setStatus(nextStatus);
              setPage(1);
            }}
          />
          <RefreshButton onClick={() => doctorsQuery.refetch()} />
        </div>
      </div>

      {doctorsQuery.isError ? <PageError error={doctorsQuery.error} /> : null}

      {doctorsQuery.isLoading ? (
        <Loader />
      ) : doctors.length === 0 ? (
        <EmptyState
          title="No doctors yet"
          description="Add your first doctor to start accepting bookings."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand"
            >
              <PlusIcon />
              New doctor
            </button>
          }
        />
      ) : (
        <AdminDoctorsTable
          doctors={doctors}
          onManage={(doctor) => navigate(`/admin/doctors/${doctor.id}`)}
          onDeactivate={(doctor) =>
            setConfirm({
              kind: "deactivate",
              doctor,
              error: "",
            })
          }
          onActivate={(doctor) => setConfirm({ kind: "activate", doctor })}
        />
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <AdminDoctorEditModal
        open={formOpen}
        form={form}
        categories={categoriesQuery.data}
        error={formError}
        isPending={createMutation.isPending || updateMutation.isPending}
        title={editing ? "Edit doctor" : "Add new doctor"}
        formId="doctor-form"
        nameLabel="Full name"
        namePlaceholder="Dr. Jane Smith"
        bioHint="Up to 2000 characters"
        bioPlaceholder="Short biography…"
        bioClassName="w-full resize-y rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none placeholder:text-muted focus:border-brand"
        submitLabel={
          createMutation.isPending || updateMutation.isPending
            ? "Saving…"
            : editing
              ? "Save"
              : "Create doctor"
        }
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
          setFormError("");
        }}
        onChange={setForm}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={confirm?.kind === "deactivate"}
        title="Deactivate doctor"
        message={`Deactivate ${confirm?.doctor?.name}? They will be hidden from the public catalog but historical records are preserved.`}
        confirmLabel="Deactivate"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.doctor?.id;
          if (id) deactivateMutation.mutate(id);
        }}
        busy={deactivateMutation.isPending}
      />

      <ConfirmDialog
        open={confirm?.kind === "delete"}
        title="Delete doctor"
        message={
          confirm?.error
            ? confirm.error
            : `Delete ${confirm?.doctor?.name}? This is only allowed for doctors without history.`
        }
        confirmLabel="Delete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.doctor?.id;
          if (id) deleteMutation.mutate(id);
        }}
        busy={deleteMutation.isPending}
      />

      <ConfirmDialog
        open={confirm?.kind === "activate"}
        title="Activate doctor"
        message={`Activate ${confirm?.doctor?.name}? They will appear in the public catalog and accept bookings again.`}
        confirmLabel="Activate"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.doctor?.id;
          if (id) activateMutation.mutate(id);
        }}
        busy={activateMutation.isPending}
        tone="brand"
      />
    </DashboardLayout>
  );
}
