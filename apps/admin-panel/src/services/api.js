import axios from "axios";
import { toast } from "sonner";

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/admin/api";
const API_KEY = import.meta.env.VITE_API_KEY || "placeholder_api_key";

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Crucial for CORS and cookies if configured
  headers: {
    "Content-Type": "application/json",
    "x-api-key": API_KEY,
  },
  timeout: 15000,
});

// Request Interceptor (Inject Token)
api.interceptors.request.use((config) => {
  const data = localStorage.getItem("au-admin-session");
  if (data) {
    try {
      const session = JSON.parse(data);
      if (session?.token) {
        config.headers["Authorization"] = `Bearer ${session.token}`;
      }
    } catch (e) {
      // ignore
    }
  }
  return config;
});

// Response Interceptor (Global Error Handling)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle standard errors (401, 403, 500, CORS)
    if (error.response) {
      const { status, data } = error.response;
      if (status === 401) {
        // e.g. redirect to login or clear token
        // toast.error("Session expired. Please log in again.");
      } else if (status >= 500) {
        toast.error("Server error. Please try again later.");
      } else {
        toast.error(data?.message || "An error occurred");
      }
    } else if (error.request) {
      toast.error("Network error. Please check your connection.");
    }
    return Promise.reject(error);
  }
);
