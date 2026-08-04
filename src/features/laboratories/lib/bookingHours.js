const DATE_INPUT = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const LABORATORY_WEEKDAYS = [
  { value: "SATURDAY", short: "Sat", label: "Saturday" },
  { value: "SUNDAY", short: "Sun", label: "Sunday" },
  { value: "MONDAY", short: "Mon", label: "Monday" },
  { value: "TUESDAY", short: "Tue", label: "Tuesday" },
  { value: "WEDNESDAY", short: "Wed", label: "Wednesday" },
  { value: "THURSDAY", short: "Thu", label: "Thursday" },
  { value: "FRIDAY", short: "Fri", label: "Friday" },
];

export const DEFAULT_LABORATORY_WORKING_DAYS = LABORATORY_WEEKDAYS.slice(
  0,
  6,
).map((day) => day.value);

const JS_DAY_NAMES = [
  "SUNDAY",
  "MONDAY",
  "TUESDAY",
  "WEDNESDAY",
  "THURSDAY",
  "FRIDAY",
  "SATURDAY",
];

const AVAILABLE_DATE = new Intl.DateTimeFormat("en-US", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});

export function getWorkingDays(laboratory) {
  return Array.isArray(laboratory?.workingDays) &&
    laboratory.workingDays.length
    ? laboratory.workingDays
    : DEFAULT_LABORATORY_WORKING_DAYS;
}

export function formatWorkingDays(workingDays) {
  const selected = new Set(
    workingDays?.length ? workingDays : DEFAULT_LABORATORY_WORKING_DAYS,
  );
  const labels = LABORATORY_WEEKDAYS.filter((day) => selected.has(day.value));
  if (!labels.length) return "No working days";
  const indexes = labels.map((day) =>
    LABORATORY_WEEKDAYS.findIndex((item) => item.value === day.value),
  );
  const consecutive = indexes.every(
    (index, position) => position === 0 || index === indexes[position - 1] + 1,
  );
  if (consecutive && labels.length > 2) {
    return `${labels[0].short}–${labels.at(-1).short}`;
  }
  return labels.map((day) => day.short).join(", ");
}

export function formatLaboratoryTime(value) {
  const [hoursValue, minutesValue] = String(value || "").split(":");
  const hours = Number(hoursValue);
  if (!Number.isInteger(hours) || hours < 0 || hours > 23) return value || "—";
  const minutes = minutesValue || "00";
  const suffix = hours >= 12 ? "PM" : "AM";
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes} ${suffix}`;
}

export function formatLaboratorySchedule(laboratory) {
  return `${formatWorkingDays(getWorkingDays(laboratory))} • ${formatLaboratoryTime(laboratory?.opensAt || "10:00")}–${formatLaboratoryTime(laboratory?.closesAt || "20:00")}`;
}

export function getLaboratoryAvailableDates(workingDays) {
  const enabledDays = new Set(
    workingDays?.length ? workingDays : DEFAULT_LABORATORY_WORKING_DAYS,
  );
  const dates = [];
  const current = new Date();
  current.setHours(12, 0, 0, 0);

  for (let offset = 0; offset <= 60; offset += 1) {
    const date = new Date(current);
    date.setDate(current.getDate() + offset);
    if (enabledDays.has(JS_DAY_NAMES[date.getDay()])) {
      dates.push({
        value: DATE_INPUT(date),
        label: AVAILABLE_DATE.format(date),
      });
    }
  }
  return dates;
}
