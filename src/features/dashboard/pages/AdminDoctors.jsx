import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../DashboardLayout";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { Field, TextInput, Textarea, Select } from "../components/FormFields";
import { PlusIcon, EditIcon, TrashIcon, RefreshIcon } from "../../../components/icons";
import {
  createAdminDoctor,
  deactivateAdminDoctor,
  deleteAdminDoctor,
  listAdminDoctors,
  updateAdminDoctor,
} from "../api/adminDoctorsApi";
import { listCategories } from "../../categories/api/categoriesApi";
import { formatDateLong } from "../../../lib/format";

const STATUS_FILTERS = ["ALL", "ACTIVE", "DEACTIVATED"];

const emptyForm = { name: "", categoryId: "", bio: "", imageFile: null, imagePreview: "", status: "ACTIVE" };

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
    queryKey: ["categories"],
    queryFn: listCategories,
    staleTime: 5 * 60_000,
  });

  const formInitRef = useRef(false);
  useEffect(() => {
    if (!categoriesQuery.data || formInitRef.current) return;
    formInitRef.current = true;
    setForm((f) =>
      f.categoryId ? f : { ...f, categoryId: categoriesQuery.data[0]?.id || "" },
    );
  }, [categoriesQuery.data]);

  const createMutation = useMutation({
    mutationFn: createAdminDoctor,
    onSuccess: () => {
      setFormOpen(false);
      setForm({ ...emptyForm, categoryId: categoriesQuery.data?.[0]?.id || "" });
      setFormError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
    onError: (err) => setFormError(err?.message || "Failed to create doctor."),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminDoctor(id, payload),
    onSuccess: () => {
      setFormOpen(false);
      setEditing(null);
      setForm({ ...emptyForm, categoryId: categoriesQuery.data?.[0]?.id || "" });
      setFormError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
    },
    onError: (err) => setFormError(err?.message || "Failed to update doctor."),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateAdminDoctor,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminDoctor,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "doctors"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
    onError: (err) => setConfirm((c) => ({ ...c, error: err?.message })),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.name || !form.categoryId) {
      setFormError("Name and category are required.");
      return;
    }
    if (editing) {
      const payload = {
        name: form.name,
        categoryId: form.categoryId,
        bio: form.bio || null,
        status: form.status,
      };
      if (form.imageFile) payload.imageFile = form.imageFile;
      updateMutation.mutate({ id: editing.id, payload });
    } else {
      const payload = {
        name: form.name,
        categoryId: form.categoryId,
        bio: form.bio || null,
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

  const openEdit = (doctor) => {
    setEditing(doctor);
    setForm({
      name: doctor.name || "",
      categoryId: doctor.category?.id || "",
      bio: doctor.bio || "",
      imageFile: null,
      imagePreview: doctor.imageUrl || "",
      status: doctor.status || "ACTIVE",
    });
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
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark"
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
          <button
            type="button"
            onClick={() => doctorsQuery.refetch()}
            className="rounded-lg border border-line/30 bg-card p-2 text-body transition hover:bg-surface"
            aria-label="Refresh"
          >
            <RefreshIcon />
          </button>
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white"
            >
              <PlusIcon />
              New doctor
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-surface text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-4 py-3">Doctor</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Services</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr
                    key={d.id}
                    className="border-t border-line/15 transition hover:bg-surface/60"
                  >
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <ImageOrFallback
                          src={d.imageUrl}
                          name={d.name}
                          alt=""
                          className="size-9 rounded-full border border-line/20 object-cover"
                          fallbackClassName="size-9 rounded-full border border-line/20 text-xs"
                        />
                        <div>
                          <p className="font-semibold text-ink">{d.name}</p>
                          <p className="text-[11px] text-muted">{d.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-body">
                      {d.category?.name || "—"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                          (d.status === "ACTIVE"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-50 text-red-600")
                        }
                      >
                        {d.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-body">
                      {d.services?.length || 0}
                    </td>
                    <td className="px-4 py-3 text-body">
                      {formatDateLong(d.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/admin/doctors/${d.id}`)}
                          className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink"
                          title="Manage services & offers"
                        >
                          <EditIcon />
                        </button>
                        {d.status === "ACTIVE" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirm({
                                kind: "deactivate",
                                doctor: d,
                                error: "",
                              })
                            }
                            className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                            title="Deactivate"
                          >
                            <TrashIcon />
                          </button>
                        ) : null}
                      </div>
                    </td>
                  </tr>
                ))}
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

      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
          setFormError("");
        }}
        title={editing ? "Edit doctor" : "Add new doctor"}
        size="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditing(null);
                setFormError("");
              }}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="doctor-form"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
            >
              {createMutation.isPending || updateMutation.isPending
                ? "Saving…"
                : editing ? "Save" : "Create doctor"}
            </button>
          </>
        }
      >
        <form
          id="doctor-form"
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <Field label="Full name" required>
            <TextInput
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Dr. Jane Smith"
            />
          </Field>
          <Field label="Category" required>
            <Select
              value={form.categoryId}
              onChange={(e) =>
                setForm((f) => ({ ...f, categoryId: e.target.value }))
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
                {form.imagePreview ? (
                  <ImageOrFallback
                    src={form.imagePreview}
                    name={form.name}
                    alt="Preview"
                    className="size-16 rounded-full border border-line/20 object-cover"
                    fallbackClassName="size-16 rounded-full border border-line/20"
                  />
                ) : (
                  <span className="flex size-16 items-center justify-center rounded-full bg-brand/10 text-xl font-extrabold text-brand">
                    {form.name?.[0]?.toUpperCase() || "?"}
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
                        setForm((f) => ({
                          ...f,
                          imageFile: file,
                          imagePreview: URL.createObjectURL(file),
                        }));
                      }
                    }}
                  />
                </label>
                {form.imagePreview ? (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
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
            <Field label="Bio" hint="Up to 2000 characters">
              <Textarea
                rows={4}
                value={form.bio}
                onChange={(e) => setForm((f) => ({ ...f, bio: e.target.value }))}
                placeholder="Short biography…"
              />
            </Field>
          </div>
          {formError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">
              {formError}
            </p>
          ) : null}
        </form>
      </Modal>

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
    </DashboardLayout>
  );
}
