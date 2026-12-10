jest.setTimeout(60000);

const request = require("supertest");
const app = require("../server");
const { connectDb, sequelize } = require("../models");
const { User } = require("../models");
const { Category } = require("../models");
const { Product } = require("../models");
const { Notification } = require("../models");

const TEST_ADMIN_EMAIL = "crud-admin@example.com";
const TEST_ADMIN_PASS = "CrudAdmin@123!";
const TEST_USER_EMAIL = "crud-user@example.com";
const TEST_USER_PASS = "CrudUser@123!";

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

let adminCookie;
let userCookie;
let adminId;
let userId;
let categoryId;

beforeAll(async () => {
  await connectDb();
  await sequelize.sync({ alter: false, force: false });

  let admin = await User.findOne({ where: { email: TEST_ADMIN_EMAIL } });
  if (!admin) {
    admin = await User.create({
      name: "CRUD Admin",
      email: TEST_ADMIN_EMAIL,
      password: TEST_ADMIN_PASS,
      role: "admin",
      isActive: true,
    });
  } else {
    admin.password = TEST_ADMIN_PASS;
    admin.role = "admin";
    admin.isActive = true;
    await admin.save();
  }
  adminId = admin.id;
  adminCookie = await loginAs(request(app), { email: TEST_ADMIN_EMAIL, password: TEST_ADMIN_PASS });

  let user = await User.findOne({ where: { email: TEST_USER_EMAIL } });
  if (!user) {
    user = await User.create({
      name: "CRUD User",
      email: TEST_USER_EMAIL,
      password: TEST_USER_PASS,
      role: "user",
      isActive: true,
    });
  } else {
    user.password = TEST_USER_PASS;
    user.role = "user";
    user.isActive = true;
    await user.save();
  }
  userId = user.id;
  userCookie = await loginAs(request(app), { email: TEST_USER_EMAIL, password: TEST_USER_PASS });

  const cat = await Category.create({ name: "CRUD Category", description: "A category for CRUD tests" });
  categoryId = cat.id;
});

afterAll(async () => {
  await Notification.destroy({ where: {} });
  await Product.destroy({ where: {} });
  await Category.destroy({ where: {} });
  await User.destroy({ where: { email: [TEST_ADMIN_EMAIL, TEST_USER_EMAIL] } });
  await sequelize.close();
});

describe("Category CRUD (admin only)", () => {
  it("GET /api/categories returns the category list (admin)", async () => {
    const res = await request(app).get("/api/categories").set("Cookie", adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.categories)).toBe(true);
    expect(res.body.categories.some((c) => c.name === "CRUD Category")).toBe(true);
  });

  it("GET /api/categories returns 401 without authentication", async () => {
    const res = await request(app).get("/api/categories");
    expect(res.status).toBe(401);
  });

  it("POST /api/categories creates a category (admin)", async () => {
    const res = await request(app)
      .post("/api/categories")
      .set("Cookie", adminCookie)
      .send({ name: "New CRUD Category", description: "Created via test" });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.category.name).toBe("New CRUD Category");
  });

  it("POST /api/categories rejects duplicate name (admin)", async () => {
    const res = await request(app)
      .post("/api/categories")
      .set("Cookie", adminCookie)
      .send({ name: "New CRUD Category" });
    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
  });

  it("POST /api/categories rejects normal user (403)", async () => {
    const res = await request(app)
      .post("/api/categories")
      .set("Cookie", userCookie)
      .send({ name: "User Category" });
    expect(res.status).toBe(403);
  });

  it("PUT /api/categories/:id updates a category (admin)", async () => {
    const res = await request(app)
      .put(`/api/categories/${categoryId}`)
      .set("Cookie", adminCookie)
      .send({ name: "Updated CRUD Category", description: "Updated via test" });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.category.name).toBe("Updated CRUD Category");
  });

  it("DELETE /api/categories/:id deletes a category (admin)", async () => {
    const toDelete = await Category.create({ name: "To Delete Category" });
    const res = await request(app)
      .delete(`/api/categories/${toDelete.id}`)
      .set("Cookie", adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const gone = await Category.findByPk(toDelete.id);
    expect(gone).toBeNull();
  });
});

