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

export async function listActiveAdminCategories() {
  const pageSize = 100;
  const firstPage = await listAdminCategories({
    status: "ACTIVE",
    page: 1,
    pageSize,
  });

  const totalPages = Math.ceil(firstPage.total / pageSize);
  if (totalPages <= 1) return firstPage.categories;

  const remainingPages = await Promise.all(
    Array.from({ length: totalPages - 1 }, (_, index) =>
      listAdminCategories({
        status: "ACTIVE",
        page: index + 2,
        pageSize,
      }),
    ),
  );

  return [firstPage, ...remainingPages].flatMap((page) => page.categories);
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
