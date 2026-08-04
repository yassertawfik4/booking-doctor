const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:3000";

export async function getMe({ signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/api/me`, {
    credentials: "include",
    headers: { Accept: "application/json" },
    signal,
  });

  if (response.status === 401) return null;

  const data = await response.json().catch(() => null);
  if (response.status === 403 && data?.error === "account_deactivated") {
    window.dispatchEvent(new CustomEvent("auth:deactivated"));
  }
  if (!response.ok) {
    throw new Error(data?.message || "Unable to load your account.");
  }

  return data;
}
