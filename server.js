const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const products = [
  { id: 1, name: "Canvas Backpack", price: 39.99, emoji: "🎒" },
  { id: 2, name: "Ceramic Mug", price: 14.5, emoji: "☕" },
  { id: 3, name: "Desk Plant", price: 22, emoji: "🪴" },
  { id: 4, name: "Notebook Set", price: 12.99, emoji: "📒" }
];

const publicDirectory = path.join(__dirname, "public");
const staticFiles = {
  "/": { file: "index.html", type: "text/html; charset=utf-8" },
  "/app.js": { file: "app.js", type: "text/javascript; charset=utf-8" },
  "/styles.css": { file: "styles.css", type: "text/css; charset=utf-8" }
};

function send(response, statusCode, contentType, body) {
  response.writeHead(statusCode, { "Content-Type": contentType });
  response.end(body);
}

function createServer() {
  return http.createServer((request, response) => {
    const pathname = new URL(request.url, "http://localhost").pathname;

    if (request.method !== "GET") {
      send(response, 405, "application/json; charset=utf-8", JSON.stringify({ error: "Method not allowed" }));
      return;
    }

    if (pathname === "/health") {
      send(response, 200, "application/json; charset=utf-8", JSON.stringify({ status: "ok" }));
      return;
    }

    if (pathname === "/api/products") {
      send(response, 200, "application/json; charset=utf-8", JSON.stringify(products));
      return;
    }

    const asset = staticFiles[pathname];
    if (!asset) {
      send(response, 404, "application/json; charset=utf-8", JSON.stringify({ error: "Not found" }));
      return;
    }

    fs.readFile(path.join(publicDirectory, asset.file), (error, contents) => {
      if (error) {
        send(response, 500, "text/plain; charset=utf-8", "Unable to load the page");
        return;
      }

      send(response, 200, asset.type, contents);
    });
  });
}

if (require.main === module) {
  const port = Number(process.env.PORT || 3000);
  createServer().listen(port, "0.0.0.0", () => {
    console.log(`Storefront listening on port ${port}`);
  });
}

module.exports = { createServer };
