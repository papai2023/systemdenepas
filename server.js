const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = Number(process.env.PORT || 8080);
const ROOT = __dirname;
const STATE_FILE = path.join(ROOT, "shared-state.json");

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon"
};

function ensureStateFile() {
  if (!fs.existsSync(STATE_FILE)) {
    const initial = { shared: null, updatedAt: null };
    fs.writeFileSync(STATE_FILE, JSON.stringify(initial, null, 2), "utf8");
  }
}

function readState() {
  ensureStateFile();
  const raw = fs.readFileSync(STATE_FILE, "utf8");
  return JSON.parse(raw || "{}");
}

function writeState(payload) {
  fs.writeFileSync(STATE_FILE, JSON.stringify(payload, null, 2), "utf8");
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store"
  });
  res.end(JSON.stringify(data));
}

function serveFile(reqPath, res) {
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
  let filePath = path.join(ROOT, safePath);
  if (safePath === "/" || safePath === "\\") {
    filePath = path.join(ROOT, "index.html");
  }

  if (!filePath.startsWith(ROOT)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404);
      res.end("Not found");
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const type = MIME[ext] || "application/octet-stream";
    res.writeHead(200, { "Content-Type": type });
    fs.createReadStream(filePath).pipe(res);
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/api/state" && req.method === "GET") {
    const data = readState();
    sendJson(res, 200, data);
    return;
  }

  if (url.pathname === "/api/state" && req.method === "POST") {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk;
      if (body.length > 25 * 1024 * 1024) {
        req.destroy();
      }
    });
    req.on("end", () => {
      try {
        const payload = JSON.parse(body || "{}");
        if (!payload || typeof payload !== "object" || !("shared" in payload)) {
          sendJson(res, 400, { error: "Invalid payload" });
          return;
        }
        writeState({
          shared: payload.shared,
          updatedAt: payload.updatedAt || new Date().toISOString()
        });
        sendJson(res, 200, { ok: true });
      } catch (_) {
        sendJson(res, 400, { error: "Invalid JSON" });
      }
    });
    return;
  }

  if (req.method === "GET") {
    serveFile(url.pathname, res);
    return;
  }

  res.writeHead(405);
  res.end("Method not allowed");
});

ensureStateFile();
server.listen(PORT, () => {
  console.log(`NEPAS server running on http://0.0.0.0:${PORT}`);
});
