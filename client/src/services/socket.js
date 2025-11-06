// client/src/services/socket.js
import { io } from "socket.io-client";

let socket = null;

export const initSocket = () => {
  if (socket && socket.connected) return socket;

  // ✅ Match your backend port exactly (4000)
  socket = io("http://localhost:4000", {
    transports: ["websocket"],
    reconnectionAttempts: 5,
    reconnectionDelay: 500,
    withCredentials: true,
  });

  socket.on("connect", () => {
    console.log("🟢 Connected to server socket:", socket.id);
  });

  socket.on("connect_error", (err) => {
    console.error("❌ Socket connection error:", err.message);
  });

  socket.on("disconnect", (reason) => {
    console.warn("🔴 Socket disconnected:", reason);
  });

  return socket;
};

export const getSocket = () => socket;
