import { Link } from "react-router-dom";
import {
  ArrowRightIcon,
  BadgeCheckIcon,
  CalendarIcon,
  ClockIcon,
  StethoscopeIcon,
} from "../../../components/icons";
import { ImageOrFallback } from "../../../components/ui/ImageOrFallback";
import { formatTime } from "../../../lib/format";

const STATUS_STYLES = {
  Upcoming:
    "bg-brand/10 text-brand dark:bg-brand-accent/10 dark:text-brand-accent",
  Completed: "bg-emerald-100 text-emerald-700",
  Cancelled: "bg-red-50 text-red-600",
};

export default function BookingCard({ booking }) {
  return (
    <article
      id={booking.id}
      className="group scroll-mt-24 overflow-hidden rounded-[22px] border border-booking-line bg-booking text-booking-text shadow-[0_12px_32px_rgba(0,107,86,0.08)] transition duration-300 hover:-translate-y-1 hover:border-brand/40 hover:shadow-[0_20px_40px_rgba(0,107,86,0.14)] dark:shadow-[0_16px_36px_rgba(0,0,0,0.22)] dark:hover:border-brand-accent/35 dark:hover:shadow-[0_22px_44px_rgba(0,107,86,0.2)]"
    >
      <div className="compact-booking-body">
        <div className="flex gap-3">
          <div className="h-[68px] w-[58px] shrink-0 overflow-hidden rounded-xl border border-booking-line bg-booking-raised">
            <ImageOrFallback
              src={booking.doctor?.imageUrl}
              name={booking.doctor?.name}
              alt=""
              className="size-full object-cover"
              fallbackClassName="size-full"
            />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-base font-bold text-booking-text">
              {booking.doctor?.name || "Doctor"}
            </h3>
            <p className="mt-0.5 truncate text-xs text-booking-muted">
              {booking.doctor?.category?.name || "Specialist"}
            </p>
            <div
              className={
                "mt-2 flex items-center gap-2 rounded-lg px-3 py-1.5 text-[10px] font-bold " +
                (STATUS_STYLES[booking.displayStatus] ||
                  STATUS_STYLES.Upcoming)
              }
            >
              <span className="size-1.5 rounded-full bg-current" />
              {booking.displayStatus}
            </div>
          </div>
        </div>

        <div className="my-4 h-px bg-booking-line" />

        <div className="grid grid-cols-2 gap-x-4 gap-y-3.5 text-xs text-booking-muted">
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-brand dark:text-brand-accent">
              <CalendarIcon />
            </span>
            <span className="truncate">{booking.date}</span>
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-brand dark:text-brand-accent">
              <StethoscopeIcon />
            </span>
            <span className="truncate">Clinic visit</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="shrink-0 text-brand dark:text-brand-accent">
              <ClockIcon />
            </span>
            {formatTime(booking.scheduledAt)}
          </div>
          <div className="flex min-w-0 items-center gap-2">
            <span className="shrink-0 text-brand dark:text-brand-accent">
              <BadgeCheckIcon />
            </span>
            <span className="truncate">#{booking.id.slice(-8)}</span>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-end border-t border-booking-line pt-4">
          <Link
            to={`/bookings/${booking.id}`}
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
