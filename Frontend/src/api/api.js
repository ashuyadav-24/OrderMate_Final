import axios from "axios";

export const API = axios.create({
    baseURL: import.meta.env.VITE_API_URL || "https://ordermate-final-3.onrender.com/api",
  withCredentials: true,
  timeout: 60000,
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");

  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});