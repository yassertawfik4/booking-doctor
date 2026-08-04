import { api } from "../../../lib/api";

function cleanParams(params = {}) {
  const next = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === "" || v === null || v === undefined) continue;
    next[k] = v;
  }
  return next;
}

export async function listMyAppointments(params = {}) {
  const { data } = await api.get("/api/appointments", {
    params: cleanParams(params),
  });
  return {
    appointments: data?.appointments ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getMyAppointment(id) {
  const { data } = await api.get(
    `/api/appointments/${encodeURIComponent(id)}`,
  );
  return data?.appointment;
}

export async function getAppointmentMedicalRecord(id) {
  const { data } = await api.get(
    `/api/appointments/${encodeURIComponent(id)}/medical-record`,
  );
  return data?.medicalRecord;
}

export async function bookAppointment({ slotId, patientNotes }) {
  const { data } = await api.post("/api/appointments", {
    slotId,
    patientNotes: patientNotes || undefined,
  });
  return data?.appointment;
}

export async function cancelAppointment(id) {
  const { data } = await api.patch(
    `/api/appointments/${encodeURIComponent(id)}/cancel`,
  );
  return data?.appointment;
}

export async function reviewAppointment(id, { rating, comment }) {
  const { data } = await api.post(
    `/api/appointments/${encodeURIComponent(id)}/review`,
    { rating, comment: comment || undefined },
  );
  return data?.review;
}

export async function listMyLaboratoryBookings(params = {}) {
  const { data } = await api.get("/api/laboratories/bookings/me", {
    params: cleanParams(params),
  });
  return {
    bookings: data?.bookings ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getMyLaboratoryBooking(id) {
  const { data } = await api.get(
    `/api/laboratories/bookings/me/${encodeURIComponent(id)}`,
  );
  return data?.booking;
}

export async function getLaboratoryBookingMedicalRecord(id) {
  const { data } = await api.get(
    `/api/laboratories/bookings/me/${encodeURIComponent(id)}/medical-record`,
  );
  return data?.medicalRecord;
}

export async function cancelMyLaboratoryBooking(id) {
  const { data } = await api.patch(
    `/api/laboratories/bookings/me/${encodeURIComponent(id)}/cancel`,
  );
  return data?.booking;
}

export async function reviewLaboratoryBooking(id, { rating, comment }) {
  const { data } = await api.post(
    `/api/laboratories/bookings/me/${encodeURIComponent(id)}/review`,
    { rating, comment: comment || undefined },
  );
  return data?.review;
}
