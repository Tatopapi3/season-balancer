// Shift board and matching engine. Plain functions over a state object, so the web app and the
// MCP server share the exact same logic. Code decides who is asked; Claude only drafts and reads.
import { SLOTS, ROLE_TARGETS, LANG_NEEDED, RANGE, MONTHS, VOLUNTEERS } from "./data.js";

const pad = (n) => String(n).padStart(2, "0");
const toISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const parseDate = (s) => {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y, m - 1, d, 12);
};
const DOW_KEY = { 1: "Mon", 2: "Tue", 4: "Thu" };
export const monthOf = (date) => date.slice(0, 7);
export const weekOf = (date) => {
  const d = parseDate(date);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return toISO(d);
};
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
export const WEEKLY_CAP = 2;

// Order the roles get filled in, so a half-staffed shift is short in a mix of roles.
const ROLE_FILL_ORDER = ["registration", "bagger", "greeter", "bagger", "stocker", "bagger", "registration", "greeter", "bagger", "bagger"];
export const NEEDED = ROLE_FILL_ORDER.length;

export function generateShifts() {
  const out = [];
  for (let d = parseDate(RANGE.start); toISO(d) <= RANGE.end; d.setDate(d.getDate() + 1)) {
    const key = DOW_KEY[d.getDay()];
    if (!key) continue;
    const date = toISO(d);
    out.push({
      id: `${date}-${key}`,
      date,
      day: key,
      dayLabel: SLOTS[key].label,
      start: SLOTS[key].start,
      end: SLOTS[key].end,
      human: SLOTS[key].human,
      needed: NEEDED,
      languagesNeeded: LANG_NEEDED[key] || [],
    });
  }
  return out;
}

export function seedState() {
  const shifts = generateShifts();
  const assignments = [];
  const weekCount = {};
  let n = 1;
  const add = (shiftId, volunteerId, role, status) => assignments.push({ id: `a${n++}`, shiftId, volunteerId, role, status });

  shifts.forEach((s, i) => {
    const month = monthOf(s.date);
    const dec = month === "2026-12";
    const h = hash(s.id);
    const ratio = dec ? 1 : month === "2027-01" ? 0.3 + (h % 3) * 0.1 : 0.45 + (h % 3) * 0.1;
    const target = Math.round(NEEDED * ratio);
    let pool = VOLUNTEERS.filter((v) => v.days.includes(s.day));
    const rot = i % pool.length;
    pool = [...pool.slice(rot), ...pool.slice(0, rot)];
    const speaks = (v) => s.languagesNeeded.some((l) => v.languages.includes(l));
    // December has plenty of language speakers. In winter most speakers are away, so gaps show up.
    if (dec) pool.sort((a, b) => Number(speaks(b)) - Number(speaks(a)));
    else if (h % 3 === 0) pool = pool.filter((v) => !speaks(v));
    const used = new Set();
    const key = (v) => `${v.id}|${weekOf(s.date)}`;
    ROLE_FILL_ORDER.slice(0, target).forEach((role) => {
      const ok = (v) => !used.has(v.id) && (weekCount[key(v)] || 0) < WEEKLY_CAP;
      const pick = pool.find((v) => ok(v) && v.roles.includes(role)) || pool.find(ok);
      if (!pick) return;
      used.add(pick.id);
      weekCount[key(pick)] = (weekCount[key(pick)] || 0) + 1;
      add(s.id, pick.id, role, "assigned");
    });
    if (dec) {
      pool.filter((v) => !used.has(v.id)).slice(0, 2 + (h % 3)).forEach((v) => add(s.id, v.id, null, "waitlisted"));
    }
  });
  return { shifts, assignments, messages: [], seq: n };
}

export const volunteer = (state, id) => VOLUNTEERS.find((v) => v.id === id);
const active = (a) => a.status === "assigned" || a.status === "pledged";

export function shiftView(state, shift, holidays = {}) {
  const act = state.assignments.filter((a) => a.shiftId === shift.id && active(a));
  const waiting = state.assignments.filter((a) => a.shiftId === shift.id && a.status === "waitlisted").length;
  const byRole = {};
  act.forEach((a) => (byRole[a.role] = (byRole[a.role] || 0) + 1));
  const missing = Object.entries(ROLE_TARGETS)
    .map(([r, n]) => [r, n - (byRole[r] || 0)])
    .filter(([, k]) => k > 0)
    .map(([r, k]) => `${k} ${r}${k > 1 ? "s" : ""}`);
  const filled = act.length;
  const speakers = act.filter((a) => shift.languagesNeeded.some((l) => volunteer(state, a.volunteerId).languages.includes(l))).length;
  const flags = [];
  if (filled >= shift.needed) flags.push({ kind: "full", text: waiting ? `Full, ${waiting} waiting` : "Full" });
  else flags.push({ kind: "short", text: `Short ${shift.needed - filled}`, detail: `Needs ${missing.join(", ")}` });
  if (shift.languagesNeeded.length && speakers === 0) flags.push({ kind: "language", text: `No ${shift.languagesNeeded.join("/")} speaker` });
  if (holidays[shift.date]) flags.push({ kind: "holiday", text: `${holidays[shift.date]}: confirm open` });
  return {
    ...shift,
    month: monthOf(shift.date),
    filled,
    waiting,
    flags,
    people: act.map((a) => ({ id: a.volunteerId, name: volunteer(state, a.volunteerId).name, role: a.role, status: a.status })),
  };
}

