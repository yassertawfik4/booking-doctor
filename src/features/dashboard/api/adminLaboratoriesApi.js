import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";
import { DEFAULT_LABORATORY_WORKING_DAYS } from "../../laboratories/lib/bookingHours";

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

function laboratoryFormData(payload) {
  const fd = new FormData();
  [
    "name",
    "shortName",
    "city",
    "area",
    "address",
    "phone",
    "accreditation",
    "turnaround",
    "opensAt",
    "closesAt",
    "tone",
    "about",
    "status",
  ].forEach((field) => {
    if (payload[field] !== undefined) fd.append(field, String(payload[field]));
  });
  (payload.workingDays ?? []).forEach((day) => fd.append("workingDays", day));
  (payload.facilities ?? []).forEach((facility) =>
    fd.append("facilities", facility),
  );
  if (Object.hasOwn(payload, "latitude")) {
    fd.append("latitude", payload.latitude === null ? "" : String(payload.latitude));
  }
  if (Object.hasOwn(payload, "longitude")) {
    fd.append("longitude", payload.longitude === null ? "" : String(payload.longitude));
  }
  if (payload.imageFile) fd.append("image", payload.imageFile);
  return fd;
}

export async function listAdminLaboratories(params = {}) {
  const { data } = await api.get("/api/admin/laboratories", {
    params: cleanParams(params),
  });
  return {
    laboratories: (data?.laboratories ?? []).map(normalizeLaboratory),
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getAdminLaboratory(id) {
  const { data } = await api.get(
    `/api/admin/laboratories/${encodeURIComponent(id)}`,
  );
  return normalizeLaboratory(data);
}

export async function createAdminLaboratory(payload) {
  const { data } = await api.post(
    "/api/admin/laboratories",
    laboratoryFormData(payload),
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return normalizeLaboratory(data);
}

export async function updateAdminLaboratory(id, payload) {
  const { data } = await api.patch(
    `/api/admin/laboratories/${encodeURIComponent(id)}`,
    laboratoryFormData(payload),
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return normalizeLaboratory(data);
}

export async function activateAdminLaboratory(id) {
  const { data } = await api.patch(
    `/api/admin/laboratories/${encodeURIComponent(id)}/activate`,
  );
  return normalizeLaboratory(data);
}

export async function deactivateAdminLaboratory(id) {
  const { data } = await api.patch(
    `/api/admin/laboratories/${encodeURIComponent(id)}/deactivate`,
  );
  return normalizeLaboratory(data);
}

export async function deleteAdminLaboratory(id) {
  await api.delete(`/api/admin/laboratories/${encodeURIComponent(id)}`);
}

export async function createAdminLaboratoryService(laboratoryId, payload) {
  const { data } = await api.post(
    `/api/admin/laboratories/${encodeURIComponent(laboratoryId)}/services`,
    payload,
  );
  return normalizeService(data);
}

export async function updateAdminLaboratoryService(
  laboratoryId,
  serviceId,
  payload,
) {
  const { data } = await api.patch(
    `/api/admin/laboratories/${encodeURIComponent(laboratoryId)}/services/${encodeURIComponent(serviceId)}`,
    payload,
  );
  return normalizeService(data);
}

export async function deleteAdminLaboratoryService(laboratoryId, serviceId) {
  await api.delete(
    `/api/admin/laboratories/${encodeURIComponent(laboratoryId)}/services/${encodeURIComponent(serviceId)}`,
  );
}
