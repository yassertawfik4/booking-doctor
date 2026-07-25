import { api } from "../../../lib/api";

export async function getMe() {
  const { data } = await api.get("/api/me");
  return data;
}
