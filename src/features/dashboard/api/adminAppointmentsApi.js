import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";

export async function listAdminAppointments(params = {}) {
  const { data } = await api.get("/api/admin/appointments", {
    params: cleanParams(params),
  });
  return {
    appointments: data?.appointments ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getAdminAppointment(id) {
  const { data } = await api.get(
    `/api/admin/appointments/${encodeURIComponent(id)}`,
  );
  return data?.appointment;
}

export async function confirmAdminAppointment(id) {
  const { data } = await api.patch(
    `/api/admin/appointments/${encodeURIComponent(id)}/confirm`,
  );
  return data?.appointment;
}

export async function cancelAdminAppointment(id) {
  const { data } = await api.patch(
    `/api/admin/appointments/${encodeURIComponent(id)}/cancel`,
  );
  return data?.appointment;
}

export async function completeAdminAppointment(id) {
  const { data } = await api.patch(
    `/api/admin/appointments/${encodeURIComponent(id)}/complete`,
  );
  return data?.appointment;
}
