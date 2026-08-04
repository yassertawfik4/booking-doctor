export const SITE_NAME = "Mokamel";
export const DEFAULT_DESCRIPTION =
  "Find verified doctors, compare medical laboratories, and book healthcare appointments online across Egypt with Mokamel.";

const configuredSiteUrl = import.meta.env.VITE_SITE_URL?.trim().replace(/\/$/, "");

export function getSiteUrl() {
  if (configuredSiteUrl) return configuredSiteUrl;
  if (typeof window !== "undefined") return window.location.origin;
  return "";
}

export function getAbsoluteUrl(value = "/") {
  if (/^https?:\/\//i.test(value)) return value;
  const base = getSiteUrl();
  if (!base) return value;
  return `${base}${value.startsWith("/") ? value : `/${value}`}`;
}
