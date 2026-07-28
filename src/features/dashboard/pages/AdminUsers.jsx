import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import DashboardLayout from "../DashboardLayout";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import PageError from "../components/PageError";
import Loader from "../../../components/ui/Loader";
import { Select } from "../components/FormFields";
import { RefreshIcon, ShieldBanIcon, EditIcon } from "../../../components/icons";
import {
  changeAdminUserRole,
  deactivateAdminUser,
  listAdminUsers,
} from "../api/adminUsersApi";
import { formatDateLong } from "../../../lib/format";

const ROLE_FILTERS = ["ALL", "user", "admin"];

export default function AdminUsers() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [role, setRole] = useState("ALL");
  const [search, setSearch] = useState("");
  const [isActive, setIsActive] = useState("");
  const [confirm, setConfirm] = useState(null);

  const usersQuery = useQuery({
    queryKey: ["admin", "users", { role, search, isActive, page }],
    queryFn: () =>
      listAdminUsers({
        role: role === "ALL" ? undefined : role,
        isActive: isActive === "" ? undefined : isActive === "true",
        search: search || undefined,
        page,
        pageSize: 20,
      }),
    placeholderData: (prev) => prev,
  });

  const roleMutation = useMutation({
    mutationFn: ({ id, role: newRole }) => changeAdminUserRole(id, newRole),
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
    onError: (err) => setConfirm((c) => ({ ...c, error: err?.message })),
  });

  const deactivateMutation = useMutation({
    mutationFn: deactivateAdminUser,
    onSuccess: () => {
      setConfirm(null);
      queryClient.invalidateQueries({ queryKey: ["admin", "users"] });
    },
  });

  const users = usersQuery.data?.users ?? [];
  const total = usersQuery.data?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / 20));

  return (
    <DashboardLayout
      title="Users"
      subtitle={`${total} total`}
      action={
        <button
          type="button"
          onClick={() => usersQuery.refetch()}
          className="rounded-lg border border-line/30 bg-card p-2 text-body transition hover:bg-surface"
          aria-label="Refresh"
        >
          <RefreshIcon />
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
          placeholder="Search by name or email…"
          className="w-full flex-1 rounded-xl border border-line bg-card px-3 py-2 text-sm text-ink outline-none focus:border-brand"
        />
        <div className="flex flex-wrap items-center gap-2">
          {ROLE_FILTERS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => {
                setRole(r);
                setPage(1);
              }}
              className={
                "rounded-lg border px-3 py-1.5 text-xs font-semibold transition " +
                (role === r
                  ? "border-brand bg-brand text-white"
                  : "border-line/30 bg-card text-body hover:border-brand/40")
              }
            >
              {r}
            </button>
          ))}
          <Select
            value={isActive}
            onChange={(e) => {
              setIsActive(e.target.value);
              setPage(1);
            }}
            className="w-auto"
          >
            <option value="">All status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </Select>
        </div>
      </div>

      {usersQuery.isError ? <PageError error={usersQuery.error} /> : null}

      {usersQuery.isLoading ? (
        <Loader />
      ) : users.length === 0 ? (
        <EmptyState title="No users" description="Try a different filter." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line/25 bg-card shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-surface text-left text-[11px] font-bold uppercase tracking-[0.08em] text-muted">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Joined</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr
                    key={u.id}
                    className="border-t border-line/15 transition hover:bg-surface/60"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-ink">{u.name}</p>
                      <p className="text-[11px] text-muted">{u.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                          (u.role === "admin"
                            ? "bg-brand/10 text-brand"
                            : "bg-surface text-body")
                        }
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={
                          "rounded-full px-2 py-0.5 text-[10px] font-bold " +
                          (u.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-50 text-red-600")
                        }
                      >
                        {u.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-body">
                      {formatDateLong(u.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() =>
                            setConfirm({
                              kind: "role",
                              user: u,
                              nextRole: u.role === "admin" ? "user" : "admin",
                            })
                          }
                          className="rounded-lg p-1.5 text-body transition hover:bg-surface hover:text-ink"
                          title="Change role"
                        >
                          <EditIcon />
                        </button>
                        {u.isActive ? (
                          <button
                            type="button"
                            onClick={() =>
                              setConfirm({ kind: "deactivate", user: u })
                            }
                            className="rounded-lg p-1.5 text-body transition hover:bg-red-50 hover:text-red-600"
                            title="Deactivate"
                          >
                            <ShieldBanIcon />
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

      <ConfirmDialog
        open={confirm?.kind === "role"}
        title={`Change role to ${confirm?.nextRole}?`}
        message={
          confirm?.error
            ? confirm.error
            : `Switch ${confirm?.user?.name} (${confirm?.user?.role}) to ${confirm?.nextRole}?`
        }
        confirmLabel={`Set ${confirm?.nextRole}`}
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.user?.id;
          const nextRole = confirm?.nextRole;
          if (id && nextRole) roleMutation.mutate({ id, role: nextRole });
        }}
        busy={roleMutation.isPending}
        tone="brand"
      />
      <ConfirmDialog
        open={confirm?.kind === "deactivate"}
        title="Deactivate user"
        message={`Deactivate ${confirm?.user?.name}? They will be signed out and unable to log in.`}
        confirmLabel="Deactivate"
        onCancel={() => setConfirm(null)}
        onConfirm={() => {
          const id = confirm?.user?.id;
          if (id) deactivateMutation.mutate(id);
        }}
        busy={deactivateMutation.isPending}
      />
    </DashboardLayout>
  );
}
