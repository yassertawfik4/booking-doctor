import {
  StarFillIcon,
  StarOutlineIcon,
} from "../../../components/icons";

export default function DoctorRating({
  averageRating,
  reviewCount = 0,
  className = "",
}) {
  const numericRating = Number(averageRating);
  const hasReviews =
    reviewCount > 0 && Number.isFinite(numericRating) && numericRating > 0;

  if (!hasReviews) {
    return (
      <span
        className={`inline-flex items-center gap-1.5 text-xs text-muted ${className}`}
        aria-label="No patient reviews yet"
      >
        <StarOutlineIcon className="size-3.5" />
        No reviews yet
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs ${className}`}
      aria-label={`${numericRating.toFixed(1)} out of 5 from ${reviewCount} ${
        reviewCount === 1 ? "review" : "reviews"
      }`}
    >
      <StarFillIcon className="size-4" />
      <strong className="text-sm font-bold text-ink">
        {numericRating.toFixed(1)}
      </strong>
      <span className="text-muted">
        ({reviewCount} {reviewCount === 1 ? "review" : "reviews"})
      </span>
    </span>
  );
}
