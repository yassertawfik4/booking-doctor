import { api } from "../../../lib/api";

function cleanParams(params = {}) {
  const next = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === "" || v === null || v === undefined) continue;
    next[k] = v;
  }
  return next;
}

export async function getAdminStats() {
  const { data } = await api.get("/api/admin/stats");
  return data;
}

export async function pingAdmin() {
  const { data } = await api.get("/api/admin/ping");
  return data;
}

export { cleanParams };
