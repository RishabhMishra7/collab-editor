// client/src/services/socket.js
import { io } from "socket.io-client";

let socket = null;

/**
 * Initialize Socket.IO connection
 */
export const initSocket = () => {
  if (!socket) {
    socket = io("http://localhost:4000", {
      withCredentials: true,
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      console.log("🟢 Socket connected:", socket.id);
    });

    socket.on("connect_error", (err) => {
      console.error("❌ Socket connection error:", err.message);
    });

    socket.on("disconnect", () => {
      console.log("🔴 Socket disconnected");
    });
  }

  return socket;
};

/**
 * Return existing socket instance
 */
export const getSocket = () => socket;
