import { Children, useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "../icons";

const INITIAL_STATE = {
  canPrevious: false,
  canNext: false,
  currentIndex: 0,
};

export default function ServiceSlider({ children, ariaLabel }) {
  const items = Children.toArray(children);
  const trackRef = useRef(null);
  const [sliderState, setSliderState] = useState(INITIAL_STATE);

  const updateSliderState = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const firstCard = track.firstElementChild;
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const cardStep = firstCard
      ? firstCard.getBoundingClientRect().width + gap
      : track.clientWidth;
    const maximumScroll = Math.max(0, track.scrollWidth - track.clientWidth);
    const currentIndex = Math.min(
      Math.max(0, items.length - 1),
      Math.max(0, Math.round(track.scrollLeft / cardStep)),
    );

    setSliderState((previousState) => {
      const nextState = {
        canPrevious: track.scrollLeft > 2,
        canNext: track.scrollLeft < maximumScroll - 2,
        currentIndex,
      };

      return previousState.canPrevious === nextState.canPrevious &&
        previousState.canNext === nextState.canNext &&
        previousState.currentIndex === nextState.currentIndex
        ? previousState
        : nextState;
    });
  }, [items.length]);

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
    const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0;
    const distance = firstCard
      ? firstCard.getBoundingClientRect().width + gap
      : track.clientWidth;

    track.scrollBy({ left: distance * direction, behavior: "smooth" });
  };

  return (
    <div className="mt-6 min-w-0 max-w-full">
      {items.length > 1 ? (
        <div className="mb-4 flex items-center justify-end gap-2">
          <span
            className="mr-1 text-xs font-semibold tabular-nums text-muted"
            aria-live="polite"
          >
            {sliderState.currentIndex + 1} / {items.length}
          </span>
          <button
            type="button"
            aria-label="Previous service"
            disabled={!sliderState.canPrevious}
            onClick={() => move(-1)}
            className="flex size-9 items-center justify-center rounded-xl border border-line/30 bg-card text-body transition hover:border-brand/30 hover:text-brand disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            aria-label="Next service"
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
        aria-label={ariaLabel}
        className="flex w-full snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((item, index) => (
          <li
            key={item.key ?? index}
            className="min-w-full snap-start sm:min-w-[calc(50%-0.5rem)]"
          >
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
