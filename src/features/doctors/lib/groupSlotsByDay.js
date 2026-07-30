import { getStartOfDayKey } from "../../../lib/format";

export function groupSlotsByDay(slots) {
  const groups = new Map();

  for (const slot of slots) {
    const key = getStartOfDayKey(slot.startsAt);
    if (!groups.has(key)) {
      const date = new Date(slot.startsAt);
      groups.set(key, {
        key,
        date,
        label: date.toLocaleDateString("en-US", { weekday: "short" }),
        day: date.getDate(),
        weekday: date.toLocaleDateString("en-US", { weekday: "long" }),
        month: date.toLocaleDateString("en-US", { month: "long" }),
        shortMonth: date
          .toLocaleDateString("en-US", { month: "short" })
          .toUpperCase(),
        slots: [],
      });
    }
    groups.get(key).slots.push(slot);
  }

  return Array.from(groups.values()).sort(
    (first, second) => first.date.getTime() - second.date.getTime(),
  );
}
