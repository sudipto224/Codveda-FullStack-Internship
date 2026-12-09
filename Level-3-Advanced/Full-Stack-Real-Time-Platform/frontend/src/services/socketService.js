import { io } from "socket.io-client";

const WS_URL = import.meta.env.VITE_WS_URL || "http://localhost:5000";

let socket = null;

export const initSocket = () => {
  if (!socket || !socket.connected || socket.disconnected) {
    socket = io(WS_URL, {
      transports: ["websocket", "polling"],
      withCredentials: true,
    });
  }
  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};

export default { initSocket, getSocket, disconnectSocket };
