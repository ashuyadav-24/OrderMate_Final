import axios from "axios";
import { forceLogout, isTokenExpired } from "../utils/auth.js";

export const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "https://ordermate-final-3.onrender.com/api",
  withCredentials: true,
  timeout: 60000,
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("token");

  if (token) {
    if (isTokenExpired(token)) {
      forceLogout();
      return Promise.reject(new axios.Cancel("Session expired"));
    }
    req.headers.Authorization = `Bearer ${token}`;
  }

  return req;
});

API.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";
    const isPublicAuth = url.includes("/auth/send-otp") || url.includes("/auth/verify-otp");

    if (status === 401 && !isPublicAuth) {
      forceLogout();
    }
    return Promise.reject(error);
  }
);
