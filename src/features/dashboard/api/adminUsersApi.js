import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";

export async function listAdminUsers(params = {}) {
  const { data } = await api.get("/api/admin/users", {
    params: cleanParams(params),
  });
  return {
    users: data?.users ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getAdminUser(id) {
  const { data } = await api.get(`/api/admin/users/${encodeURIComponent(id)}`);
  return data?.user;
}

export async function changeAdminUserRole(id, role) {
  const { data } = await api.patch(
    `/api/admin/users/${encodeURIComponent(id)}/role`,
    { role },
  );
  return data?.user;
}

export async function deactivateAdminUser(id) {
  const { data } = await api.patch(
    `/api/admin/users/${encodeURIComponent(id)}/deactivate`,
  );
  return data;
}

export async function activateAdminUser(id) {
  const { data } = await api.patch(
    `/api/admin/users/${encodeURIComponent(id)}/activate`,
  );
  return data;
}
