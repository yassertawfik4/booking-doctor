import { useEffect } from "react";
import { CloseIcon } from "../../../components/icons";

export default function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  size = "md",
  closeLabel = "Close",
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  const sizeClass =
    size === "xl"
      ? "max-w-4xl"
      : size === "lg"
        ? "max-w-2xl"
        : size === "sm"
          ? "max-w-sm"
          : "max-w-md";

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default"
      />
      <div
        className={`relative w-full ${sizeClass} overflow-hidden rounded-2xl bg-card shadow-2xl`}
      >
        <div className="flex items-center justify-between border-b border-line/20 px-5 py-3">
          <h3 className="text-base font-bold text-ink">{title}</h3>
          <button
            type="button"
            aria-label={closeLabel}
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-sm font-semibold text-muted transition hover:bg-surface hover:text-ink"
          >
            {closeLabel === "Close" ? <CloseIcon /> : closeLabel}
          </button>
        </div>
        <div className="max-h-[70vh] overflow-y-auto px-5 py-4">{children}</div>
        {footer ? (
          <div className="flex items-center justify-end gap-2 border-t border-line/20 bg-surface px-5 py-3">
            {footer}
          </div>
        ) : null}
      </div>
    </div>
  );
}
