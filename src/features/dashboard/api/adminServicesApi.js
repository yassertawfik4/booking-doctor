import { api } from "../../../lib/api";

export async function listAdminServices(doctorId, params = {}) {
  const { data } = await api.get(
    `/api/admin/doctors/${encodeURIComponent(doctorId)}/services`,
    { params },
  );
  return {
    services: data?.services ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function createAdminService(doctorId, payload) {
  const { data } = await api.post(
    `/api/admin/doctors/${encodeURIComponent(doctorId)}/services`,
    payload,
  );
  return data?.service;
}

export async function updateAdminService(doctorId, serviceId, payload) {
  const { data } = await api.patch(
    `/api/admin/doctors/${encodeURIComponent(doctorId)}/services/${encodeURIComponent(serviceId)}`,
    payload,
  );
  return data?.service;
}

export async function deactivateAdminService(doctorId, serviceId) {
  const { data } = await api.patch(
    `/api/admin/doctors/${encodeURIComponent(doctorId)}/services/${encodeURIComponent(serviceId)}/deactivate`,
  );
  return data?.service;
}

export async function deleteAdminService(doctorId, serviceId) {
  await api.delete(
    `/api/admin/doctors/${encodeURIComponent(doctorId)}/services/${encodeURIComponent(serviceId)}`,
  );
}
