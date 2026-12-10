import { io } from "socket.io-client";

const WS_URL = import.meta.env.VITE_WS_URL || "";
const SOCKET_URL = WS_URL ? WS_URL : window.location.origin;

let socket = null;

export const initSocket = () => {
  if (!socket || !socket.connected || socket.disconnected) {
    socket = io(SOCKET_URL, {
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