export function seasonSummary(state) {
  return MONTHS.map((m) => {
    const shifts = state.shifts.filter((s) => monthOf(s.date) === m);
    const needed = shifts.reduce((t, s) => t + s.needed, 0);
    const filled = state.assignments.filter((a) => active(a) && shifts.some((s) => s.id === a.shiftId)).length;
    const waiting = state.assignments.filter((a) => a.status === "waitlisted" && shifts.some((s) => s.id === a.shiftId)).length;
    return { month: m, shifts: shifts.length, needed, filled, waiting, gap: Math.max(0, needed - filled), ratio: needed ? filled / needed : 0 };
  });
}

const weekLoad = (state, vid, date) => {
  const wk = weekOf(date);
  return state.assignments.filter((a) => a.volunteerId === vid && active(a) && weekOf(state.shifts.find((s) => s.id === a.shiftId).date) === wk).length;
};
const isAssigned = (state, vid, shiftId) => state.assignments.some((a) => a.volunteerId === vid && a.shiftId === shiftId && active(a));

// Offer winter shifts: the 3 most understaffed Jan to Mar shifts on days the volunteer can do.
export function winterOffers(state, volunteerId, fromShiftId, holidays = {}, limit = 3) {
  const vol = volunteer(state, volunteerId);
  const from = state.shifts.find((s) => s.id === fromShiftId);
  const monthRatio = Object.fromEntries(seasonSummary(state).map((m) => [m.month, m.ratio]));
  const views = state.shifts
    .filter((s) => s.date >= "2027-01-01" && vol.days.includes(s.day) && !holidays[s.date] && !isAssigned(state, vol.id, s.id) && weekLoad(state, vol.id, s.date) < WEEKLY_CAP)
    .map((s) => shiftView(state, s, holidays));
  return views
    .map((s) => {
      const langGap = s.flags.some((f) => f.kind === "language") && s.languagesNeeded.some((l) => vol.languages.includes(l));
      const score = (1 - (monthRatio[s.month] ?? 1)) * 100 + (1 - s.filled / s.needed) * 10 + (from && s.day === from.day ? 3 : 0) + (langGap ? 25 : 0);
      const why = [`${s.month === "2027-01" ? "January" : s.month === "2027-02" ? "February" : "March"} is ${Math.round((1 - (monthRatio[s.month] ?? 1)) * 100)}% below target`];
      if (langGap) why.unshift(`needs a ${s.languagesNeeded.join("/")} speaker, which you are`);
      if (from && s.day === from.day) why.push(`same weekday as ${from.dayLabel}`);
      return { shift: s, score, why };
    })
    .sort((a, b) => b.score - a.score || a.shift.date.localeCompare(b.shift.date))
    .slice(0, limit);
}

export function pledge(state, volunteerId, shiftId, fromShiftId) {
  const vol = volunteer(state, volunteerId);
  const shift = state.shifts.find((s) => s.id === shiftId);
  if (!shift) throw new Error("Unknown shift");
  if (isAssigned(state, volunteerId, shiftId)) throw new Error("Already on that shift");
  const have = {};
  state.assignments.filter((a) => a.shiftId === shiftId && active(a)).forEach((a) => (have[a.role] = (have[a.role] || 0) + 1));
  const open = Object.entries(ROLE_TARGETS).filter(([r, n]) => (have[r] || 0) < n).map(([r]) => r);
  if (!open.length) throw new Error("That shift is full");
  const role = open.find((r) => vol.roles.includes(r)) || open[0];
  state.assignments.push({ id: `a${state.seq++}`, shiftId, volunteerId, role, status: "pledged" });
  if (fromShiftId) {
    const w = state.assignments.find((a) => a.volunteerId === volunteerId && a.shiftId === fromShiftId && a.status === "waitlisted");
    if (w) w.status = "redirected";
  }
  return state.assignments[state.assignments.length - 1];
}

