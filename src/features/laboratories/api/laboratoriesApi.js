import { laboratories } from "../data/laboratories";
import { laboratoryReviews } from "../data/laboratoryReviews";

export async function listLaboratories({ search, city } = {}) {
  const normalizedSearch = search?.trim().toLocaleLowerCase() ?? "";

  return laboratories.filter((laboratory) => {
    const matchesCity = !city || laboratory.city === city;
    const searchableText = [
      laboratory.name,
      laboratory.area,
      laboratory.address,
      ...laboratory.services.map((service) => service.name),
    ]
      .join(" ")
      .toLocaleLowerCase();

    return matchesCity && (!normalizedSearch || searchableText.includes(normalizedSearch));
  });
}

export async function getLaboratory(laboratoryId) {
  return laboratories.find((laboratory) => laboratory.id === laboratoryId) ?? null;
}

export async function listLaboratoryReviews(laboratoryId) {
  const laboratory = laboratories.find((item) => item.id === laboratoryId);

  return {
    reviews: laboratoryReviews[laboratoryId] ?? [],
    averageRating: laboratory?.rating ?? null,
    total: laboratory?.reviewCount ?? 0,
  };
}

export async function bookLaboratoryService(payload) {
  const booking = {
    ...payload,
    id: `lab-${Date.now()}`,
    status: "CONFIRMED",
    createdAt: new Date().toISOString(),
  };

  const storageKey = "mokamel-laboratory-bookings";
  let currentBookings;

  try {
    const storedBookings = JSON.parse(
      window.localStorage.getItem(storageKey) || "[]",
    );
    currentBookings = Array.isArray(storedBookings) ? storedBookings : [];
  } catch {
    currentBookings = [];
  }

  window.localStorage.setItem(
    storageKey,
    JSON.stringify([booking, ...currentBookings]),
  );

  return booking;
}
