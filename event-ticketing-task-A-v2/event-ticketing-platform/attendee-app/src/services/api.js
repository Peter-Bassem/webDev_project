import axios from "axios";
import { handleOfflineMock } from "./offlineMock";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("attendee_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else if (localStorage.getItem("attendee_dev_bypass") === "true") {
    config.headers["x-dev-role"] = "attendee";
  }
  return config;
});

// Fallback to local mock data ONLY when the backend server is not running (!error.response)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.response) {
      return handleOfflineMock(error.config);
    }
    return Promise.reject(error);
  }
);

export default api;
