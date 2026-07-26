import axios from "axios";

const API_BASE_URL =
  import.meta.env.VITE_API_URL?.replace(/\/$/, "") || "http://localhost:3000";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
  timeout: 30_000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      const apiError = new ApiError(
        data?.message || error.message || "Request failed",
        status,
        data?.error || data?.code,
        data,
      );

      if (status === 401) {
        window.dispatchEvent(new CustomEvent("auth:unauthorized"));
      } else if (status === 403 && data?.error === "account_deactivated") {
        window.dispatchEvent(new CustomEvent("auth:deactivated"));
      } else if (status === 429) {
        const retryAfter = error.response.headers?.["retry-after"];
        apiError.retryAfter = retryAfter ? Number(retryAfter) : null;
      }

      return Promise.reject(apiError);
    }

    return Promise.reject(
      new ApiError(
        error.message || "Network error",
        0,
        "network_error",
        null,
      ),
    );
  },
);

export class ApiError extends Error {
  constructor(message, statusCode, code, payload) {
    super(message);
    this.name = "ApiError";
    this.statusCode = statusCode;
    this.code = code;
    this.payload = payload;
    this.retryAfter = null;
  }

  isUnauthorized() {
    return this.statusCode === 401;
  }

  isForbidden() {
    return this.statusCode === 403;
  }

  isDeactivated() {
    return this.statusCode === 403 && this.code === "account_deactivated";
  }

  isConflict() {
    return this.statusCode === 409;
  }

  isNotFound() {
    return this.statusCode === 404;
  }

  isValidation() {
    return this.statusCode === 400 || this.statusCode === 422;
  }

  isRateLimited() {
    return this.statusCode === 429;
  }

  isNetwork() {
    return this.statusCode === 0;
  }
}

export const API_BASE = API_BASE_URL;

export function resolveImageUrl(url) {
  if (!url) return "";
  if (
    url.startsWith("http://") ||
    url.startsWith("https://") ||
    url.startsWith("blob:") ||
    url.startsWith("data:")
  ) {
    return url;
  }
  return `${API_BASE_URL}${url.startsWith("/") ? "" : "/"}${url}`;
}
