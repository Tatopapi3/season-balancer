// Operations shared by the web server and the MCP server. State lives in data/state.json.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { AsyncLocalStorage } from "node:async_hooks";
import { PANTRY, VOLUNTEERS, DEMO_TODAY } from "./data.js";
import * as E from "./engine.js";
import * as P from "./public-data.js";
import { draft, parseReply, llmMode } from "./drafts.js";

const FILE = process.env.VERCEL ? "/tmp/season-balancer-state.json" : path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data", "state.json");

// On Vercel the server keeps no state between requests: the browser sends its own copy of the demo
// state with each call and gets the updated copy back. Locally (and for the MCP server) state lives in a file.
export const requestState = new AsyncLocalStorage();

export function loadState() {
  const ctx = requestState.getStore();
  if (ctx) return (ctx.state ||= E.seedState());
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8"));
  } catch {
    return E.seedState();
  }
}
export function saveState(s) {
  const ctx = requestState.getStore();
  if (ctx) {
    ctx.state = s;
    return;
  }
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(s));
}
export function resetState() {
  const s = E.seedState();
  saveState(s);
  return s;
}

const safe = async (p) => {
  try {
    return await p;
  } catch {
    return null;
  }
};
// Public holidays plus two eves that fall on distribution days; staff should confirm the pantry is open.
const EXTRA_DAYS = { "2026-12-24": "Christmas Eve", "2026-12-31": "New Year's Eve" };
export const holidayMap = async () => ({ ...EXTRA_DAYS, ...((await safe(P.getHolidays()))?.byDate || {}) });
const upcoming = (s) => s.date >= "2026-12-17";
const otherLanguage = (v) => v.languages.find((l) => l !== "English") || null;
const person = (v) => ({ id: v.id, name: v.name, email: v.email, languages: v.languages });

function addMessage(state, d, to, extra = {}) {
  const m = { id: `m${state.seq++}`, ...d, ...extra, to: to.map(person), status: "needs approval", createdAt: new Date().toISOString() };
  state.messages.unshift(m);
  return m;
}

export async function getBoard({ simulate = false } = {}) {
  const state = loadState();
  const hol = await holidayMap();
  const weather = await safe(P.getWeather());
  const shifts = state.shifts.filter(upcoming).map((s, i) => ({
    ...E.shiftView(state, s, hol),
    weather: weather ? P.weatherForShift(weather, s, simulate && i < 3) : { available: false },
  }));
  return { shifts, season: E.seasonSummary(state), waitlist: waitlist(state), messages: state.messages, llm: llmMode(), today: DEMO_TODAY };
}

function waitlist(state) {
  return state.assignments
    .filter((a) => a.status === "waitlisted")
    .map((a) => {
      const s = state.shifts.find((x) => x.id === a.shiftId);
      const v = E.volunteer(state, a.volunteerId);
      return { volunteerId: v.id, name: v.name, languages: v.languages, shiftId: s.id, date: s.date, dayLabel: s.dayLabel, human: s.human };
    })
    .filter((w) => w.date >= "2026-12-17")
    .sort((a, b) => a.date.localeCompare(b.date));
}

export const listVolunteers = () => VOLUNTEERS.map(person);

export async function offerWinter({ volunteerId, shiftId }) {
  const state = loadState();
  const hol = await holidayMap();
  const vol = E.volunteer(state, volunteerId);
  const shift = state.shifts.find((s) => s.id === shiftId);
  const offers = E.winterOffers(state, volunteerId, shiftId, hol);
  const d = await draft("redirect", { volunteer: vol, shift, offers: offers.map((o) => o.shift), language: otherLanguage(vol) });
  const message = addMessage(state, d, [vol], { shiftId });
  saveState(state);
  return { offers: offers.map((o) => ({ shift: o.shift, why: o.why })), message };
}

export function pledgeShift({ volunteerId, shiftId, fromShiftId }) {
  const state = loadState();
  const a = E.pledge(state, volunteerId, shiftId, fromShiftId);
  saveState(state);
  return a;
}

export async function languageRequest({ shiftId }) {
  const state = loadState();
  const shift = state.shifts.find((s) => s.id === shiftId);
  const language = shift.languagesNeeded[0] || "Spanish";
  const cands = E.languageCandidates(state, shiftId);
  const d = await draft("language-request", { shift, language, names: cands.map((c) => c.volunteer.name.split(" ")[0]).join(", ") || "there" });
  const message = addMessage(state, d, cands.map((c) => c.volunteer), { shiftId });
  saveState(state);
  return { candidates: cands.map((c) => ({ ...person(c.volunteer), why: c.why })), message };
}

export async function readReply({ volunteerId, text }) {
  const state = loadState();
  const vol = E.volunteer(state, volunteerId);
  const parsed = await parseReply(text, state.shifts.filter(upcoming), E.parseReplyFallback(text));
  const shift = E.matchShiftForReply(state, volunteerId, parsed, DEMO_TODAY);
  return { volunteer: person(vol), parsed, shift: shift ? E.shiftView(state, shift, await holidayMap()) : null };
}

export async function confirmCancel({ volunteerId, shiftId }) {
  const state = loadState();
  const hol = await holidayMap();
  const vol = E.volunteer(state, volunteerId);
  const shift = state.shifts.find((s) => s.id === shiftId);
  E.cancel(state, volunteerId, shiftId);
  const cands = E.backfillCandidates(state, shiftId, volunteerId);
  const lang = shift.languagesNeeded.find((l) => cands.some((c) => c.volunteer.languages.includes(l))) || null;
  const backfill = addMessage(
    state,
    await draft("backfill", { shift, names: cands.map((c) => c.volunteer.name.split(" ")[0]).join(", ") || "there", language: lang === "Spanish" ? "Spanish" : null }),
    cands.map((c) => c.volunteer),
    { shiftId }
  );
  const next = E.nextOpenShift(state, volunteerId, hol);
  const rainCheck = addMessage(state, await draft("rain-check", { volunteer: vol, shift, next, language: otherLanguage(vol) }), [vol], { shiftId });
  saveState(state);
  return { shift: E.shiftView(state, shift, hol), candidates: cands.map((c) => ({ ...person(c.volunteer), why: c.why })), messages: [backfill, rainCheck] };
}

export async function weatherHeadsUp({ shiftId, simulate = false }) {
  const state = loadState();
  const shift = state.shifts.find((s) => s.id === shiftId);
  const weather = await P.getWeather();
  const w = P.weatherForShift(weather, shift, simulate);
  if (!w.available) throw new Error("No forecast yet for that date. The weather service covers about the next 7 days.");
  const people = state.assignments.filter((a) => a.shiftId === shiftId && (a.status === "assigned" || a.status === "pledged")).map((a) => E.volunteer(state, a.volunteerId));
  const message = addMessage(state, await draft("weather", { shift, weather: w, language: "Spanish" }), people, { shiftId });
  saveState(state);
  return { weather: w, message };
}

export function approveMessage(id) {
  const state = loadState();
  const m = state.messages.find((x) => x.id === id);
  if (!m) throw new Error("Unknown message");
  m.status = "approved";
  saveState(state);
  return m;
}

export const publicData = () => P.allPublicData();
export { PANTRY };
