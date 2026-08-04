import { api } from "../../../lib/api";
import { cleanParams } from "./adminCoreApi";

export async function listAdminDoctors(params = {}) {
  const { data } = await api.get("/api/admin/doctors", {
    params: cleanParams(params),
  });
  return {
    doctors: data?.doctors ?? [],
    total: data?.total ?? 0,
    page: data?.page ?? 1,
    pageSize: data?.pageSize ?? 20,
  };
}

export async function getAdminDoctor(id) {
  const { data } = await api.get(
    `/api/admin/doctors/${encodeURIComponent(id)}`,
  );
  return data?.doctor;
}

export async function createAdminDoctor(payload) {
  const fd = new FormData();
  fd.append("name", payload.name);
  fd.append("categoryId", payload.categoryId);
  if (payload.bio) fd.append("bio", payload.bio);
  if (payload.city !== undefined) fd.append("city", payload.city);
  if (payload.area !== undefined) fd.append("area", payload.area);
  if (payload.address !== undefined) fd.append("address", payload.address);
  if (payload.latitude !== null && payload.latitude !== undefined) {
    fd.append("latitude", String(payload.latitude));
  }
  if (payload.longitude !== null && payload.longitude !== undefined) {
    fd.append("longitude", String(payload.longitude));
  }
  if (payload.imageFile) fd.append("image", payload.imageFile);
  const { data } = await api.post("/api/admin/doctors", fd, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data?.doctor;
}

export async function updateAdminDoctor(id, payload) {
  const fd = new FormData();
  fd.append("name", payload.name);
  fd.append("categoryId", payload.categoryId);
  if (payload.bio) fd.append("bio", payload.bio);
  if (payload.city !== undefined) fd.append("city", payload.city);
  if (payload.area !== undefined) fd.append("area", payload.area);
  if (payload.address !== undefined) fd.append("address", payload.address);
  if (Object.hasOwn(payload, "latitude")) {
    fd.append(
      "latitude",
      payload.latitude === null ? "" : String(payload.latitude),
    );
  }
  if (Object.hasOwn(payload, "longitude")) {
    fd.append(
      "longitude",
      payload.longitude === null ? "" : String(payload.longitude),
    );
  }
  if (payload.status) fd.append("status", payload.status);
  if (payload.imageFile) fd.append("image", payload.imageFile);
  const { data } = await api.patch(
    `/api/admin/doctors/${encodeURIComponent(id)}`,
    fd,
    { headers: { "Content-Type": "multipart/form-data" } },
  );
  return data?.doctor;
}

export async function deactivateAdminDoctor(id) {
  const { data } = await api.patch(
    `/api/admin/doctors/${encodeURIComponent(id)}/deactivate`,
  );
  return data?.doctor;
}

export async function activateAdminDoctor(id) {
  const { data } = await api.patch(
    `/api/admin/doctors/${encodeURIComponent(id)}/activate`,
  );
  return data?.doctor;
}

export async function deleteAdminDoctor(id) {
  await api.delete(`/api/admin/doctors/${encodeURIComponent(id)}`);
}
