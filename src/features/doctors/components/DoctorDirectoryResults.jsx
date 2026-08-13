import {
  ChevronLeftIcon,
  ChevronRightIcon,
} from "../../../components/icons";
import Loader from "../../../components/ui/Loader";
import DoctorDirectoryCard from "./DoctorDirectoryCard";
import { getUserErrorMessage } from "../../../lib/notifications";

export default function DoctorDirectoryResults({
  doctors,
  total,
  page,
  totalPages,
  isLoading,
  error,
  onPageChange,
}) {
  return (
    <>
      <section id="doctor-results-summary" aria-label="Doctor search summary" className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-line/20 py-6 sm:flex-row sm:items-center">
          <p aria-live="polite" className="text-base text-body">
            {isLoading ? (
              "Searching…"
            ) : (
              <>
                Showing {doctors.length} of {total} result
                {total === 1 ? "" : "s"}
              </>
            )}
          </p>
        </div>
      </section>

      <section id="doctor-directory" aria-labelledby="doctor-results-heading" className="mx-auto max-w-7xl px-6 py-12">
        <h2 id="doctor-results-heading" className="sr-only">Doctor search results</h2>
        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {getUserErrorMessage(
              error,
              "We couldn't load the doctors. Please try again.",
            )}
          </div>
        ) : null}

        {isLoading ? (
          <Loader />
        ) : doctors.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-line/50 bg-surface/50 px-6 py-16 text-center">
            <h3 className="text-xl font-bold text-ink">No doctors found</h3>
            <p className="mt-2 text-sm text-body">
              Try a different specialty or search term.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
              <DoctorDirectoryCard key={doctor.id} doctor={doctor} />
            ))}
          </div>
        )}

        {totalPages > 1 ? (
          <div className="mt-12 flex items-center justify-center gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => onPageChange(Math.max(1, page - 1))}
              className="flex items-center gap-1 rounded-lg border border-line/30 px-4 py-2 text-base text-body transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ChevronLeftIcon />
              Previous
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(totalPages, 5) }, (_, index) => {
                const pageNumber = index + 1;
                const isActive = pageNumber === page;
                return (
                  <button
                    key={pageNumber}
                    type="button"
                    onClick={() => onPageChange(pageNumber)}
                    className={`flex size-10 items-center justify-center rounded-lg text-base font-semibold transition ${
                      isActive
                        ? "bg-brand text-on-brand shadow-sm"
                        : "text-body hover:bg-surface"
                    }`}
                  >
                    {pageNumber}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => onPageChange(Math.min(totalPages, page + 1))}
              className="flex items-center gap-1 rounded-lg border border-line/30 px-4 py-2 text-base text-body transition hover:bg-surface disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next
              <ChevronRightIcon />
            </button>
          </div>
        ) : null}
      </section>
    </>
  );
}
