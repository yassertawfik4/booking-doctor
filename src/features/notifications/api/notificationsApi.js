import { api } from "../../../lib/api";

function cleanParams(params = {}) {
  const next = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === "" || v === null || v === undefined) continue;
    next[k] = v;
  }
  return next;
}

export async function listNotifications(params = {}) {
  const { data } = await api.get("/api/notifications", {
    params: cleanParams(params),
  });
  return {
    notifications: data?.notifications ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
    unreadCount: data?.unreadCount ?? 0,
  };
}

export async function markNotificationRead(id, read = true) {
  const { data } = await api.patch(
    `/api/notifications/${encodeURIComponent(id)}/read`,
    { read },
  );
  return data;
}

export async function markAllNotificationsRead() {
  const { data } = await api.patch("/api/notifications/read-all");
  return data;
}
