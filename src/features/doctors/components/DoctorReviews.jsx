import {
  StarFillIcon,
  StarOutlineIcon,
} from "../../../components/icons";
import ReviewSlider from "../../../components/ui/ReviewSlider";

export default function DoctorReviews({
  reviews,
  averageRating,
  reviewCount,
  isLoading,
  isError,
}) {
  return (
    <article id="doctor-reviews" aria-labelledby="doctor-reviews-heading" className="overflow-hidden rounded-3xl border border-line/25 bg-card shadow-sm">
      <div className="flex flex-col gap-5 border-b border-line/20 bg-brand/5 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-on-brand shadow-lg shadow-brand/15">
            <StarFillIcon />
          </span>
          <div>
            <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
              Patient reviews
            </p>
            <h2 id="doctor-reviews-heading" className="mt-1 text-xl font-bold text-ink">
              What patients say
            </h2>
          </div>
        </div>

        {averageRating !== null ? (
          <div className="flex items-center gap-3">
            <span className="text-3xl font-extrabold text-ink">
              {Number(averageRating).toFixed(1)}
            </span>
            <div>
              <div
                className="flex items-center gap-0.5 text-brand"
                aria-label={`${Number(averageRating).toFixed(1)} out of 5`}
              >
                {Array.from({ length: 5 }, (_, index) =>
                  index < Math.round(Number(averageRating)) ? (
                    <StarFillIcon key={index} className="size-4" />
                  ) : (
                    <StarOutlineIcon
                      key={index}
                      className="size-4 text-line"
                    />
                  ),
                )}
              </div>
              <p className="mt-1 text-[11px] text-muted">
                {reviewCount} review{reviewCount === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        ) : null}
      </div>

      <div className="p-6 sm:p-8">
        {isLoading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 2 }, (_, index) => (
              <div
                key={index}
                className="h-32 animate-pulse rounded-2xl bg-surface"
              />
            ))}
          </div>
        ) : isError ? (
          <p className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            Reviews are unavailable right now. Please try again later.
          </p>
        ) : reviews.length === 0 ? (
          <div className="py-5 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
              <StarOutlineIcon />
            </span>
            <h3 className="mt-3 text-base font-bold text-ink">
              No reviews yet
            </h3>
            <p className="mt-1 text-sm text-body">
              Completed patients can leave the first review.
            </p>
          </div>
        ) : (
          <ReviewSlider reviews={reviews} />
        )}
      </div>
    </article>
  );
}
