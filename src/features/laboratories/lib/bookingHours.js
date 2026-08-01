const DATE_INPUT = (date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const LAB_OPENING_TIME = "13:00";
export const LAB_CLOSING_TIME = "20:00";

export function getLaboratoryDateRange() {
  const minimum = new Date();
  const maximum = new Date();
  maximum.setDate(maximum.getDate() + 60);

  return {
    min: DATE_INPUT(minimum),
    max: DATE_INPUT(maximum),
  };
}

export function isWithinLaboratoryHours(time) {
  return time >= LAB_OPENING_TIME && time <= LAB_CLOSING_TIME;
}

export function formatSelectedBooking(date, time) {
  if (!date || !time) return "";
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(`${date}T${time}`));
}
