export default function Pagination({ page, totalPages, onPageChange }) {
  if (totalPages <= 1) return null;

  return (
    <div className="mt-4 flex items-center justify-center gap-2">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onPageChange(Math.max(1, page - 1))}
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
        onClick={() => onPageChange(Math.min(totalPages, page + 1))}
        className="rounded-lg border border-line/30 bg-card px-3 py-1.5 text-xs font-semibold text-body transition hover:bg-surface disabled:opacity-50"
      >
        Next
      </button>
    </div>
  );
}
