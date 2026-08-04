/**
 * Axios API client — all backend requests go through Next.js proxy.
 * The /api/* rewrite in next.config.ts forwards to http://127.0.0.1:8000
 * This avoids CORS issues completely.
 */
import axios from "axios";

export const api = axios.create({
  baseURL: "/api/v1",  // goes through Next.js rewrite → backend
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach token to every request automatically
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// Handle expired tokens globally
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      if (typeof window !== "undefined") {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);
