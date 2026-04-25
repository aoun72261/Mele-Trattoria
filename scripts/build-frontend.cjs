const fs = require("node:fs");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const dist = path.join(root, "dist");
const apiBaseUrl = (process.env.FRONTEND_API_BASE_URL || "").replace(/\/$/, "");

function copy(source, target) {
  const stats = fs.statSync(source);
  if (stats.isDirectory()) {
    fs.mkdirSync(target, { recursive: true });
    for (const entry of fs.readdirSync(source)) {
      copy(path.join(source, entry), path.join(target, entry));
    }
    return;
  }
  fs.copyFileSync(source, target);
}

fs.rmSync(dist, { recursive: true, force: true });
fs.mkdirSync(dist, { recursive: true });

let html = fs.readFileSync(path.join(root, "index.html"), "utf8");
html = html.replace(/API_BASE_URL:\s*""/, `API_BASE_URL: ${JSON.stringify(apiBaseUrl)}`);
fs.writeFileSync(path.join(dist, "index.html"), html);

copy(path.join(root, "src"), path.join(dist, "src"));
copy(path.join(root, "mele-menu-1.jpg"), path.join(dist, "mele-menu-1.jpg"));
copy(path.join(root, "mele-menu-2.jpg"), path.join(dist, "mele-menu-2.jpg"));

console.log(`Frontend exported to ${dist}`);
console.log(apiBaseUrl ? `API base URL: ${apiBaseUrl}` : "API base URL: same origin /api");
