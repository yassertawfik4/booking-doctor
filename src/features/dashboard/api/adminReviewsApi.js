import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";

export async function listAdminReviews(params = {}) {
  const { data } = await api.get("/api/admin/reviews", {
    params: cleanParams(params),
  });
  return {
    reviews: data?.reviews ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
    averageRating: data?.averageRating ?? null,
  };
}

export async function deleteAdminReview(id) {
  await api.delete(`/api/admin/reviews/${encodeURIComponent(id)}`);
}
