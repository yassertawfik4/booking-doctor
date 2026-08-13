import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import AdminCategoriesTable from "../components/AdminCategoriesTable";
import AdminCategoryModal from "../components/AdminCategoryModal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import FilterChips from "../components/FilterChips";
import PageError from "../components/PageError";
import Pagination from "../components/Pagination";
import RefreshButton from "../components/RefreshButton";
import Loader from "../../../components/ui/Loader";
import { PlusIcon } from "../../../components/icons";
import {
  createAdminCategory,
  deactivateAdminCategory,
  deleteAdminCategory,
  listAdminCategories,
  updateAdminCategory,
} from "../api/adminCategoriesApi";
import { getUserErrorMessage } from "../../../lib/notifications";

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
    meta: {
      successMessage: "Category created successfully.",
      errorMessage: "We couldn't create the category. Please try again.",
    },
    onSuccess: () => {
      setFormOpen(false);
      setForm(emptyForm);
      setFormError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "stats"] });
    },
    onError: (err) =>
      setFormError(
        getUserErrorMessage(
          err,
          "We couldn't create the category. Please try again.",
        ),
      ),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminCategory(id, payload),
    meta: {
      successMessage: "Category updated successfully.",
      errorMessage: "We couldn't update the category. Please try again.",
    },
    onSuccess: () => {
      setFormOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setFormError("");
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) =>
      setFormError(
        getUserErrorMessage(
          err,
          "We couldn't update the category. Please try again.",
        ),
      ),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateAdminCategory,
    meta: {
      successMessage: "Category deactivated.",
      errorMessage: "We couldn't deactivate the category. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminCategory,
    meta: {
      successMessage: "Category deleted.",
      errorMessage: "We couldn't delete the category. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "categories"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
    },
    onError: (err) =>
      setConfirm((current) => ({
        ...current,
        error: getUserErrorMessage(
          err,
          "We couldn't delete the category. Please try again.",
        ),
      })),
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
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand shadow-sm transition hover:bg-brand-dark"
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
          <FilterChips
            items={STATUS_FILTERS}
            value={status}
            className="contents"
            onChange={(nextStatus) => {
              setStatus(nextStatus);
              setPage(1);
            }}
          />
          <RefreshButton onClick={() => categoriesQuery.refetch()} />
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
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand"
            >
              <PlusIcon />
              New category
            </button>
          }
        />
      ) : (
        <AdminCategoriesTable
          categories={categories}
          onEdit={openEdit}
          onDeactivate={(category) =>
            setConfirm({ kind: "deactivate", category })
          }
          onDelete={(category) =>
            setConfirm({ kind: "delete", category })
          }
        />
      )}

      <Pagination
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
      />

      <AdminCategoryModal
        open={formOpen}
        editing={editing}
        form={form}
        error={formError}
        isPending={createMutation.isPending || updateMutation.isPending}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onChange={setForm}
        onSubmit={handleSubmit}
      />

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
