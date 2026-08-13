import { useState } from "react";

export default function ReviewModal({
  appointment,
  providerName,
  onClose,
  onSubmit,
  isPending,
  error,
}) {
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-dialog-title"
    >
      <div className="w-full max-w-md rounded-[1.75rem] border border-line/25 bg-card p-6 shadow-2xl sm:p-7">
        <span className="inline-flex rounded-full bg-brand/10 px-3 py-1 text-[10px] font-bold tracking-[0.12em] text-brand uppercase">
          Completed visit
        </span>
        <h3 id="review-dialog-title" className="mt-4 text-xl font-bold text-ink">
          Leave a review
        </h3>
        <p className="mt-1 text-sm text-body">
          How was your visit with {providerName || appointment?.doctor?.name || "your care provider"}?
        </p>

        <div
          className="mt-5 flex items-center justify-center gap-1"
          aria-label="Choose a rating"
        >
          {Array.from({ length: 5 }, (_, i) => {
            const value = i + 1;
            const active = value <= rating;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRating(value)}
                className="rounded-lg p-1.5 transition hover:-translate-y-0.5 hover:bg-brand/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                aria-label={`${value} star${value === 1 ? "" : "s"}`}
                aria-pressed={rating === value}
              >
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill={active ? "currentColor" : "none"}
                  stroke="currentColor"
                  strokeWidth="1.5"
                  className={active ? "text-brand" : "text-line"}
                >
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                </svg>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-center text-xs font-semibold text-body">
          {rating > 0
            ? `${rating} out of 5 selected`
            : "Select a star rating"}
        </p>

        <label
          htmlFor="review-comment"
          className="mt-5 block text-xs font-bold text-ink"
        >
          Tell us about your experience{" "}
          <span className="font-medium text-muted">(optional)</span>
        </label>
        <textarea
          id="review-comment"
          rows={4}
          maxLength={2000}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What went well during your visit?"
          className="mt-2 w-full resize-none rounded-xl border border-line bg-card px-3 py-3 text-sm text-ink outline-none placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/10"
        />
        <p className="mt-1 text-right text-[10px] text-muted">
          {comment.length}/2000
        </p>

        {error ? (
          <p className="mt-3 text-xs text-red-600" role="alert">
            {error}
          </p>
        ) : null}

        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg px-3 py-2 text-xs font-semibold text-body transition hover:bg-surface"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={isPending || rating === 0}
            onClick={() => onSubmit({ rating, comment: comment.trim() })}
            className="rounded-lg bg-brand px-4 py-2 text-xs font-bold text-on-brand transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? "Submitting…" : "Submit review"}
          </button>
        </div>
      </div>
    </div>
  );
}
