import { FlaskIcon } from "../../../components/icons";
import Loader from "../../../components/ui/Loader";
import { getUserErrorMessage } from "../../../lib/notifications";
import LaboratoryDirectoryCard from "./LaboratoryDirectoryCard";

export default function LaboratoryDirectoryResults({
  laboratories,
  total,
  isLoading,
  error,
}) {
  return (
    <section id="laboratory-directory" aria-labelledby="laboratory-results-heading" className="mx-auto max-w-7xl px-6 py-10 lg:py-14">
      <div className="flex items-end justify-between gap-4 border-b border-line/20 pb-6">
        <div>
          <p className="text-xs font-bold tracking-[0.1em] text-brand uppercase">
            Nearby diagnostics
          </p>
          <h2 id="laboratory-results-heading" aria-live="polite" className="mt-2 text-2xl font-bold text-ink">
            {isLoading
              ? "Finding laboratories…"
              : `${total} laborator${total === 1 ? "y" : "ies"} found`}
          </h2>
        </div>
        <p className="hidden text-sm text-body sm:block">
          Reserve online with instant queue confirmation
        </p>
      </div>

      {error ? (
        <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {getUserErrorMessage(
            error,
            "We couldn't load the laboratories. Please try again.",
          )}
        </div>
      ) : isLoading ? (
        <Loader />
      ) : laboratories.length > 0 ? (
        <div className="mt-8 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {laboratories.map((laboratory) => (
            <LaboratoryDirectoryCard
              key={laboratory.id}
              laboratory={laboratory}
            />
          ))}
        </div>
      ) : (
        <div className="mt-8 flex min-h-72 flex-col items-center justify-center rounded-3xl border border-dashed border-line/50 bg-surface/50 px-6 text-center">
          <span className="flex size-14 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <FlaskIcon className="size-7" />
          </span>
          <h3 className="mt-4 text-xl font-bold text-ink">No laboratories found</h3>
          <p className="mt-2 text-sm text-body">Try a different name, test, or city.</p>
        </div>
      )}
    </section>
  );
}
