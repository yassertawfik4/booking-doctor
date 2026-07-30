import {
  StarFillIcon,
  StarOutlineIcon,
} from "../../../components/icons";
import { formatRelative } from "../../../lib/format";

export default function DoctorReviews({
  reviews,
  averageRating,
  reviewCount,
  isLoading,
  isError,
}) {
  return (
    <article className="overflow-hidden rounded-3xl border border-line/25 bg-card shadow-sm">
      <div className="flex flex-col gap-5 border-b border-line/20 bg-brand/5 p-6 sm:flex-row sm:items-end sm:justify-between sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/15">
            <StarFillIcon />
          </span>
          <div>
            <p className="text-xs font-bold tracking-[0.08em] text-brand uppercase">
              Patient reviews
            </p>
            <h2 className="mt-1 text-xl font-bold text-ink">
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
          <ul className="grid gap-4 sm:grid-cols-2">
            {reviews.map((review) => (
              <li
                key={review.id}
                className="rounded-2xl border border-line/20 bg-page p-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand/10 text-sm font-extrabold text-brand">
                      {review.authorName?.[0]?.toUpperCase() || "P"}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-ink">
                        {review.authorName || "Patient"}
                      </p>
                      <p className="mt-0.5 text-[11px] text-muted">
                        {formatRelative(review.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div
                    className="flex shrink-0 items-center gap-0.5 text-brand"
                    aria-label={`${review.rating} out of 5`}
                  >
                    {Array.from({ length: 5 }, (_, index) =>
                      index < review.rating ? (
                        <StarFillIcon key={index} className="size-3.5" />
                      ) : (
                        <StarOutlineIcon
                          key={index}
                          className="size-3.5 text-line"
                        />
                      ),
                    )}
                  </div>
                </div>
                {review.comment ? (
                  <p className="mt-4 text-sm leading-6 text-body">
                    “{review.comment}”
                  </p>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}