// Rank people to ask. Speaks the language, free that weekday, under the weekly cap, fewest recent shifts.
export function rankCandidates(state, shiftId, { languages = [], exclude = [], limit = 3 } = {}) {
  const shift = state.shifts.find((s) => s.id === shiftId);
  return VOLUNTEERS.filter((v) => v.days.includes(shift.day) && !exclude.includes(v.id) && !isAssigned(state, v.id, shiftId) && weekLoad(state, v.id, shift.date) < WEEKLY_CAP)
    .map((v) => {
      const speaks = languages.filter((l) => v.languages.includes(l));
      const waiting = state.assignments.some((a) => a.volunteerId === v.id && a.shiftId === shiftId && a.status === "waitlisted");
      return { volunteer: v, speaks, waiting, score: (waiting ? 1000 : 0) + speaks.length * 100 - v.past, why: [...(waiting ? ["on the waitlist for this shift"] : []), speaks.length ? `speaks ${speaks.join(", ")}` : "available", `${v.past} past shifts`] };
    })
    .filter((c) => !languages.length || c.speaks.length)
    .sort((a, b) => b.score - a.score || a.volunteer.id.localeCompare(b.volunteer.id))
    .slice(0, limit);
}

export const languageCandidates = (state, shiftId) => {
  const shift = state.shifts.find((s) => s.id === shiftId);
  return rankCandidates(state, shiftId, { languages: shift.languagesNeeded });
};

export function cancel(state, volunteerId, shiftId) {
  const a = state.assignments.find((x) => x.volunteerId === volunteerId && x.shiftId === shiftId && active(x));
  if (!a) throw new Error("That volunteer is not on that shift");
  a.status = "cancelled";
  return a;
}

export function backfillCandidates(state, shiftId, cancelledVolunteerId) {
  const shift = state.shifts.find((s) => s.id === shiftId);
  const speakersLeft = state.assignments.some((a) => a.shiftId === shiftId && active(a) && shift.languagesNeeded.some((l) => volunteer(state, a.volunteerId).languages.includes(l)));
  const needLang = shift.languagesNeeded.length && !speakersLeft;
  let list = rankCandidates(state, shiftId, { languages: needLang ? shift.languagesNeeded : [], exclude: [cancelledVolunteerId] });
  if (list.length < 3) list = rankCandidates(state, shiftId, { exclude: [cancelledVolunteerId] });
  return list;
}

// Next open shift to offer someone who cancelled, preferring the leanest winter shifts.
export function nextOpenShift(state, volunteerId, holidays = {}) {
  const vol = volunteer(state, volunteerId);
  const offers = winterOffers(state, volunteerId, null, holidays, 1);
  return offers[0] ? offers[0].shift : null;
}

// Read a cancellation in several languages. Claude does this when a key is set; this is the fallback.
const CANCEL = /(no puedo|no podr|no voy|lo siento|cancel|can'?t|cannot|unable|won'?t be able|je ne peux|não posso|nao posso|不能|না)/i;
const DAYS = { jueves: "Thu", thursday: "Thu", jeudi: "Thu", quinta: "Thu", lunes: "Mon", monday: "Mon", lundi: "Mon", segunda: "Mon", martes: "Tue", tuesday: "Tue", mardi: "Tue", "terça": "Tue" };
export function parseReplyFallback(text) {
  const t = text || "";
  const days = [...new Set(Object.entries(DAYS).filter(([w]) => new RegExp(`\\b${w}\\b`, "i").test(t)).map(([, d]) => d))];
  let language = "English";
  if (/(no puedo|lo siento|jueves|lunes|martes|gracias|hola)/i.test(t)) language = "Spanish";
  else if (/(je ne|jeudi|lundi|mardi|désolé|merci)/i.test(t)) language = "French";
  else if (/(não|nao|quinta|segunda|obrigad)/i.test(t)) language = "Portuguese";
  else if (/[一-鿿]/.test(t)) language = "Chinese";
  else if (/[ঀ-৿]/.test(t)) language = "Bengali";
  const intent = CANCEL.test(t) ? "cancel" : /(available|disponible|puedo ir|can come)/i.test(t) ? "available" : "unclear";
  return { intent, days, dates: [], language, summary_en: intent === "cancel" ? `Cannot make ${days.join("/") || "a shift"}` : "Unclear message" };
}

export function matchShiftForReply(state, volunteerId, parsed, today = "2026-12-16") {
  const mine = state.assignments
    .filter((a) => a.volunteerId === volunteerId && active(a))
    .map((a) => state.shifts.find((s) => s.id === a.shiftId))
    .filter((s) => s && s.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (parsed.dates?.length) return mine.find((s) => parsed.dates.includes(s.date)) || null;
  if (parsed.days?.length) return mine.find((s) => parsed.days.includes(s.day)) || null;
  return mine[0] || null;
}

// Weather rule. Thresholds are a planning choice, not an official standard.
export function weatherRisk({ maxPrecip, minTemp, maxTemp }) {
  const risks = [];
  if (maxPrecip >= 50) risks.push(`${maxPrecip}% chance of precipitation`);
  if (minTemp <= 32) risks.push(`${minTemp}°F or colder`);
  if (maxTemp >= 90) risks.push(`${maxTemp}°F or hotter`);
  return risks;
}
