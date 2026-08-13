import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import AdminAllowedNamesTable from "../components/AdminAllowedNamesTable";
import AdminAllowedNameModal from "../components/AdminAllowedNameModal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import FilterChips from "../components/FilterChips";
import PageError from "../components/PageError";
import Pagination from "../components/Pagination";
import RefreshButton from "../components/RefreshButton";
import Loader from "../../../components/ui/Loader";
import { PlusIcon } from "../../../components/icons";
import {
  createAdminAllowedName,
  deactivateAdminAllowedName,
  deleteAdminAllowedName,
  listAdminAllowedNames,
  updateAdminAllowedName,
} from "../api/adminAllowedNamesApi";
import { getUserErrorMessage } from "../../../lib/notifications";
import { NAME_PARTS, joinFullName, splitFullName } from "../../../lib/fullName";

const STATUS_FILTERS = ["ALL", "ACTIVE", "USED", "DEACTIVATED"];

const emptyForm = {
  firstName: "",
  fatherName: "",
  grandfatherName: "",
  familyName: "",
  status: "ACTIVE",
};


export default function AdminAllowedNames() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [formError, setFormError] = useState("");
  const [confirm, setConfirm] = useState(null);

  const allowedNamesQuery = useQuery({
    queryKey: ["admin", "allowed-names", { status, search, page }],
    queryFn: () =>
      listAdminAllowedNames({
        status: status === "ALL" ? undefined : status,
        search: search || undefined,
        page,
        pageSize: 20,
      }),
    placeholderData: (prev) => prev,
  });

  const invalidate = () =>
    queryClient.invalidateQueries({ queryKey: ["admin", "allowed-names"] });

  const createMutation = useMutation({
    mutationFn: createAdminAllowedName,
    meta: {
      successMessage: "Name added to the allowlist.",
      errorMessage: "We couldn't add this name. Please try again.",
    },
    onSuccess: () => {
      setFormOpen(false);
      setForm(emptyForm);
      setFormError("");
      invalidate();
    },
    onError: (err) =>
      setFormError(
        getUserErrorMessage(err, "We couldn't add this name. Please try again."),
      ),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, payload }) => updateAdminAllowedName(id, payload),
    meta: {
      successMessage: "Allowed name updated.",
      errorMessage: "We couldn't update this name. Please try again.",
    },
    onSuccess: () => {
      setFormOpen(false);
      setEditing(null);
      setForm(emptyForm);
      setFormError("");
      invalidate();
    },
    onError: (err) =>
      setFormError(
        getUserErrorMessage(
          err,
          "We couldn't update this name. Please try again.",
        ),
      ),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateAdminAllowedName,
    meta: {
      successMessage: "Allowed name deactivated.",
      errorMessage: "We couldn't deactivate this name. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteAdminAllowedName,
    meta: {
      successMessage: "Allowed name deleted.",
      errorMessage: "We couldn't delete this name. Please try again.",
    },
    onSuccess: () => {
      setConfirm(null);
      invalidate();
    },
    onError: (err) =>
      setConfirm((current) => ({
        ...current,
        error: getUserErrorMessage(
          err,
          "We couldn't delete this name. Please try again.",
        ),
      })),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormError("");
    setFormOpen(true);
  };

  const openEdit = (entry) => {
    setEditing(entry);
    setForm({
      ...splitFullName(entry.name),
      status: entry.status || "ACTIVE",
    });
    setFormError("");
    setFormOpen(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setFormError("");

    const missing = NAME_PARTS.filter(({ field }) => !form[field].trim());
    if (missing.length) {
      setFormError(
        `${missing.map(({ label }) => label).join(", ")} ${
          missing.length === 1 ? "is" : "are"
        } required.`,
      );
      return;
    }
    // Each box must hold a single word, or the joined name would have more
    // than four and could never be matched at signup.
    const multiWord = NAME_PARTS.filter(({ field }) =>
      /\s/.test(form[field].trim()),
    );
    if (multiWord.length) {
      setFormError(
        `${multiWord.map(({ label }) => label).join(", ")} must be a single word.`,
      );
      return;
    }

    const name = joinFullName(form);

    if (editing) {
      updateMutation.mutate({
        id: editing.id,
        payload: { name, status: form.status },
      });
    } else {
      createMutation.mutate({ name, status: form.status });
    }
  };

  const allowedNames = allowedNamesQuery.data?.allowedNames ?? [];
  const total = allowedNamesQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <DashboardLayout
      title="Allowed names"
      subtitle={`${total} total — only these names can create an account`}
      action={
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand shadow-sm transition hover:bg-brand-dark"
        >
          <PlusIcon />
          Allow a name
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
          <RefreshButton onClick={() => allowedNamesQuery.refetch()} />
        </div>
      </div>

      {allowedNamesQuery.isError ? (
        <PageError error={allowedNamesQuery.error} />
      ) : null}

      {allowedNamesQuery.isLoading ? (
        <Loader />
      ) : allowedNames.length === 0 ? (
        <EmptyState
          title="No allowed names yet"
          description="Nobody can register until you add their full four-part name here."
          action={
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand"
            >
              <PlusIcon />
              Allow a name
            </button>
          }
        />
      ) : (
        <AdminAllowedNamesTable
          allowedNames={allowedNames}
          onEdit={openEdit}
          onDeactivate={(entry) => setConfirm({ kind: "deactivate", entry })}
          onDelete={(entry) => setConfirm({ kind: "delete", entry })}
        />
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <AdminAllowedNameModal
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
        title="Deactivate allowed name"
        message={`Deactivate "${confirm?.entry?.name}"? They will no longer be able to create an account.`}
        confirmLabel="Deactivate"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.entry?.id;
          if (id) deactivateMutation.mutate(id);
        }}
        busy={deactivateMutation.isPending}
      />
      <ConfirmDialog
        open={confirm?.kind === "delete"}
        title="Delete allowed name"
        message={
          confirm?.error
            ? confirm.error
            : `Delete "${confirm?.entry?.name}"? This also removes the record of who used it.`
        }
        confirmLabel="Delete"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.entry?.id;
          if (id) deleteMutation.mutate(id);
        }}
        busy={deleteMutation.isPending}
      />
    </DashboardLayout>
  );
}
