import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("organizer_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else if (localStorage.getItem("organizer_dev_bypass") === "true") {
    config.headers["x-dev-role"] = "organizer";
  }
  return config;
});

export default api;
