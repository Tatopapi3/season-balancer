// Season Balancer web server. No framework: node:http, JSON routes and static files.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./src/service.js";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json" };

const routes = {
  "GET /api/board": (q) => S.getBoard({ simulate: q.get("simulate") === "1" }),
  "GET /api/volunteers": () => S.listVolunteers(),
  "GET /api/public": () => S.publicData(),
  "POST /api/offers": (_q, b) => S.offerWinter(b),
  "POST /api/pledge": (_q, b) => S.pledgeShift(b),
  "POST /api/language-request": (_q, b) => S.languageRequest(b),
  "POST /api/read-reply": (_q, b) => S.readReply(b),
  "POST /api/cancel": (_q, b) => S.confirmCancel(b),
  "POST /api/weather-draft": (_q, b) => S.weatherHeadsUp(b),
  "POST /api/approve": (_q, b) => S.approveMessage(b.id),
  "POST /api/reset": () => (S.resetState(), { ok: true }),
};

const body = (req) =>
  new Promise((resolve) => {
    let raw = "";
    req.on("data", (c) => (raw += c));
    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        resolve({});
      }
    });
  });

http
  .createServer(async (req, res) => {
    const url = new URL(req.url, "http://localhost");
    const handler = routes[`${req.method} ${url.pathname}`];
    if (handler) {
      try {
        const out = await handler(url.searchParams, req.method === "POST" ? await body(req) : {});
        res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(out));
      } catch (e) {
        res.writeHead(400, { "content-type": "application/json" }).end(JSON.stringify({ error: String(e.message || e) }));
      }
      return;
    }
    const rel = url.pathname === "/" ? "index.html" : url.pathname.slice(1);
    const file = path.join(ROOT, "public", rel);
    if (!file.startsWith(path.join(ROOT, "public")) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404).end("Not found");
      return;
    }
    res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" }).end(fs.readFileSync(file));
  })
  .listen(PORT, () => console.log(`Season Balancer running at http://localhost:${PORT}`));
