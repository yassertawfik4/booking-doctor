import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  MapPinIcon,
} from "../../../components/icons";
import { formatDateLong, formatPrice } from "../../../lib/format";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";

const STATUS_STYLES = {
  CONFIRMED: "bg-brand/10 text-brand dark:text-brand-accent",
  COMPLETED: "bg-emerald-100 text-emerald-700",
  CANCELLED: "bg-red-50 text-red-600",
};

export default function LaboratoryBookingCard({ booking }) {
  const laboratory = booking.laboratory;

  return (
    <article className="group overflow-hidden rounded-[22px] border border-booking-line bg-booking text-booking-text shadow-[0_12px_32px_rgba(0,107,86,0.08)] transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_20px_40px_rgba(0,107,86,0.14)]">
      <div className="h-1.5 bg-gradient-to-r from-brand via-brand-accent to-brand-mint" />
      <div className="p-5">
        <div className="flex items-start gap-3">
          <ImageOrFallback
            src={laboratory?.imageUrl}
            name={laboratory?.name}
            alt=""
            className="size-12 shrink-0 rounded-2xl object-cover"
            fallbackClassName="size-12 shrink-0 rounded-2xl"
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-booking-text">
                  {laboratory?.name || "Laboratory"}
                </h3>
                <p className="mt-1 truncate text-xs font-semibold text-brand dark:text-brand-accent">
                  {booking.service?.name || "Laboratory service"}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${STATUS_STYLES[booking.status] || STATUS_STYLES.CONFIRMED}`}
              >
                {booking.status}
              </span>
            </div>
          </div>
        </div>

        <div className="my-4 h-px bg-booking-line" />

        <div className="space-y-3 text-xs text-booking-muted">
          <div className="flex items-center gap-2.5">
            <span className="text-brand dark:text-brand-accent">
              <CalendarIcon />
            </span>
            <span>{formatDateLong(booking.reservationDate)}</span>
          </div>
          <div className="flex items-start gap-2.5">
            <span className="mt-0.5 text-brand dark:text-brand-accent">
              <MapPinIcon className="size-4" />
            </span>
            <span className="line-clamp-2">
              {[laboratory?.address, laboratory?.area, laboratory?.city]
                .filter(Boolean)
                .join(", ") || "Address unavailable"}
            </span>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 rounded-2xl bg-booking-raised p-3">
          <div>
            <p className="text-[10px] font-bold tracking-[0.08em] text-booking-muted uppercase">
              Queue
            </p>
            <p className="mt-1 text-sm font-extrabold text-booking-text">
              #{booking.queueNumber}
            </p>
          </div>
          <div className="border-l border-booking-line pl-3">
            <p className="text-[10px] font-bold tracking-[0.08em] text-booking-muted uppercase">
              Price
            </p>
            <p className="mt-1 text-sm font-extrabold text-booking-text">
              {booking.service?.price === null || booking.service?.price === undefined
                ? "Price on request"
                : formatPrice(booking.service.price, { whole: true })}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between border-t border-booking-line pt-4">
          <span className="flex items-center gap-1.5 text-[11px] font-semibold text-booking-muted">
            <BadgeCheckIcon /> Reservation #{booking.id.slice(-6)}
          </span>
          <Link
            to={`/bookings/laboratories/${booking.id}`}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-brand transition hover:bg-booking-raised dark:text-brand-accent"
          >
            View details
            <ArrowRightIcon className="transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
