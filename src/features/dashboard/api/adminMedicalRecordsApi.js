import { api } from "../../../lib/api";

function cleanUrls(urls) {
  if (!Array.isArray(urls)) return [];
  return urls
    .map((u) => (typeof u === "string" ? u.trim() : ""))
    .filter(Boolean);
}

export async function getAdminMedicalRecord(appointmentId) {
  const { data } = await api.get(
    `/api/admin/appointments/${encodeURIComponent(appointmentId)}/medical-record`,
  );
  return data?.medicalRecord ?? null;
}

export async function createAdminMedicalRecord(appointmentId, payload) {
  const { data } = await api.post(
    `/api/admin/appointments/${encodeURIComponent(appointmentId)}/medical-record`,
    {
      notes: payload?.notes || undefined,
      attachmentUrls: cleanUrls(payload?.attachmentUrls),
    },
  );
  return data?.medicalRecord;
}

export async function updateAdminMedicalRecord(appointmentId, payload) {
  const { data } = await api.patch(
    `/api/admin/appointments/${encodeURIComponent(appointmentId)}/medical-record`,
    {
      notes: payload?.notes || undefined,
      attachmentUrls: cleanUrls(payload?.attachmentUrls),
    },
  );
  return data?.medicalRecord;
}
