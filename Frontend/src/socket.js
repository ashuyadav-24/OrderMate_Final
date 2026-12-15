import { io } from "socket.io-client";
import { forceLogout, isTokenExpired } from "./utils/auth.js";

const URL = import.meta.env.VITE_SOCKET_URL || "https://ordermate-final-3.onrender.com";

const initialToken = localStorage.getItem("token");

export const socket = io(URL, {
  auth: (cb) =>
    cb({
      token: localStorage.getItem("token"),
    }),
  autoConnect: !isTokenExpired(initialToken),
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

socket.on("connect_error", (err) => {
  const msg = err?.message || "";
  if (msg === "Invalid token" || msg === "No token provided") {
    socket.disconnect();
    forceLogout();
  }
});

export const ensureSocketConnected = () => {
  const token = localStorage.getItem("token");
  if (isTokenExpired(token)) {
    if (token) forceLogout();
    return;
  }
  if (!socket.connected) {
    socket.connect();
  }
};