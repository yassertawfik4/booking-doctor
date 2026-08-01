import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  StarFillIcon,
  StarOutlineIcon,
} from "../icons";
import { formatRelative } from "../../lib/format";

const INITIAL_SLIDER_STATE = {
  canPrevious: false,
  canNext: false,
  currentIndex: 0,
};

export default function ReviewSlider({ reviews }) {
  const trackRef = useRef(null);
  const [sliderState, setSliderState] = useState(INITIAL_SLIDER_STATE);

  const updateSliderState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.firstElementChild;
    const cardStep = firstCard
      ? firstCard.getBoundingClientRect().width + 16
      : track.clientWidth;
    const maximumScroll = Math.max(0, track.scrollWidth - track.clientWidth);

    setSliderState({
      canPrevious: track.scrollLeft > 2,
      canNext: track.scrollLeft < maximumScroll - 2,
      currentIndex: Math.min(
        reviews.length - 1,
        Math.max(0, Math.round(track.scrollLeft / cardStep)),
      ),
    });
  }, [reviews.length]);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return undefined;

    const frameId = window.requestAnimationFrame(updateSliderState);
    track.addEventListener("scroll", updateSliderState, { passive: true });
    window.addEventListener("resize", updateSliderState, { passive: true });

    return () => {
      window.cancelAnimationFrame(frameId);
      track.removeEventListener("scroll", updateSliderState);
      window.removeEventListener("resize", updateSliderState);
    };
  }, [updateSliderState]);

  const move = (direction) => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.firstElementChild;
    const distance = firstCard
      ? firstCard.getBoundingClientRect().width + 16
      : track.clientWidth;

    track.scrollBy({ left: distance * direction, behavior: "smooth" });
  };

  return (
    <div>
      {reviews.length > 1 ? (
        <div className="mb-4 flex items-center justify-end gap-2">
          <span className="mr-1 text-xs font-semibold tabular-nums text-muted">
            {sliderState.currentIndex + 1} / {reviews.length}
          </span>
          <button
            type="button"
            aria-label="Previous review"
            disabled={!sliderState.canPrevious}
            onClick={() => move(-1)}
            className="flex size-9 items-center justify-center rounded-xl border border-line/30 bg-card text-body transition hover:border-brand/30 hover:text-brand disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            aria-label="Next review"
            disabled={!sliderState.canNext}
            onClick={() => move(1)}
            className="flex size-9 items-center justify-center rounded-xl border border-line/30 bg-card text-body transition hover:border-brand/30 hover:text-brand disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRightIcon />
          </button>
        </div>
      ) : null}

      <ul
        ref={trackRef}
        aria-label="Patient reviews"
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {reviews.map((review) => (
          <li
            key={review.id}
            className="min-w-[86%] snap-start rounded-2xl border border-line/20 bg-page p-5 sm:min-w-[calc(50%-0.5rem)]"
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
    </div>
  );
}
