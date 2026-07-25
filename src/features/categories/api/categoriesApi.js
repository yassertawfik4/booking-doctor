import { api } from "../../../lib/api";

export async function listCategories() {
  const { data } = await api.get("/api/categories");
  return data?.categories ?? [];
}
