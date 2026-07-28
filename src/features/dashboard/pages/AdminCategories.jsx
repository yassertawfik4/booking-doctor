import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../DashboardLayout";
import Modal from "../components/Modal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import { Field, TextInput, Select } from "../components/FormFields";
import { PlusIcon, EditIcon, ShieldBanIcon, TrashIcon, RefreshIcon } from "../../../components/icons";
import {
  createAdminCategory,
  deactivateAdminCategory,
  deleteAdminCategory,
  listAdminCategories,
  updateAdminCategory,
} from "../api/adminCategoriesApi";
import { formatDateLong } from "../../../lib/format";

const STATUS_FILTERS = ["ALL", "ACTIVE", "DEACTIVATED"];

const emptyForm = { name: "", status: "ACTIVE" };

export default function AdminCategories() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [confirm, setConfirm] = useState(null);

  const categoriesQuery = useQuery({
    queryKey: ["admin", "categories", { status, search, page }],
    queryFn: () =>
      listAdminCategories({
        status: status === "ALL" ? undefined : status,
        search: search || undefined,
        page,
        pageSize: 20,
      }),
    placeholderData: (prev) => prev,
  });

  const createMutation = useMutation({
    mutationFn: createAdminCategory,
    onSuccess: () => {
      setFormOpen(false);
      setForm(emptyForm);
      setFormError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
    onError: (err) => setFormError(err?.message || "Failed to create category."),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminCategory(id, payload),
    onSuccess: () => {
      setFormOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setFormError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => setFormError(err?.message || "Failed to update category."),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateAdminCategory,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminCategory,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) => setConfirm((c) => ({ ...c, error: err?.message })),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name || "", status: cat.status || "ACTIVE" });
    setFormError("");
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    if (!form.name.trim()) {
      setFormError("Name is required.");
      return;
    }
    if (editing) {
      updateMutation.mutate({
        id: editing.id,
        payload: { name: form.name.trim(), status: form.status },
      });
    } else {
      createMutation.mutate({ name: form.name.trim(), status: form.status });
    }
  };

  const categories = categoriesQuery.data?.categories ?? [];
  const total = categoriesQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <DashboardLayout
      title="Categories"
      subtitle={`${total} total`}
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white shadow-sm transition hover:bg-brand-dark"
        >
          <PlusIcon />
          New category
        </button>
      }
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name…"
          className="w-full flex-1 rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-brand"
        />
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
            onClick={() => categoriesQuery.refetch()}
            className="rounded-lg border border-line/30 bg-card p-2 text-body transition hover:bg-surface"
            aria-label="Refresh"
          >
            <RefreshIcon />
          </button>
        </div>
      </div>

      {categoriesQuery.isError ? <PageError error={categoriesQuery.error} /> : null}

      {categoriesQuery.isLoading ? (
        <Loader />
      ) : categories.length === 0 ? (
        <EmptyState
          title="No categories"
          description="Add a specialty to group doctors under."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white"
            >
              <PlusIcon />
              New category
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-surface text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Created</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((c) => (
                  <tr
                    key={c.id}
                    className="border-t border-line/15 transition hover:bg-surface/60"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{c.name}</p>
                      <p className="text-[11px] text-muted">{c.id}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                          (c.status === "ACTIVE"
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-50 text-red-600")
                        }
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-body">
                      {formatDateLong(c.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => openEdit(c)}
                          className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink"
                        >
                          <EditIcon />
                        </button>
                        {c.status === "ACTIVE" ? (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirm({ kind: "deactivate", category: c })
                            }
                            className="rounded-lg p-1.5 text-body transition hover:bg-amber-50 hover:text-amber-600"
                            title="Deactivate"
                            aria-label="Deactivate"
                          >
                            <ShieldBanIcon />
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() =>
                            setConfirm({ kind: "delete", category: c })
                          }
                          className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                        >
                          <TrashIcon />
                        </button>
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
        }}
        title={editing ? "Edit category" : "New category"}
        footer={
          <>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditing(null);
              }}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface"
            >
              Cancel
            </button>
            <button
              type="submit"
              form="category-form"
              disabled={createMutation.isPending || updateMutation.isPending}
              className="rounded-lg bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
            >
              {editing ? "Save" : "Create"}
            </button>
          </>
        }
      >
        <form
          id="category-form"
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <Field label="Name" required>
              <TextInput
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Cardiology"
              />
            </Field>
          </div>
          <Field label="Status">
            <Select
              value={form.status}
              onChange={(e) => setForm((f) => ({ ...f, status: e.target.value }))}
            >
              <option value="ACTIVE">ACTIVE</option>
              <option value="DEACTIVATED">DEACTIVATED</option>
            </Select>
          </Field>
          {formError ? (
            <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700 sm:col-span-2">
              {formError}
            </p>
          ) : null}
        </form>
      </Modal>

      <ConfirmDialog
        open={confirm?.kind === "deactivate"}
        title="Deactivate category"
        message={`Deactivate "${confirm?.category?.name}"? Doctors in this category will be hidden from the public catalog.`}
        confirmLabel="Deactivate"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.category?.id;
          if (id) deactivateMutation.mutate(id);
        }}
        busy={deactivateMutation.isPending}
      />
      <ConfirmDialog
        open={confirm?.kind === "delete"}
        title="Delete category"
        message={
          confirm?.error
            ? confirm.error
            : `Delete "${confirm?.category?.name}"? Only allowed when no doctor uses it.`
        }
        confirmLabel="Delete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.category?.id;
          if (id) deleteMutation.mutate(id);
        }}
        busy={deleteMutation.isPending}
      />
    </DashboardLayout>
  );
}
