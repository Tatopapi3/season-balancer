// Season Balancer MCP server. Lets Claude (Desktop, Code or any MCP client) read the live shift
// board and public data. Every tool is read-only: nothing is sent or changed here. The coordinator
// approves messages and changes in the web app.
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { PANTRY, VOLUNTEERS } from "../src/data.js";
import * as E from "../src/engine.js";
import * as P from "../src/public-data.js";
import { loadState, holidayMap } from "../src/service.js";

const server = new McpServer({ name: "season-balancer", version: "0.1.0" });
const out = (data) => ({ content: [{ type: "text", text: JSON.stringify(data, null, 2) }] });
const fail = (msg) => ({ isError: true, content: [{ type: "text", text: msg }] });
const slim = (v) => ({ shift_id: v.id, date: v.date, day: v.dayLabel, time: v.human, filled: v.filled, needed: v.needed, waiting: v.waiting, status: v.flags.map((f) => f.text + (f.detail ? ` (${f.detail})` : "")), languages_needed: v.languagesNeeded });
const READONLY = { readOnlyHint: true, openWorldHint: true };

server.registerTool(
  "get_season_summary",
  { title: "Season summary", description: "Volunteers signed up vs needed for each month from December to March at the Hour Children food pantry (sample volunteer data).", inputSchema: {}, annotations: READONLY },
  async () => out(E.seasonSummary(loadState()))
);

server.registerTool(
  "get_shift_board",
  {
    title: "Shift board",
    description: "Upcoming pantry distributions (Mon, Tue, Thu) with staffing status in words, language gaps and holiday flags.",
    inputSchema: {
      from: z.string().optional().describe("Start date YYYY-MM-DD"),
      to: z.string().optional().describe("End date YYYY-MM-DD"),
      only: z.enum(["all", "short", "full", "language", "holiday"]).default("all"),
      limit: z.number().int().min(1).max(60).default(20),
    },
    annotations: READONLY,
  },
  async ({ from, to, only, limit }) => {
    const state = loadState();
    const hol = await holidayMap();
    let rows = state.shifts.filter((s) => s.date >= "2026-12-17" && (!from || s.date >= from) && (!to || s.date <= to)).map((s) => E.shiftView(state, s, hol));
    if (only !== "all") rows = rows.filter((r) => r.flags.some((f) => f.kind === only));
    return out(rows.slice(0, limit).map(slim));
  }
);

server.registerTool(
  "find_language_gaps",
  { title: "Language gaps", description: "Shifts that have no assigned volunteer who speaks a needed language.", inputSchema: { language: z.string().optional().describe("e.g. Spanish, Bengali") }, annotations: READONLY },
  async ({ language }) => {
    const state = loadState();
    const rows = state.shifts.filter((s) => s.date >= "2026-12-17").map((s) => E.shiftView(state, s)).filter((r) => r.flags.some((f) => f.kind === "language") && (!language || r.languagesNeeded.includes(language)));
    return out(rows.map(slim));
  }
);

server.registerTool(
  "suggest_winter_shifts",
  {
    title: "Suggest winter shifts",
    description: "For a volunteer whose December shift is full, the 3 most understaffed January to March shifts they can do, with reasons.",
    inputSchema: { volunteer_id: z.string().describe("e.g. v01"), from_shift_id: z.string().optional().describe("The full shift, e.g. 2026-12-17-Thu") },
    annotations: READONLY,
  },
  async ({ volunteer_id, from_shift_id }) => {
    const state = loadState();
    if (!E.volunteer(state, volunteer_id)) return fail(`Unknown volunteer ${volunteer_id}`);
    return out(E.winterOffers(state, volunteer_id, from_shift_id, await holidayMap()).map((o) => ({ ...slim(o.shift), why: o.why })));
  }
);

server.registerTool(
  "rank_backfill_candidates",
  {
    title: "Rank backfill candidates",
    description: "The best 3 people to ask to cover a shift: speaks the needed language, free that weekday, under the weekly cap, fewest recent shifts.",
    inputSchema: { shift_id: z.string(), cancelled_volunteer_id: z.string().optional() },
    annotations: READONLY,
  },
  async ({ shift_id, cancelled_volunteer_id }) => {
    const state = loadState();
    if (!state.shifts.some((s) => s.id === shift_id)) return fail(`Unknown shift ${shift_id}`);
    return out(E.backfillCandidates(state, shift_id, cancelled_volunteer_id).map((c) => ({ id: c.volunteer.id, name: c.volunteer.name, languages: c.volunteer.languages, why: c.why })));
  }
);

server.registerTool(
  "get_weather_for_shift",
  {
    title: "Weather for a shift",
    description: "National Weather Service hourly forecast for a distribution window (covers about the next 7 days) and any weather risk: 50% or more precipitation, 32°F or colder, or 90°F or hotter.",
    inputSchema: { shift_id: z.string() },
    annotations: READONLY,
  },
  async ({ shift_id }) => {
    const shift = loadState().shifts.find((s) => s.id === shift_id);
    if (!shift) return fail(`Unknown shift ${shift_id}`);
    return out({ shift: shift_id, source: "api.weather.gov", ...P.weatherForShift(await P.getWeather(), shift) });
  }
);

server.registerTool(
  "get_neighborhood_languages",
  { title: "Neighborhood languages", description: "Limited-English-proficient speakers by language in the pantry's community district (NYC Open Data, ACS 2015-2019). Use it to decide which languages to recruit.", inputSchema: {}, annotations: READONLY },
  async () => out(await P.getLanguages())
);

server.registerTool(
  "get_org_profile",
  { title: "Nonprofit profile", description: "Hour Children's public Form 990 figures from ProPublica Nonprofit Explorer.", inputSchema: {}, annotations: READONLY },
  async () => out(await P.getOrg())
);

server.registerTool(
  "list_volunteers",
  { title: "List volunteers", description: "Sample volunteers (made up) with languages, days and roles.", inputSchema: { language: z.string().optional() }, annotations: { readOnlyHint: true } },
  async ({ language }) => out(VOLUNTEERS.filter((v) => !language || v.languages.includes(language)).map(({ id, name, languages, days, roles, past }) => ({ id, name, languages, days, roles, past_shifts: past })))
);

server.registerTool(
  "list_pending_drafts",
  { title: "Pending drafts", description: "Message drafts created in the web app, with their approval status. Staff approve every message there.", inputSchema: {}, annotations: { readOnlyHint: true } },
  async () => out(loadState().messages.map(({ id, type, subject, status, to }) => ({ id, type, subject, status, to: to.map((p) => p.name) })))
);

await server.connect(new StdioServerTransport());
console.error(`Season Balancer MCP ready (${PANTRY.name})`);
