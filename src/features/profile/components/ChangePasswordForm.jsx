import { CheckIcon, EditIcon } from "../../../components/icons";

export default function ChangePasswordForm({
  form,
  error,
  success,
  isPending,
  onChange,
  onSubmit,
}) {
  return (
    <article className="rounded-3xl border border-line/25 bg-card p-6 shadow-sm sm:p-8">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-2xl bg-brand/10 text-brand">
          <EditIcon />
        </span>
        <div>
          <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
            Security
          </p>
          <h2 className="mt-1 text-xl font-bold text-ink">Change password</h2>
        </div>
      </div>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-body">
            Current password
          </label>
          <input
            type="password"
            value={form.currentPassword}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                currentPassword: event.target.value,
              }))
            }
            className="rounded-xl border border-line bg-card px-3 py-2.5 text-sm text-ink outline-none focus:border-brand"
            autoComplete="current-password"
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-body">New password</label>
          <input
            type="password"
            value={form.newPassword}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                newPassword: event.target.value,
              }))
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
            checked={form.revoke}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                revoke: event.target.checked,
              }))
            }
            className="size-4 cursor-pointer rounded border-line accent-brand-accent"
          />
          Sign out of other devices after changing
        </label>

        {error ? (
          <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        ) : null}
        {success ? (
          <p className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs text-emerald-700">
            <CheckIcon className="size-4" />
            Password updated.
          </p>
        ) : null}

        <button
          type="submit"
          disabled={isPending}
          className="inline-flex w-fit items-center gap-2 rounded-xl bg-brand px-4 py-2.5 text-sm font-bold text-on-brand transition hover:bg-brand-dark disabled:opacity-60"
        >
          {isPending ? "Updating…" : "Update password"}
        </button>
      </form>
    </article>
  );
}
