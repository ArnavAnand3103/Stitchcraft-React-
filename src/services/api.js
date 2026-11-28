import axios from "axios";

const rawBaseURL =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
  (typeof process !== "undefined" && process.env?.NEXT_PUBLIC_API_URL) ||
  "";

let baseURL = "/api";
if (rawBaseURL) {
  const clean = rawBaseURL.replace(/\/+$/, "");
  baseURL = clean.endsWith("/api") ? clean : `${clean}/api`;
}

const api = axios.create({
  baseURL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const url = error.config?.url || "";
    const status = error.response?.status;
    const message = error.response?.data?.message || "";
    if (typeof window !== "undefined" && !url.includes("/auth/")) {
      if (status === 401) {
        window.dispatchEvent(new Event("auth:expired"));
      }
      if (status === 403 && message === "Forbidden") {
        window.dispatchEvent(new Event("auth:expired"));
      }
    }
    return Promise.reject(error);
  }
);

export const getErrorMessage = (err) =>
  err?.response?.data?.message || err?.message || "Something went wrong. Please try again.";

export default api;
