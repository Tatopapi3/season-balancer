// Public data sources. Every call is cached on disk so the demo survives a network failure.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PANTRY } from "./data.js";
import { weatherRisk } from "./engine.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const CACHE = process.env.VERCEL ? "/tmp/season-balancer-cache" : path.join(ROOT, "data", "cache");
const HEADERS = { "User-Agent": "season-balancer-hackathon-demo", Accept: "application/json" };

async function json(url, headers = HEADERS) {
  const res = await fetch(url, { headers, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`${res.status} from ${new URL(url).host}`);
  return res.json();
}

async function cached(name, ttlMs, fetcher) {
  const file = path.join(CACHE, `${name}.json`);
  let saved = null;
  try {
    saved = JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {}
  if (saved && Date.now() - saved.savedAt < ttlMs) return { ...saved.data, _source: "cache", _savedAt: saved.savedAt };
  try {
    const data = await fetcher();
    fs.mkdirSync(CACHE, { recursive: true });
    fs.writeFileSync(file, JSON.stringify({ savedAt: Date.now(), data }));
    return { ...data, _source: "live", _savedAt: Date.now() };
  } catch (e) {
    if (saved) return { ...saved.data, _source: "stale cache", _savedAt: saved.savedAt, _error: String(e.message || e) };
    throw e;
  }
}

// National Weather Service: hourly forecast for the pantry's point. No key needed.
export const getWeather = () =>
  cached("weather", 3600e3, async () => {
    const h = { ...HEADERS, Accept: "application/geo+json" };
    const pt = await json(`https://api.weather.gov/points/${PANTRY.lat},${PANTRY.lon}`, h);
    const hr = await json(pt.properties.forecastHourly, h);
    return {
      office: pt.properties.gridId,
      updated: hr.properties.updateTime,
      periods: hr.properties.periods.map((p) => ({
        start: p.startTime,
        end: p.endTime,
        temp: p.temperature,
        precip: p.probabilityOfPrecipitation?.value ?? 0,
        short: p.shortForecast,
      })),
    };
  });

// Forecast for one distribution window, or null if it is past the forecast horizon (about 7 days).
export function weatherForShift(weather, shift, simulate = false) {
  const start = new Date(`${shift.date}T${shift.start}:00`);
  const end = new Date(`${shift.date}T${shift.end}:00`);
  const inside = (weather?.periods || []).filter((p) => new Date(p.end) > start && new Date(p.start) < end);
  if (simulate && inside.length) {
    const r = { available: true, simulated: true, maxPrecip: 70, minTemp: 28, maxTemp: 31, short: "Rain and cold (simulated)" };
    return { ...r, risks: weatherRisk(r) };
  }
  if (!inside.length) return { available: false };
  const r = {
    available: true,
    maxPrecip: Math.max(...inside.map((p) => p.precip)),
    minTemp: Math.min(...inside.map((p) => p.temp)),
    maxTemp: Math.max(...inside.map((p) => p.temp)),
    short: inside[0].short,
  };
  return { ...r, risks: weatherRisk(r) };
}

// US public holidays (Nager.Date). Used to flag distributions that fall on a holiday.
export const getHolidays = () =>
  cached("holidays", 7 * 864e5, async () => {
    const out = {};
    for (const y of [2026, 2027]) {
      for (const h of await json(`https://date.nager.at/api/v3/PublicHolidays/${y}/US`)) out[h.date] = h.localName;
    }
    return { byDate: out };
  });

// ProPublica Nonprofit Explorer: Hour Children's public Form 990 figures.
export const getOrg = () =>
  cached("org", 7 * 864e5, async () => {
    const d = await json(`https://projects.propublica.org/nonprofits/api/v2/organizations/${PANTRY.ein}.json`);
    return {
      name: d.organization.name,
      city: `${d.organization.city}, ${d.organization.state}`,
      ein: PANTRY.ein,
      filings: (d.filings_with_data || []).slice(0, 3).map((f) => ({ year: f.tax_prd_yr, revenue: f.totrevenue, expenses: f.totfuncexpns })),
    };
  });

// NYC Open Data: limited-English-proficient speakers by language for the pantry's community district.
export const getLanguages = () =>
  cached("languages", 30 * 864e5, async () => {
    const base = "https://data.cityofnewyork.us/resource";
    const where = encodeURIComponent(`borough_cd_code='${PANTRY.cdCode}'`);
    const rows = await json(`${base}/ajin-gkbp.json?$where=${where}&$order=${encodeURIComponent("lep_population_estimate DESC")}&$limit=8`);
    const total = (await json(`${base}/9ji4-nien.json?$where=${where}`))[0] || {};
    return {
      district: rows[0]?.community_district_name || "Astoria, Long Island City",
      period: rows[0]?.acs_5_year_data_time_period || "2015-2019",
      totalLep: Number(total.total_lep_population_estimate) || null,
      languages: rows.map((r) => ({ language: r.language.replace(/ \(.*\)/, ""), estimate: Number(r.lep_population_estimate), pct: Number(r.of_lep_population) })),
    };
  });

export async function allPublicData() {
  const settle = async (p) => {
    try {
      return { ok: true, data: await p };
    } catch (e) {
      return { ok: false, error: String(e.message || e) };
    }
  };
  const [weather, holidays, org, languages] = await Promise.all([settle(getWeather()), settle(getHolidays()), settle(getOrg()), settle(getLanguages())]);
  return { weather, holidays, org, languages };
}
