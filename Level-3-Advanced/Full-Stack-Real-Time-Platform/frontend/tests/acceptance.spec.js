import { test, expect } from "@playwright/test";
import { chromium } from "playwright";

const ADMIN_EMAIL = "admin@codveda.com";
const ADMIN_PASSWORD = "Admin@123";
const USER_EMAIL = "demouser2026@example.com";
const USER_PASSWORD = "DemoUser@123";

async function freshIncognitoPage() {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--incognito"],
    headless: true,
  });
  const context = await browser.newContext();
  const page = await context.newPage();
  const responses = [];
  page.on("response", (res) => {
    if (res.url().includes("/api/")) {
      responses.push({
        url: res.url(),
        status: res.status(),
        headers: res.headers(),
      });
    }
  });
  return { browser, context, page, responses };
}

async function login(page, email, password) {
  await page.goto("http://localhost:5173/login");
  await page.fill('input[name="email"]', email);
  await page.fill('input[name="password"]', password);
  await page.click('button[type="submit"]');
  await page.waitForURL((url) => url.pathname === "/user" || url.pathname === "/admin", { timeout: 15000 });
}

test.describe("Acceptance criteria - real Chrome Incognito (after rate limiter fix)", () => {
  test("A. Admin login redirects to /admin", async () => {
    const { browser, context, page } = await freshIncognitoPage();
    try {
      await login(page, ADMIN_EMAIL, ADMIN_PASSWORD);
      const url = page.url();
      console.log("A. ADMIN LOGIN ===");
      console.log("URL:", url);
      expect(url).toContain("/admin");
    } finally {
      await context.close(); await browser.close();
    }
  });

  test("B. Normal User login redirects to /user", async () => {
    const { browser, context, page } = await freshIncognitoPage();
    try {
      await login(page, USER_EMAIL, USER_PASSWORD);
      const url = page.url();
      console.log("B. USER LOGIN ===");
      console.log("URL:", url);
      expect(url).toContain("/user");
    } finally {
      await context.close(); await browser.close();
    }
  });

  test("C. GET /auth/me returns 200 after login", async () => {
    const { browser, context, page } = await freshIncognitoPage();
    try {
      await login(page, USER_EMAIL, USER_PASSWORD);
      // Direct API check: /auth/me should return 200 with session cookie
      const meRes = await page.request.get("http://localhost:5173/api/auth/me");
      console.log("C. GET /auth/me ===");
      console.log("/auth/me status:", meRes.status());
      expect(meRes.status()).toBe(200);
    } finally {
      await context.close(); await browser.close();
    }
  });

  test("D. Session persists after page refresh", async () => {
    const { browser, context, page, responses } = await freshIncognitoPage();
    try {
      await login(page, USER_EMAIL, USER_PASSWORD);
      await page.reload();
      await page.waitForTimeout(1500);
      const url = page.url();
      const dashboardVisible = await page.locator("h1:has-text('User Dashboard')").isVisible();
      const meAfterReload = responses.find((r) => r.url.includes("/auth/me") && r.status === 200);
      console.log("D. SESSION PERSISTENCE ===");
      console.log("URL after reload:", url);
      console.log("Dashboard visible:", dashboardVisible);
      console.log("/auth/me 200 after reload:", !!meAfterReload);
      expect(url).toContain("/user");
      expect(dashboardVisible).toBe(true);
    } finally {
      await context.close(); await browser.close();
    }
  });

  test("E. Products API returns 200", async () => {
    const { browser, context, page } = await freshIncognitoPage();
    try {
      await login(page, USER_EMAIL, USER_PASSWORD);
      const productsRes = await page.request.get("http://localhost:5173/api/products");
      const categoriesRes = await page.request.get("http://localhost:5173/api/categories");
      console.log("E. PRODUCTS API ===");
      console.log("Products status:", productsRes.status());
      console.log("Categories status:", categoriesRes.status());
      expect(productsRes.status()).toBe(200);
      expect(categoriesRes.status()).toBe(200);
    } finally {
      await context.close(); await browser.close();
    }
  });

  test("F. No false product loading error toast", async () => {
    const { browser, context, page, responses } = await freshIncognitoPage();
    try {
      await login(page, USER_EMAIL, USER_PASSWORD);
      await page.waitForTimeout(1500);
      const errorToast = await page.locator('.toast').textContent().catch(() => "");
      const hasErrorToast = errorToast.includes("Failed to load") || errorToast.includes("error");
      console.log("F. NO FALSE ERROR TOAST ===");
      console.log("Toast text:", errorToast);
      console.log("Has error toast:", hasErrorToast);
      expect(hasErrorToast).toBe(false);
    } finally {
      await context.close(); await browser.close();
    }
  });

  test("G. Logout clears session and redirects to /login", async () => {
    const { browser, context, page, responses } = await freshIncognitoPage();
    try {
      await login(page, USER_EMAIL, USER_PASSWORD);
      const logoutRes = await page.request.post("http://localhost:5173/api/auth/logout");
      await page.reload();
      await page.waitForTimeout(1200);
      const url = page.url();
      const cookies = await context.cookies();
      const tokenCookies = cookies.filter((c) => c.name.includes("token"));
      console.log("G. LOGOUT ===");
      console.log("Logout API status:", logoutRes.status());
      console.log("URL after logout:", url);
      console.log("Remaining token cookies:", JSON.stringify(tokenCookies.map((c) => c.name)));
      expect(url).toContain("/login");
      expect(tokenCookies.length).toBe(0);
    } finally {
      await context.close(); await browser.close();
    }
  });

  test("H. No unexpected HTTP 429 during normal usage", async () => {
    const { browser, context, page, responses } = await freshIncognitoPage();
    try {
      await login(page, USER_EMAIL, USER_PASSWORD);
      await page.reload();
      await page.waitForTimeout(1500);
      const all429 = responses.filter((r) => r.status === 429);
      const statusSummary = responses.reduce((acc, r) => {
        acc[r.status] = (acc[r.status] || 0) + 1;
        return acc;
      }, {});
      console.log("H. NO UNEXPECTED 429 ===");
      console.log("All responses by status:", JSON.stringify(statusSummary));
      console.log("429 responses:", JSON.stringify(all429.map((r) => ({ url: r.url, status: r.status }))));
      expect(all429.length).toBe(0);
    } finally {
      await context.close(); await browser.close();
    }
  });
});
