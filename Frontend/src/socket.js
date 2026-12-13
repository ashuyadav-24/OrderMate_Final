import { io } from "socket.io-client";

const URL = import.meta.env.VITE_SOCKET_URL || "https://ordermate-final-3.onrender.com";

export const socket = io(URL, {
  auth: (cb) =>
    cb({
      token: localStorage.getItem("token"),
    }),
  autoConnect: Boolean(localStorage.getItem("token")),
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

export const ensureSocketConnected = () => {
  const token = localStorage.getItem("token");
  if (!token) return;
  if (!socket.connected) {
    socket.connect();
  }
};