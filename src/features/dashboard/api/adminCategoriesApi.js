import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";

export async function listAdminCategories(params = {}) {
  const { data } = await api.get("/api/admin/categories", {
    params: cleanParams(params),
  });
  return {
    categories: data?.categories ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getAdminCategory(id) {
  const { data } = await api.get(
    `/api/admin/categories/${encodeURIComponent(id)}`,
  );
  return data?.category;
}

export async function createAdminCategory(payload) {
  const { data } = await api.post("/api/admin/categories", payload);
  return data?.category;
}

export async function updateAdminCategory(id, payload) {
  const { data } = await api.patch(
    `/api/admin/categories/${encodeURIComponent(id)}`,
    payload,
  );
  return data?.category;
}

export async function deactivateAdminCategory(id) {
  const { data } = await api.patch(
    `/api/admin/categories/${encodeURIComponent(id)}/deactivate`,
  );
  return data?.category;
}

export async function deleteAdminCategory(id) {
  await api.delete(`/api/admin/categories/${encodeURIComponent(id)}`);
}
