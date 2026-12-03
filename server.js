/*
 * Local development server for Paanification.
 * Serves the static site AND runs the /api/settings serverless function locally,
 * so you can test the MongoDB connection + admin publish without deploying.
 *
 *   node server.js      → http://localhost:3000
 *
 * Reads config from .env (MONGODB_URI, ADMIN_SECRET, MONGODB_DB, PORT).
 * This file is for local testing only; Vercel does not use it.
 */
const http = require("http");
const fs = require("fs");
const path = require("path");

// ---- load .env into process.env (before requiring the handler) ----
try {
  const env = fs.readFileSync(path.join(__dirname, ".env"), "utf8");
  env.split(/\r?\n/).forEach(function (line) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m) return;
    let v = m[2];
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    if (!(m[1] in process.env)) process.env[m[1]] = v;
  });
} catch (e) {
  console.warn("No .env file found — the API will report MONGODB_URI not set.");
}

const PORT = process.env.PORT || 3000;
const settingsHandler = require("./api/settings.js");
const authHandler = require("./api/auth.js");

const MIME = {
  ".html": "text/html; charset=utf-8", ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8", ".svg": "image/svg+xml", ".json": "application/json",
  ".xml": "application/xml", ".txt": "text/plain", ".png": "image/png",
  ".jpg": "image/jpeg", ".ico": "image/x-icon", ".webp": "image/webp"
};

function sendFile(res, filePath) {
  fs.readFile(filePath, function (err, data) {
    if (err) { res.statusCode = 404; res.end("Not found"); return; }
    res.setHeader("Content-Type", MIME[path.extname(filePath).toLowerCase()] || "application/octet-stream");
    res.end(data);
  });
}

const server = http.createServer(function (req, res) {
  const url = req.url.split("?")[0];

  var apiHandler = url === "/api/settings" ? settingsHandler : (url === "/api/auth" ? authHandler : null);
  if (apiHandler) {
    // Shim the Vercel-style res.status().json() helpers onto Node's response.
    res.status = function (code) { this.statusCode = code; return this; };
    res.json = function (obj) { this.setHeader("Content-Type", "application/json"); this.end(JSON.stringify(obj)); return this; };
    if (req.method === "POST") {
      let body = "";
      req.on("data", function (c) { body += c; });
      req.on("end", function () { req.body = body; apiHandler(req, res); });
    } else {
      apiHandler(req, res);
    }
    return;
  }

  let file = url === "/" ? "/index.html" : url;
  const filePath = path.join(__dirname, decodeURIComponent(file));
  if (!filePath.startsWith(__dirname)) { res.statusCode = 403; res.end("Forbidden"); return; }

  fs.stat(filePath, function (err, st) {
    if (!err && st.isFile()) { sendFile(res, filePath); return; }
    fs.stat(filePath + ".html", function (e2, st2) {   // clean URLs: /admin → /admin.html
      if (!e2 && st2.isFile()) { sendFile(res, filePath + ".html"); return; }
      res.statusCode = 404; res.end("Not found");
    });
  });
});

server.listen(PORT, function () {
  console.log("Paanification running at http://localhost:" + PORT);
  console.log("  Site:  http://localhost:" + PORT + "/");
  console.log("  Admin: http://localhost:" + PORT + "/admin.html");
  console.log("  API:   http://localhost:" + PORT + "/api/settings");
});
