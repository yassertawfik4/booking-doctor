import { api } from "../../../lib/api";

function cleanParams(params = {}) {
  const next = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === "" || v === null || v === undefined) continue;
    next[k] = v;
  }
  return next;
}

export async function listDoctors(params = {}) {
  const { data } = await api.get("/api/doctors", {
    params: cleanParams(params),
  });
  return {
    doctors: data?.doctors ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function listDoctorCities() {
  const result = await listDoctors({ page: 1, pageSize: 100 });
  return [
    ...new Set(
      result.doctors.map((doctor) => doctor.location?.city).filter(Boolean),
    ),
  ].toSorted((left, right) => left.localeCompare(right));
}

export async function getDoctor(id) {
  const { data } = await api.get(`/api/doctors/${encodeURIComponent(id)}`);
  return data?.doctor;
}

export async function listDoctorSlots(doctorId) {
  const { data } = await api.get(
    `/api/doctors/${encodeURIComponent(doctorId)}/slots`,
  );
  return data?.slots ?? [];
}

export async function listDoctorReviews(doctorId, params = {}) {
  const { data } = await api.get(
    `/api/doctors/${encodeURIComponent(doctorId)}/reviews`,
    { params: cleanParams(params) },
  );
  return {
    reviews: data?.reviews ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
    averageRating: data?.averageRating ?? null,
  };
}
