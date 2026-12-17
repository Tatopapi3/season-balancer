// Request handler shared by the local server and the Vercel function.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as S from "./service.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".json": "application/json" };

const routes = {
  "GET /api/board": (q) => S.getBoard({ simulate: q.get("simulate") === "1" }),
  "POST /api/board": (_q, b) => S.getBoard({ simulate: !!b.simulate }),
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
    if (req.body !== undefined && req.body !== null) return resolve(typeof req.body === "string" ? (() => { try { return JSON.parse(req.body); } catch { return {}; } })() : req.body);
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

export default async function handler(req, res) {
  const url = new URL(req.url, "http://localhost");
  const route = routes[`${req.method} ${url.pathname}`];
  if (route) {
    try {
      const b = req.method === "POST" ? await body(req) : {};
      let out;
      if (process.env.VERCEL && req.method === "POST") {
        const store = { state: b.state || null };
        out = await S.requestState.run(store, async () => ({ ...(await route(url.searchParams, b)), _state: S.loadState() }));
      } else if (process.env.VERCEL) {
        out = await S.requestState.run({ state: null }, () => route(url.searchParams, b));
      } else {
        out = await route(url.searchParams, b);
      }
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
}
