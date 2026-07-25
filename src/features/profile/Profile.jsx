import { useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../auth/hooks/useAuth.js";
import {
  changePassword as changePasswordRequest,
  unlinkSocial as unlinkSocialRequest,
} from "../auth/api/authApi";
import { API_BASE } from "../../lib/api";
import { useNavigate } from "react-router-dom";
import {
  ArrowRightIcon,
  CheckIcon,
  EditIcon,
  GoogleIcon,
  FacebookIcon,
  InfoIcon,
  LogoutIcon,
  TrashIcon,
} from "../../components/icons";
import { formatDateLong } from "../../lib/format";

function formatDate(value) {
  if (!value) return "—";
  return formatDateLong(value);
}

function initialsOf(name) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((p) => p[0]?.toUpperCase() || "").join("");
}

const providers = [
  { id: "google", label: "Google", Icon: GoogleIcon },
  { id: "facebook", label: "Facebook", Icon: FacebookIcon },
];

function Profile() {
  const { user, signOut, refresh } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const linkedProviders = useMemo(
    () => user?.linkedSocialProviders?.map((p) => p.provider) ?? [],
    [user],
  );

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    revoke: true,
  });
  const [pwError, setPwError] = useState("");
  const [pwOk, setPwOk] = useState(false);

  const changePasswordMutation = useMutation({
    mutationFn: changePasswordRequest,
    onSuccess: () => {
      setPwError("");
      setPwOk(true);
      setPwForm({ currentPassword: "", newPassword: "", revoke: true });
    },
    onError: (err) => {
      setPwError(
        err?.message || "Failed to change your password. Please try again.",
      );
    },
  });

  const unlinkMutation = useMutation({
    mutationFn: unlinkSocialRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["auth", "me"] });
      refresh?.();
    },
  });

  const handleLinkProvider = (provider) => {
    const url = `${API_BASE}/api/auth/link-social`;
    const callbackURL = `${window.location.origin}/profile`;
    fetch(url, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ provider, callbackURL }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => {
        if (data?.url) {
          window.location.href = data.url;
        }
      })
      .catch(() => {});
  };

  const handleUnlink = (provider) => {
    if (
      !window.confirm(
        `Unlink your ${provider} account? You can re-link it later.`,
      )
    )
      return;
    unlinkMutation.mutate(provider);
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    setPwError("");
    setPwOk(false);
    if (pwForm.newPassword.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: pwForm.currentPassword,
      newPassword: pwForm.newPassword,
      revokeOtherSessions: pwForm.revoke,
    });
  };

  if (!user) {
    return (
      <main className="flex min-h-[60vh] items-center justify-center bg-page px-6">
        <div className="rounded-2xl border border-line/30 bg-card p-8 text-center text-sm text-body">
          Loading your profile…
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-page">
      <section className="border-b border-line/20 bg-surface">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-12 lg:grid-cols-[18rem_1fr] lg:py-16">
          <div className="flex flex-col items-center text-center">
            <div className="flex size-28 items-center justify-center rounded-full bg-gradient-to-br from-brand to-brand-accent text-3xl font-extrabold text-white shadow-lg">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.name}
                  className="size-full rounded-full object-cover"
                />
              ) : (
                initialsOf(user.name)
              )}
            </div>
            <h1 className="mt-4 text-2xl font-extrabold text-ink">
              {user.name}
            </h1>
            <p className="text-sm text-body">{user.email}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <span
                className={
                  "rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] " +
                  (user.isActive
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-red-100 text-red-700")
                }
              >
                {user.isActive ? "Active" : "Suspended"}
              </span>
              {user.role === "admin" ? (
                <span className="rounded-full bg-brand/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-brand">
                  Admin
                </span>
              ) : null}
              {user.emailVerified ? (
                <span className="rounded-full bg-brand/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-brand">
                  Email verified
                </span>
              ) : (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.08em] text-amber-700">
                  Email not verified
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={signOut}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-line/30 bg-card px-4 py-2.5 text-sm font-semibold text-ink transition hover:bg-gray-50"
            >
              <LogoutIcon />
              Sign out
            </button>
          </div>

          <div className="grid gap-6">
            <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  <InfoIcon />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                    Account information
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-ink">
                    Your details
                  </h2>
                </div>
              </div>

              <dl className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Full name
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink">
                    {user.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Email
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink">
                    {user.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Phone
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink">
                    {user.phoneNumber || (
                      <span className="text-muted">Not set</span>
                    )}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
                    Member since
                  </dt>
                  <dd className="mt-1 text-sm font-semibold text-ink">
                    {formatDate(user.createdAt)}
                  </dd>
                </div>
              </dl>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate("/doctors")}
                  className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-dark"
                >
                  Find a doctor
                  <ArrowRightIcon />
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/bookings")}
                  className="inline-flex items-center gap-2 rounded-xl border border-line/30 bg-card px-4 py-2 text-sm font-semibold text-ink transition hover:bg-gray-50"
                >
                  My bookings
                  <ArrowRightIcon />
                </button>
              </div>
            </article>

            <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  <GoogleIcon className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                    Connected accounts
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-ink">
                    Social sign-in
                  </h2>
                </div>
              </div>

              <ul className="mt-6 space-y-3">
                {providers.map(({ id, label, Icon }) => {
                  const isLinked = linkedProviders.includes(id);
                  return (
                    <li
                      key={id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-line/20 px-4 py-3"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex size-9 items-center justify-center rounded-xl bg-surface text-ink">
                          <Icon className="size-5" />
                        </span>
                        <div>
                          <p className="text-sm font-bold text-ink">{label}</p>
                          <p className="text-[11px] text-muted">
                            {isLinked ? "Linked to your account" : "Not linked"}
                          </p>
                        </div>
                      </div>
                      {isLinked ? (
                        <button
                          type="button"
                          onClick={() => handleUnlink(id)}
                          disabled={unlinkMutation.isPending}
                          className="inline-flex items-center gap-1 rounded-lg border border-line/30 bg-card px-3 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50"
                        >
                          <TrashIcon className="size-3.5" />
                          Unlink
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleLinkProvider(id)}
                          className="rounded-lg bg-brand px-3 py-1.5 text-xs font-bold text-white transition hover:bg-brand-dark"
                        >
                          Link
                        </button>
                      )}
                    </li>
                  );
                })}
              </ul>
            </article>

            <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-3">
                <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
                  <EditIcon />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
                    Security
                  </p>
                  <h2 className="mt-1 text-xl font-bold text-ink">
                    Change password
                  </h2>
                </div>
              </div>

              <form
                onSubmit={handleChangePassword}
                className="mt-6 flex flex-col gap-4"
              >
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-body">
                    Current password
                  </label>
                  <input
                    type="password"
                    value={pwForm.currentPassword}
                    onChange={(e) =>
                      setPwForm((f) => ({
                        ...f,
                        currentPassword: e.target.value,
                      }))
                    }
                    className="rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
                    autoComplete="current-password"
                    required
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-medium text-body">
                    New password
                  </label>
                  <input
                    type="password"
                    value={pwForm.newPassword}
                    onChange={(e) =>
                      setPwForm((f) => ({ ...f, newPassword: e.target.value }))
                    }
                    className="rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                </div>
                <label className="flex items-center gap-2 text-sm text-body">
                  <input
                    type="checkbox"
                    checked={pwForm.revoke}
                    onChange={(e) =>
                      setPwForm((f) => ({ ...f, revoke: e.target.checked }))
                    }
                    className="size-4 cursor-pointer rounded border-line accent-brand-accent"
                  />
                  Sign out of other devices after changing
                </label>

                {pwError ? (
                  <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                    {pwError}
                  </p>
                ) : null}
                {pwOk ? (
                  <p className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
                    <CheckIcon className="size-4" />
                    Password updated.
                  </p>
                ) : null}

                <button
                  type="submit"
                  disabled={changePasswordMutation.isPending}
                  className="inline-flex w-fit items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-dark disabled:opacity-60"
                >
                  {changePasswordMutation.isPending
                    ? "Updating…"
                    : "Update password"}
                </button>
              </form>
            </article>
          </div>
        </div>
      </section>
    </main>
  );
}

export default Profile;
