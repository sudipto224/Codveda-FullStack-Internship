jest.setTimeout(60000);

const http = require("http");
const jwt = require("jsonwebtoken");
const config = require("../config");
const { connectDb, sequelize } = require("../models");
const { initSocket, getIo } = require("../sockets");
const { io } = require("socket.io-client");

const ADMIN_PAYLOAD = { id: 3, email: "admin@codveda.com", role: "admin" };
const USER_PAYLOAD = { id: 1, email: "testuser@example.com", role: "user" };

let server;
let port;
let ioInstance;

beforeAll(async () => {
  await connectDb();
  await sequelize.sync({ alter: false, force: false });

  const app = require("../server");
  server = http.createServer(app);
  ioInstance = initSocket(server);
  await new Promise((resolve) => server.listen(0, () => {
    port = server.address().port;
    resolve();
  }));
});

afterAll(async () => {
  if (server) server.close();
  await sequelize.close();
});

function connectClient(token, opts = {}) {
  return new Promise((resolve, reject) => {
    const socket = io(`http://localhost:${port}`, {
      transports: ["websocket", "polling"],
      withCredentials: true,
      auth: token ? { token } : {},
      ...opts,
    });
    let settled = false;
    socket.on("connect_error", (err) => {
      if (settled) return;
      settled = true;
      socket.disconnect();
      resolve({ connected: false, error: err.message });
    });
    socket.on("connected", (data) => {
      if (settled) return;
      settled = true;
      resolve({ connected: true, data, socket });
    });
    socket.on("connect", () => {
      // "connected" event follows on successful auth; if it never comes, auth failed
    });
    setTimeout(() => {
      if (!settled) {
        settled = true;
        socket.disconnect();
        resolve({ connected: false, error: "timeout" });
      }
    }, 10000);
  });
}

describe("Socket.IO Authentication", () => {
  it("should authenticate an admin client via JWT and assign userId/role", async () => {
    const token = jwt.sign(ADMIN_PAYLOAD, config.jwt.accessSecret, { expiresIn: "15m" });
    const { connected, data, socket } = await connectClient(token);
    expect(connected).toBe(true);
    expect(data.userId).toBe(3);
    expect(data.role).toBe("admin");
    // server-side socket identity comes from the verified JWT
    socket.disconnect();
  });

  it("should authenticate a normal user client and assign their own userId", async () => {
    const token = jwt.sign(USER_PAYLOAD, config.jwt.accessSecret, { expiresIn: "15m" });
    const { connected, data, socket } = await connectClient(token);
    expect(connected).toBe(true);
    expect(data.userId).toBe(1);
    expect(data.role).toBe("user");
    socket.disconnect();
  });

  it("should reject a client with no token", async () => {
    const { connected } = await connectClient(null);
    expect(connected).toBe(false);
  });

  it("should reject a client with an expired token", async () => {
    const token = jwt.sign(ADMIN_PAYLOAD, config.jwt.accessSecret, { expiresIn: "-1s" });
    const { connected } = await connectClient(token);
    expect(connected).toBe(false);
  });

  it("should derive identity from the server-verified JWT, not client-supplied data", async () => {
    // Client tries to lie via query userId, but server derives id from the JWT
    const token = jwt.sign(ADMIN_PAYLOAD, config.jwt.accessSecret, { expiresIn: "15m" });
    const { connected, data, socket } = await connectClient(token, {
      query: { userId: 999 },
    });
    expect(connected).toBe(true);
    expect(data.userId).toBe(3); // from JWT, not the forged query userId=999
    socket.disconnect();
  });
});
