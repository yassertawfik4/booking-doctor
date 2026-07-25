import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";

export async function listAdminDoctors(params = {}) {
  const { data } = await api.get("/api/admin/doctors", {
    params: cleanParams(params),
  });
  return {
    doctors: data?.doctors ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getAdminDoctor(id) {
  const { data } = await api.get(`/api/admin/doctors/${encodeURIComponent(id)}`);
  return data?.doctor;
}

export async function createAdminDoctor(payload) {
  const { data } = await api.post("/api/admin/doctors", payload);
  return data?.doctor;
}

export async function updateAdminDoctor(id, payload) {
  const { data } = await api.patch(
    `/api/admin/doctors/${encodeURIComponent(id)}`,
    payload,
  );
  return data?.doctor;
}

export async function deactivateAdminDoctor(id) {
  const { data } = await api.patch(
    `/api/admin/doctors/${encodeURIComponent(id)}/deactivate`,
  );
  return data?.doctor;
}

export async function deleteAdminDoctor(id) {
  await api.delete(`/api/admin/doctors/${encodeURIComponent(id)}`);
}
