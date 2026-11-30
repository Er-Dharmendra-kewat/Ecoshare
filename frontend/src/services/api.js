/**
 * Axios instance for all API calls.
 * - Sends the httpOnly JWT cookie; browser JavaScript never reads the token
 * - Supports both JSON and FormData (multipart) bodies
 * - Axios is a popular HTTP client that is easier than fetch for beginners
 */
import axios from "axios";

// The base URL is read from the Vite .env file (frontend/.env)
export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5001/api";

export const getAssetUrl = (path) => {
  if (!path || /^https?:\/\//i.test(path)) return path;
  const apiOrigin = new URL(API_BASE_URL, window.location.origin).origin;
  return new URL(path, apiOrigin).toString();
};

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Send the httpOnly cookie with every request
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    // Let the browser add the multipart boundary for file uploads.
    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Convert Axios error responses to plain JS Error objects with a .message
api.interceptors.response.use(
  (response) => response.data, // Unwrap so callers get data directly
  (error) => {
    const message =
      error.response?.data?.message ||
      error.message ||
      "An unexpected error occurred";
    const err = new Error(message);
    err.status = error.response?.status;
    err.data = error.response?.data;
    return Promise.reject(err);
  }
);

export default api;
