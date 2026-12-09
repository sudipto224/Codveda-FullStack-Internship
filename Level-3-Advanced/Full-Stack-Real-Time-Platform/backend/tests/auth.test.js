jest.setTimeout(60000);

const request = require("supertest");
const app = require("../server");
const jwt = require("jsonwebtoken");
const config = require("../config");
const { connectDb, sequelize } = require("../models");
const { User } = require("../models");
const bcrypt = require("bcryptjs");

const ADMIN = { email: "admin@codveda.com", password: "Admin@123" };
const TEST_USER_EMAIL = "auth-test-user@example.com";
const TEST_USER_PASSWORD = "TestPass123!";
const USER = { email: TEST_USER_EMAIL, password: TEST_USER_PASSWORD };

function cookieValue(setCookie, name) {
  if (!setCookie) return null;
  const entry = Array.isArray(setCookie) ? setCookie.find((c) => c.startsWith(`${name}=`)) : null;
  if (!entry) return null;
  return entry.split(";")[0];
}

function authCookie(setCookie) {
  const access = cookieValue(setCookie, "access_token");
  const refresh = cookieValue(setCookie, "refresh_token");
  return [access, refresh].filter(Boolean).join("; ");
}

async function loginAs(customRequest, credentials) {
  const res = await customRequest.post("/api/auth/login").send(credentials);
  expect(res.status).toBe(200);
  expect(res.body.success).toBe(true);
  return authCookie(res.headers["set-cookie"]);
}

beforeAll(async () => {
  await connectDb();
  await sequelize.sync({ alter: false, force: false });

  const existing = await User.findOne({ where: { email: TEST_USER_EMAIL } });
  if (!existing) {
    await User.create({
      name: "Auth Test User",
      email: TEST_USER_EMAIL,
      password: TEST_USER_PASSWORD,
      role: "user",
      isActive: true,
    });
  } else {
    existing.password = await bcrypt.hash(TEST_USER_PASSWORD, 10);
    existing.role = "user";
    existing.isActive = true;
    await existing.save();
  }
});

afterAll(async () => {
  await User.destroy({ where: { email: TEST_USER_EMAIL } });
  await sequelize.close();
});

describe("Authentication System", () => {
  let adminId;

  it("should log in a valid admin and set auth cookies", async () => {
    const res = await request(app).post("/api/auth/login").send(ADMIN);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.role).toBe("admin");
    expect(res.body.user.email).toBe("admin@codveda.com");
    // Tokens must NOT be exposed in the response body
    expect(res.body.accessToken).toBeUndefined();
    expect(res.body.refreshToken).toBeUndefined();
    // Cookies must be set
    const setCookie = res.headers["set-cookie"] || [];
    const cookieString = setCookie.join(";");
    expect(cookieString).toContain("access_token=");
    expect(cookieString).toContain("refresh_token=");
    expect(cookieString).toContain("HttpOnly");
    expect(cookieString).toContain("Path=/");
  });

  it("should reject invalid password", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: ADMIN.email, password: "wrongpassword" });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("should reject nonexistent email", async () => {
    const res = await request(app).post("/api/auth/login").send({ email: "noone@example.com", password: "password123" });
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it("should log in a valid normal user", async () => {
    const res = await request(app).post("/api/auth/login").send(USER);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.user.role).toBe("user");
  });

  it("GET /api/auth/me should return the logged-in admin after login (cookie auth)", async () => {
    const cookie = await loginAs(request(app), ADMIN);
    const res = await request(app).get("/api/auth/me").set("Cookie", cookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    adminId = res.body.user.id;
    expect(adminId).toBeGreaterThan(0);
    expect(res.body.user.email).toBe("admin@codveda.com");
    expect(res.body.user.role).toBe("admin");
  });

  it("GET /api/auth/me should return 401 without authentication", async () => {
    const res = await request(app).get("/api/auth/me");
    expect(res.status).toBe(401);
  });

  it("GET /api/auth/me should return 401 TOKEN_EXPIRED when access token is expired", async () => {
    const expiredToken = jwt.sign(
      { id: adminId, email: "admin@codveda.com", role: "admin" },
      config.jwt.accessSecret,
      { expiresIn: "-1s" }
    );
    const res = await request(app).get("/api/auth/me").set("Cookie", `access_token=${expiredToken}`);
    expect(res.status).toBe(401);
    expect(res.body.code).toBe("TOKEN_EXPIRED");
  });

  it("GET /api/auth/me should return 200 after refreshing an expired access token", async () => {
    const cookie = await loginAs(request(app), ADMIN);
    // Expire the access token by sending an expired one, but keep the refresh cookie
    const [, refresh] = cookie.split("; ");
    const expiredToken = jwt.sign(
      { id: adminId, email: "admin@codveda.com", role: "admin" },
      config.jwt.accessSecret,
      { expiresIn: "-1s" }
    );
    await request(app)
      .get("/api/auth/me")
      .set("Cookie", `access_token=${expiredToken}; ${refresh}`)
      .expect(401);

    const refreshRes = await request(app)
      .post("/api/auth/refresh")
      .set("Cookie", refresh);
    expect(refreshRes.status).toBe(200);
    const newCookie = authCookie(refreshRes.headers["set-cookie"]);
    const newAccess = cookieValue(refreshRes.headers["set-cookie"], "access_token");

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Cookie", `${newAccess}; ${refresh}`);
    expect(meRes.status).toBe(200);
    expect(meRes.body.user.id).toBe(adminId);
  });

  it("POST /api/auth/refresh should return 401 when refresh token is missing", async () => {
    const res = await request(app).post("/api/auth/refresh");
    expect(res.status).toBe(401);
    expect(res.body.code).toBe("REFRESH_TOKEN_MISSING");
  });

  it("POST /api/auth/logout should clear the session", async () => {
    const cookie = await loginAs(request(app), ADMIN);
    const logoutRes = await request(app).post("/api/auth/logout").set("Cookie", cookie);
    expect(logoutRes.status).toBe(200);
    // Logout response must instruct the browser to clear both cookies
    const cleared = (logoutRes.headers["set-cookie"] || []).join(";");
    expect(cleared).toContain("access_token=");
    expect(cleared).toContain("refresh_token=");
    expect(cleared).toContain("Expires=Thu, 01 Jan 1970");
    // After logout, the browser no longer sends the cookies -> 401
    const meRes = await request(app).get("/api/auth/me");
    expect(meRes.status).toBe(401);
  });
});

describe("Authorization", () => {
  it("should deny protected route access without authentication", async () => {
    const res = await request(app).get("/api/users");
    expect(res.status).toBe(401);
  });

  it("should allow admin to access admin-only route", async () => {
    const cookie = await loginAs(request(app), ADMIN);
    const res = await request(app).get("/api/users").set("Cookie", cookie);
    expect(res.status).toBe(200);
  });

  it("should deny normal user access to admin-only route", async () => {
    const cookie = await loginAs(request(app), USER);
    const res = await request(app).get("/api/users").set("Cookie", cookie);
    expect(res.status).toBe(403);
  });

  it("should allow normal user to access user routes", async () => {
    const cookie = await loginAs(request(app), USER);
    const res = await request(app).get("/api/notifications/stats").set("Cookie", cookie);
    expect(res.status).toBe(200);
  });
});
