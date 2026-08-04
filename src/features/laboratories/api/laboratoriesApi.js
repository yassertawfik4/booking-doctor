import { api } from "../../../lib/api";
import { DEFAULT_LABORATORY_WORKING_DAYS } from "../lib/bookingHours";

function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== "" && value !== null && value !== undefined,
    ),
  );
}

function normalizeService(service) {
  return {
    ...service,
    price: service?.price == null ? null : Number(service.price),
    discountPercent:
      service?.discountPercent == null ? null : Number(service.discountPercent),
  };
}

function normalizeLaboratory(laboratory) {
  if (!laboratory) return null;
  return {
    ...laboratory,
    rating: Number(laboratory.rating ?? 0),
    reviewCount: Number(laboratory.reviewCount ?? 0),
    workingDays:
      Array.isArray(laboratory.workingDays) && laboratory.workingDays.length
        ? laboratory.workingDays
        : DEFAULT_LABORATORY_WORKING_DAYS,
    opensAt: laboratory.opensAt || "10:00",
    closesAt: laboratory.closesAt || "20:00",
    facilities: Array.isArray(laboratory.facilities)
      ? laboratory.facilities
      : [],
    services: Array.isArray(laboratory.services)
      ? laboratory.services.map(normalizeService)
      : [],
  };
}

export async function listLaboratories(params = {}) {
  const { data } = await api.get("/api/laboratories", {
    params: cleanParams(params),
  });
  return {
    laboratories: (data?.laboratories ?? []).map(normalizeLaboratory),
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function listLaboratoryCities() {
  const result = await listLaboratories({ page: 1, pageSize: 100 });
  return [...new Set(result.laboratories.map((item) => item.city).filter(Boolean))]
    .toSorted((left, right) => left.localeCompare(right));
}

export async function getLaboratory(laboratoryId) {
  const { data } = await api.get(
    `/api/laboratories/${encodeURIComponent(laboratoryId)}`,
  );
  return normalizeLaboratory(data);
}

export async function listLaboratoryReviews(laboratoryId) {
  const { data } = await api.get(
    `/api/laboratories/${encodeURIComponent(laboratoryId)}/reviews`,
  );
  const reviews = data?.reviews ?? [];
  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) /
      reviews.length
    : null;
  return { reviews, averageRating, total: reviews.length };
}

export async function bookLaboratoryService({
  laboratoryId,
  serviceId,
  date,
  notes,
}) {
  const { data } = await api.post(
    `/api/laboratories/${encodeURIComponent(laboratoryId)}/bookings`,
    {
      serviceId,
      date,
      ...(notes ? { notes } : {}),
    },
  );
  return data?.booking;
}