describe("User Management (admin only)", () => {
  it("GET /api/users returns all users (admin)", async () => {
    const res = await request(app).get("/api/users").set("Cookie", adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.users)).toBe(true);
    expect(res.body.users.some((u) => u.email === TEST_USER_EMAIL)).toBe(true);
    expect(res.body.users.every((u) => !u.password)).toBe(true);
  });

  it("GET /api/users returns 401 without authentication", async () => {
    const res = await request(app).get("/api/users");
    expect(res.status).toBe(401);
  });

  it("GET /api/users rejects normal user (403)", async () => {
    const res = await request(app).get("/api/users").set("Cookie", userCookie);
    expect(res.status).toBe(403);
  });
});

describe("Product CRUD with category association", () => {
  let productId;

  it("POST /api/products creates a product with category (admin)", async () => {
    const res = await request(app)
      .post("/api/products")
      .set("Cookie", adminCookie)
      .send({ name: "CRUD Product", description: "A test product", price: 99.99, stock: 10, categoryId });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.product.categoryId).toBe(categoryId);
    productId = res.body.product.id;
  });

  it("GET /api/products/:id returns product with category name", async () => {
    const res = await request(app).get(`/api/products/${productId}`).set("Cookie", adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.product.category.name).toBe("Updated CRUD Category");
  });

  it("GET /api/products filters by categoryId", async () => {
    const res = await request(app)
      .get("/api/products")
      .set("Cookie", adminCookie)
      .query({ categoryId });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.products.every((p) => p.categoryId === categoryId || p.category && p.category.id === categoryId)).toBe(true);
  });

  it("PUT /api/products/:id updates category association (admin)", async () => {
    const newCat = await Category.create({ name: "Second Category" });
    const res = await request(app)
      .put(`/api/products/${productId}`)
      .set("Cookie", adminCookie)
      .send({ categoryId: newCat.id });
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    // Revert the association so the new category can be deleted (FK RESTRICT)
    await request(app)
      .put(`/api/products/${productId}`)
      .set("Cookie", adminCookie)
      .send({ categoryId });
    await newCat.destroy();
  });

  it("POST /api/products rejects invalid categoryId (400)", async () => {
    const res = await request(app)
      .post("/api/products")
      .set("Cookie", adminCookie)
      .send({ name: "Bad Product", price: 10, stock: 1, categoryId: 999999 });
    expect(res.status).toBe(400);
  });

  it("DELETE /api/products/:id deletes a product (admin)", async () => {
    const res = await request(app).delete(`/api/products/${productId}`).set("Cookie", adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    const gone = await Product.findByPk(productId);
    expect(gone).toBeNull();
  });
});

describe("Notification CRUD", () => {
  let notificationId;

  it("POST /api/notifications creates a notification and delivers (admin)", async () => {
    const res = await request(app)
      .post("/api/notifications")
      .set("Cookie", adminCookie)
      .send({ userId, title: "CRUD Notification", message: "Hello from test", type: "info" });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.notification.userId).toBe(userId);
    notificationId = res.body.notification.id;
  });

  it("POST /api/notifications rejects normal user (403)", async () => {
    const res = await request(app)
      .post("/api/notifications")
      .set("Cookie", userCookie)
      .send({ userId: adminId, title: "X", message: "Y" });
    expect(res.status).toBe(403);
  });

  it("GET /api/notifications lists own notifications (user)", async () => {
    const res = await request(app).get("/api/notifications").set("Cookie", userCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(Array.isArray(res.body.notifications)).toBe(true);
    expect(res.body.notifications.some((n) => n.id === notificationId)).toBe(true);
  });

  it("GET /api/notifications lists own notifications (admin)", async () => {
    const res = await request(app).get("/api/notifications").set("Cookie", adminCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("GET /api/notifications/stats returns total and unread (user)", async () => {
    const res = await request(app).get("/api/notifications/stats").set("Cookie", userCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(typeof res.body.total).toBe("number");
    expect(typeof res.body.unread).toBe("number");
  });

  it("PATCH /api/notifications/:id/read marks notification read (user)", async () => {
    const res = await request(app)
      .patch(`/api/notifications/${notificationId}/read`)
      .set("Cookie", userCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.notification.isRead).toBe(true);
  });

  it("PATCH /api/notifications/read-all marks all read (user)", async () => {
    await request(app)
      .post("/api/notifications")
      .set("Cookie", adminCookie)
      .send({ userId, title: "Second", message: "Another" });
    const res = await request(app).patch("/api/notifications/read-all").set("Cookie", userCookie);
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it("GET /api/notifications returns 401 without authentication", async () => {
    const res = await request(app).get("/api/notifications");
    expect(res.status).toBe(401);
  });
});
