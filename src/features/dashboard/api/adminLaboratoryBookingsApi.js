import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";

export async function listAdminLaboratoryBookings(params = {}) {
  const { data } = await api.get("/api/admin/laboratory-bookings", {
    params: cleanParams(params),
  });
  return {
    bookings: data?.bookings ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getAdminLaboratoryBooking(id) {
  const { data } = await api.get(
    `/api/admin/laboratory-bookings/${encodeURIComponent(id)}`,
  );
  return data?.booking;
}

export async function completeAdminLaboratoryBooking(id) {
  const { data } = await api.patch(
    `/api/admin/laboratory-bookings/${encodeURIComponent(id)}/complete`,
  );
  return data?.booking;
}

export async function cancelAdminLaboratoryBooking(id) {
  const { data } = await api.patch(
    `/api/admin/laboratory-bookings/${encodeURIComponent(id)}/cancel`,
  );
  return data?.booking;
}

export async function getAdminLaboratoryMedicalRecord(id) {
  const { data } = await api.get(
    `/api/admin/laboratory-bookings/${encodeURIComponent(id)}/medical-record`,
  );
  return data?.medicalRecord ?? null;
}

export async function createAdminLaboratoryMedicalRecord(id, payload) {
  const { data } = await api.post(
    `/api/admin/laboratory-bookings/${encodeURIComponent(id)}/medical-record`,
    payload,
  );
  return data?.medicalRecord;
}

export async function updateAdminLaboratoryMedicalRecord(id, payload) {
  const { data } = await api.patch(
    `/api/admin/laboratory-bookings/${encodeURIComponent(id)}/medical-record`,
    payload,
  );
  return data?.medicalRecord;
}

export async function uploadLaboratoryMedicalRecordImage(id, file) {
  const formData = new FormData();
  formData.append("image", file);
  const { data } = await api.post(
    `/api/admin/laboratory-bookings/${encodeURIComponent(id)}/medical-record/attachments`,
    formData,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return data?.attachmentUrl;
}
