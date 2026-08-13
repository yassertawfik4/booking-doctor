export default function ConfirmDialog({ open, onCancel, onConfirm, title, message, confirmLabel = "Confirm", tone = "danger", busy, error }) {
  if (!open) return null;
  const confirmClass =
    tone === "danger"
      ? "bg-red-500 text-white hover:bg-red-600"
      : "bg-brand text-on-brand hover:bg-brand-dark";
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        aria-label="Cancel"
        onClick={onCancel}
        className="absolute inset-0 cursor-default"
      />
      <div className="relative w-full max-w-sm rounded-2xl bg-card p-6 shadow-2xl">
        <h3 className="text-lg font-bold text-ink">{title}</h3>
        {message ? (
          <p className="mt-2 text-sm text-body">{message}</p>
        ) : null}
        {error ? (
          <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
            {error}
          </p>
        ) : null}
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg px-3 py-2 text-sm font-semibold text-body transition hover:bg-surface"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-bold transition disabled:opacity-60 ${confirmClass}`}
          >
            {busy ? "Working…" : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
