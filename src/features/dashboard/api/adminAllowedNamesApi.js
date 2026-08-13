import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";

// The admin endpoints return the DTO unwrapped (no { allowedSignupName: … }
// envelope on single records), so these return `data` directly.

export async function listAdminAllowedNames(params = {}) {
  const { data } = await api.get("/api/admin/allowed-signup-names", {
    params: cleanParams(params),
  });
  return {
    allowedNames: data?.allowedSignupNames ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getAdminAllowedName(id) {
  const { data } = await api.get(
    `/api/admin/allowed-signup-names/${encodeURIComponent(id)}`,
  );
  return data;
}

export async function createAdminAllowedName(payload) {
  const { data } = await api.post("/api/admin/allowed-signup-names", payload);
  return data;
}

export async function updateAdminAllowedName(id, payload) {
  const { data } = await api.patch(
    `/api/admin/allowed-signup-names/${encodeURIComponent(id)}`,
    payload,
  );
  return data;
}

export async function deactivateAdminAllowedName(id) {
  const { data } = await api.patch(
    `/api/admin/allowed-signup-names/${encodeURIComponent(id)}/deactivate`,
  );
  return data;
}

export async function deleteAdminAllowedName(id) {
  await api.delete(`/api/admin/allowed-signup-names/${encodeURIComponent(id)}`);
}
