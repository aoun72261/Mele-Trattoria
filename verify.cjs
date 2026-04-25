const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const { chromium } = require("playwright");

const root = __dirname;
const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml"
};

const server = http.createServer((request, response) => {
  const rawPath = decodeURIComponent((request.url || "/").split("?")[0]);
  const safePath = path.normalize(rawPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(root, safePath === "/" ? "index.html" : safePath);
  if (!fs.existsSync(filePath) || rawPath.includes("..") || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(root, "index.html");
  }
  response.writeHead(200, {
    "Content-Type": types[path.extname(filePath)] || "application/octet-stream",
    "Cache-Control": "no-store"
  });
  fs.createReadStream(filePath).pipe(response);
});

(async () => {
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const logs = [];
  page.on("console", (message) => logs.push(`${message.type()}: ${message.text()}`));
  page.on("pageerror", (error) => logs.push(`pageerror: ${error.message}`));

  await page.goto(`http://127.0.0.1:${port}`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(2200);
  const title = await page.locator("h1").first().textContent({ timeout: 10000 });
  const heroButtons = await page.locator(".hero-buttons a").count();
  await page.locator("text=View Menu").first().click();
  await page.waitForTimeout(1300);
  const menuCards = await page.locator(".menu-item-card").count();
  await page.locator("text=Add to Cart").first().click();
  await page.waitForTimeout(600);
  const drawerVisible = await page.locator(".cart-drawer").isVisible().catch(() => false);
  await page.screenshot({ path: path.join(root, "preview-desktop.png"), fullPage: true });
  await page.locator(".cart-drawer .icon-button").first().click();
  await page.waitForTimeout(450);

  await page.setViewportSize({ width: 390, height: 900 });
  await page.goto(`http://127.0.0.1:${port}/#/menu`, { waitUntil: "networkidle", timeout: 60000 });
  await page.waitForTimeout(1200);
  const mobileNavVisible = await page.locator(".mobile-bottom-nav").isVisible().catch(() => false);
  await page.locator(".mobile-menu").click();
  await page.waitForTimeout(350);
  const staffLoginVisible = await page.locator("text=Staff Login").isVisible().catch(() => false);
  const drawerBackground = await page.locator(".mobile-drawer aside").evaluate((node) => getComputedStyle(node).backgroundColor);
  await page.screenshot({ path: path.join(root, "preview-mobile.png"), fullPage: true });

  await browser.close();
  server.close();
  console.log(
    JSON.stringify(
      {
        title,
        heroButtons,
        menuCards,
        drawerVisible,
        mobileNavVisible,
        staffLoginVisible,
        drawerBackground,
        logs: logs.slice(0, 20)
      },
      null,
      2
    )
  );
})().catch(async (error) => {
  server.close();
  console.error(error);
  process.exit(1);
});
