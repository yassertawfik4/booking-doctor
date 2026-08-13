import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../components/DashboardLayout";
import AdminLaboratoriesTable from "../components/AdminLaboratoriesTable";
import AdminLaboratoryModal from "../components/AdminLaboratoryModal";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import FilterChips from "../components/FilterChips";
import PageError from "../components/PageError";
import Pagination from "../components/Pagination";
import RefreshButton from "../components/RefreshButton";
import Loader from "../../../components/ui/Loader";
import { PlusIcon } from "../../../components/icons";
import {
  activateAdminLaboratory,
  createAdminLaboratory,
  deactivateAdminLaboratory,
  listAdminLaboratories,
} from "../api/adminLaboratoriesApi";
import { getUserErrorMessage } from "../../../lib/notifications";
import {
  EMPTY_LABORATORY_FORM,
  laboratoryPayload,
} from "../lib/laboratoryForm";

const STATUS_FILTERS = ["ALL", "ACTIVE", "DEACTIVATED"];
const PAGE_SIZE = 12;

export default function AdminLaboratories() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_LABORATORY_FORM);
  const [formError, setFormError] = useState("");
  const [confirm, setConfirm] = useState(null);

  useEffect(() => {
    const timeout = window.setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timeout);
  }, [searchInput]);

  const laboratoriesQuery = useQuery({
    queryKey: ["admin", "laboratories", { search, status, page }],
    queryFn: () =>
      listAdminLaboratories({
        search: search || undefined,
        status: status === "ALL" ? undefined : status,
        page,
        pageSize: PAGE_SIZE,
      }),
    placeholderData: (previous) => previous,
  });

  const invalidateLaboratories = () => {
    queryClient.invalidateQueries({ queryKey: ["admin", "laboratories"] });
    queryClient.invalidateQueries({ queryKey: ["laboratories"] });
  };

  const createMutation = useMutation({
    mutationFn: createAdminLaboratory,
    meta: {
      successMessage: "Laboratory created successfully.",
      errorMessage: "We couldn't create the laboratory.",
    },
    onSuccess: () => {
      setFormOpen(false);
      setForm(EMPTY_LABORATORY_FORM);
      setFormError("");
      invalidateLaboratories();
    },
    onError: (error) =>
      setFormError(
        getUserErrorMessage(error, "We couldn't create the laboratory."),
      ),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateAdminLaboratory,
    meta: { successMessage: "Laboratory deactivated." },
    onSuccess: () => {
      setConfirm(null);
      invalidateLaboratories();
    },
  });

  const activateMutation = useMutation({
    mutationFn: activateAdminLaboratory,
    meta: { successMessage: "Laboratory activated." },
    onSuccess: () => {
      setConfirm(null);
      invalidateLaboratories();
    },
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");
    const result = laboratoryPayload(form);
    if (result.error) {
      setFormError(result.error);
      return;
    }
    createMutation.mutate(result.payload);
  };

  const laboratories = laboratoriesQuery.data?.laboratories ?? [];
  const total = laboratoriesQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <DashboardLayout
      title="Laboratories"
      subtitle={`${total} total`}
      action={
        <button
          type="button"
          onClick={() => {
            setForm(EMPTY_LABORATORY_FORM);
            setFormError("");
            setFormOpen(true);
          }}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-on-brand shadow-sm transition hover:bg-brand-dark"
        >
          <PlusIcon /> New laboratory
        </button>
      }
    >
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="search"
          value={searchInput}
          onChange={(event) => setSearchInput(event.target.value)}
          placeholder="Search by laboratory, city, or area…"
          className="min-w-0 flex-1 rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none placeholder:text-muted focus:border-brand"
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
          <RefreshButton onClick={() => laboratoriesQuery.refetch()} />
        </div>
      </div>

      {laboratoriesQuery.isError ? <PageError error={laboratoriesQuery.error} /> : null}
      {laboratoriesQuery.isLoading ? (
        <Loader />
      ) : laboratories.length === 0 ? (
        <EmptyState
          title="No laboratories found"
          description="Add a laboratory or try a different filter."
        />
      ) : (
        <AdminLaboratoriesTable
          laboratories={laboratories}
          onManage={(laboratory) =>
            navigate(`/admin/laboratories/${laboratory.id}`)
          }
          onDeactivate={(laboratory) =>
            setConfirm({ kind: "deactivate", laboratory })
          }
          onActivate={(laboratory) =>
            setConfirm({ kind: "activate", laboratory })
          }
        />
      )}

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      <AdminLaboratoryModal
        open={formOpen}
        editing={false}
        form={form}
        error={formError}
        isPending={createMutation.isPending}
        onClose={() => setFormOpen(false)}
        onChange={setForm}
        onSubmit={handleSubmit}
      />

      <ConfirmDialog
        open={confirm?.kind === "deactivate"}
        title="Deactivate laboratory"
        message={`Deactivate ${confirm?.laboratory?.name}? It and its tests will be hidden from patients.`}
        confirmLabel="Deactivate"
        busy={deactivateMutation.isPending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.laboratory?.id;
          if (id) deactivateMutation.mutate(id);
        }}
      />
      <ConfirmDialog
        open={confirm?.kind === "activate"}
        title="Activate laboratory"
        message={`Activate ${confirm?.laboratory?.name}? It will return to the public catalog.`}
        confirmLabel="Activate"
        tone="brand"
        busy={activateMutation.isPending}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.laboratory?.id;
          if (id) activateMutation.mutate(id);
        }}
      />
    </DashboardLayout>
  );
}
