const EGP = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 2,
});

const EGP_WHOLE = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 0,
});

const DATE_LONG = new Intl.DateTimeFormat("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric",
  year: "numeric",
});

const DATE_SHORT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});

const TIME = new Intl.DateTimeFormat("en-US", {
  hour: "numeric",
  minute: "2-digit",
  hour12: true,
});

const DAY_OF_WEEK = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
});

const DAY_OF_MONTH = new Intl.DateTimeFormat("en-US", { day: "numeric" });

const MONTH_SHORT = new Intl.DateTimeFormat("en-US", { month: "short" });

const RELATIVE = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function formatPrice(value, { whole = false } = {}) {
  if (value === null || value === undefined) return "—";
  const n = Number(value);
  if (Number.isNaN(n)) return "—";
  return (whole ? EGP_WHOLE : EGP).format(n);
}

export function formatDateLong(value) {
  if (!value) return "";
  return DATE_LONG.format(new Date(value));
}

export function formatDateShort(value) {
  if (!value) return "";
  return DATE_SHORT.format(new Date(value));
}

export function formatTime(value) {
  if (!value) return "";
  return TIME.format(new Date(value));
}

export function formatBookingDate(value) {
  if (!value) return { date: "", shortDate: "", month: "", weekday: "" };
  const d = new Date(value);
  return {
    date: DATE_LONG.format(d),
    shortDate: DAY_OF_MONTH.format(d),
    month: MONTH_SHORT.format(d).toUpperCase(),
    weekday: DAY_OF_WEEK.format(d),
  };
}

export function formatRelative(value) {
  if (!value) return "";
  const then = new Date(value).getTime();
  const now = Date.now();
  const diffSeconds = Math.round((then - now) / 1000);
  const abs = Math.abs(diffSeconds);
  if (abs < 60) return RELATIVE.format(diffSeconds, "second");
  if (abs < 3600) return RELATIVE.format(Math.round(diffSeconds / 60), "minute");
  if (abs < 86400)
    return RELATIVE.format(Math.round(diffSeconds / 3600), "hour");
  if (abs < 604800)
    return RELATIVE.format(Math.round(diffSeconds / 86400), "day");
  return DATE_SHORT.format(new Date(value));
}

export function getStartOfDayKey(value) {
  const d = new Date(value);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export function discountLabel(discountPercent) {
  if (!discountPercent || discountPercent <= 0) return null;
  return `Save ${discountPercent}%`;
}

export function truncate(text, max = 80) {
  if (!text) return "";
  if (text.length <= max) return text;
  return text.slice(0, max - 1) + "…";
}

export const APPOINTMENT_STATUS_LABELS = {
  PENDING: "Upcoming",
  CONFIRMED: "Upcoming",
  COMPLETED: "Completed",
  CANCELLED: "Cancelled",
};

export function mapAppointmentStatus(status) {
  return APPOINTMENT_STATUS_LABELS[status] || status;
}

export function isUpcomingStatus(status) {
  return status === "PENDING" || status === "CONFIRMED";
}

export function isCompletedStatus(status) {
  return status === "COMPLETED";
}

export function isCancelledStatus(status) {
  return status === "CANCELLED";
}
