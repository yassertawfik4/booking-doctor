import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";

export async function listAdminSlots(params = {}) {
  const { data } = await api.get("/api/admin/slots", {
    params: cleanParams(params),
  });
  return {
    slots: data?.slots ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getAdminSlot(id) {
  const { data } = await api.get(`/api/admin/slots/${encodeURIComponent(id)}`);
  return data?.slot;
}

export async function createAdminSlot(doctorId, payload) {
  const { data } = await api.post(
    `/api/admin/doctors/${encodeURIComponent(doctorId)}/slots`,
    payload,
  );
  return data?.slot;
}

export async function updateAdminSlot(id, payload) {
  const { data } = await api.patch(
    `/api/admin/slots/${encodeURIComponent(id)}`,
    payload,
  );
  return data?.slot;
}

export async function blockAdminSlot(id) {
  const { data } = await api.patch(
    `/api/admin/slots/${encodeURIComponent(id)}/block`,
  );
  return data?.slot;
}

export async function deleteAdminSlot(id) {
  await api.delete(`/api/admin/slots/${encodeURIComponent(id)}`);
}
