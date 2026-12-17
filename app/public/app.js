// Season Balancer front-end. Vanilla JS, talks to /api/*.
const $ = (s) => document.querySelector(s);
const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MONTH = { "2026-12": "December", "2027-01": "January", "2027-02": "February", "2027-03": "March" };
const dateLabel = (iso) => new Date(iso + "T12:00:00").toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
let board = null, volunteers = [], filter = "all", open = null, newest = new Set();

// Demo state lives in this browser (localStorage) and travels with each request, so every visitor
// has their own copy and the server can run anywhere without shared memory.
const STATE_KEY = "sb-state-v1";
let st = null;
try { st = JSON.parse(localStorage.getItem(STATE_KEY) || "null"); } catch { st = null; }
async function api(path, body) {
  if (path.startsWith("board")) path = "board"; // POST, so it can carry the state
  const post = body !== undefined || path === "board";
  const res = await fetch("/api/" + path, post ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...(body || {}), state: st }) } : {});
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || "Something went wrong");
  if (data && data._state) {
    st = data._state;
    try { localStorage.setItem(STATE_KEY, JSON.stringify(st)); } catch { /* storage full or blocked: keep in memory */ }
    delete data._state;
  }
  return data;
}
const waitingPeople = () => new Set(board.waitlist.map((w) => w.volunteerId)).size;
function toast(t) {
  const el = $("#toast");
  el.textContent = t;
  el.classList.add("show");
  clearTimeout(toast.t);
  toast.t = setTimeout(() => el.classList.remove("show"), 3200);
}
const guard = (fn) => async (...a) => { try { await fn(...a); } catch (e) { toast(e.message); } };

async function refresh() {
  board = await api("board", { simulate: $("#simulate").checked });
  renderAll();
}
function renderAll() { renderSeesaw(); renderStats(); renderSeason(); renderTabs(); renderBoard(); renderWaitlist(); renderWeather(); renderDrafts(); }

// ---------- hero seesaw: tilt shows December vs winter fill ----------
function renderSeesaw() {
  const [dec, ...winter] = board.season;
  const need = winter.reduce((a, m) => a + m.needed, 0), fill = winter.reduce((a, m) => a + m.filled, 0);
  const wr = need ? fill / need : 0;
  const angle = Math.max(-16, Math.min(16, (Math.min(dec.ratio, 1.2) - wr) * 26));
  $("#plank-group").style.transform = `rotate(${-angle}deg)`;
  const pile = (cx, n, color) => Array.from({ length: n }, (_, i) => `<circle cx="${cx + (i % 5) * 26 - 52}" cy="${150 - Math.floor(i / 5) * 24}" r="12" fill="${color}" stroke="#14171a" stroke-width="2.5"/>`).join("");
  $("#left-pile").innerHTML = pile(120, Math.max(1, Math.round(Math.min(dec.ratio, 1) * 20)), "#E5F25C");
  $("#right-pile").innerHTML = pile(400, Math.max(1, Math.round(Math.min(wr, 1) * 20)), "#F4F1EA");
  $("#left-label").textContent = `December ${Math.round(dec.ratio * 100)}%`;
  $("#right-label").textContent = `Jan–Mar ${Math.round(wr * 100)}%`;
}

function renderStats() {
  const dec = board.season[0], winter = board.season.slice(1);
  const gap = winter.reduce((a, m) => a + m.gap, 0);
  const langGaps = board.shifts.filter((s) => s.flags.some((f) => f.kind === "language")).length;
  $("#stats").innerHTML = `
    <div class="stat lime"><b>${waitingPeople()}</b><span>December volunteers on a waiting list</span></div>
    <div class="stat"><b>${gap}</b><span>open winter spots, January to March</span></div>
    <div class="stat"><b>${langGaps}</b><span>shifts with no speaker of a needed language</span></div>
    <div class="stat"><b>${board.messages.filter((m) => m.status === "needs approval").length}</b><span>drafts waiting for staff approval</span></div>`;
}

function renderSeason() {
  $("#season-card").innerHTML = board.season.map((m) => {
    const pct = Math.round(m.ratio * 100);
    const cls = pct >= 85 ? "" : pct >= 55 ? "low" : "vlow";
    return `<div class="bar-row"><b>${MONTH[m.month]}</b><div class="bar"><i class="${cls}" style="width:${Math.min(100, pct)}%"></i></div>
      <span class="meta">${m.filled} of ${m.needed} spots${m.waiting ? ` · <b>${m.month === "2026-12" ? waitingPeople() : m.waiting} people waiting</b>` : m.gap ? ` · ${m.gap} open` : ""}</span></div>`;
  }).join("");
}

// ---------- shift board ----------
const TABS = [["all", "All"], ["short", "Short"], ["full", "Full"], ["language", "Language gaps"], ["weather", "Weather"], ["holiday", "Holidays"]];
function renderTabs() {
  $("#tabs").innerHTML = TABS.map(([k, l]) => `<button class="tab ${filter === k ? "on" : ""}" data-k="${k}">${l}</button>`).join("");
  $("#tabs").querySelectorAll(".tab").forEach((b) => (b.onclick = () => { filter = b.dataset.k; renderTabs(); renderBoard(); }));
}
const hasKind = (s, k) => (k === "weather" ? s.weather?.risks?.length > 0 : s.flags.some((f) => f.kind === k));
function renderBoard() {
  let rows = board.shifts.filter((s) => filter === "all" || hasKind(s, filter));
  const shown = rows.slice(0, 40);
  $("#board").innerHTML = shown.length ? shown.map((s) => {
    const chips = s.flags.map((f) => `<span class="chip ${f.kind}" title="${esc(f.detail || "")}">${esc(f.text)}</span>`).join("") +
      (s.weather?.risks?.length ? `<span class="chip weather">${esc(s.weather.risks[0])}</span>` : "");
    const lang = s.flags.some((f) => f.kind === "language");
    return `<div class="row ${open === s.id ? "open" : ""}" data-id="${s.id}">
      <div class="date">${dateLabel(s.date)}</div><div class="time">${esc(s.human)}</div>
      <div><b>${s.filled}</b>/${s.needed} filled</div><div class="chips">${chips}</div>
      <div>${lang ? `<button class="pill sm ghost" data-lang="${s.id}">Ask speakers</button> ` : ""}<button class="pill sm ghost" data-open="${s.id}">${open === s.id ? "Hide" : "Who"}</button></div>
      ${open === s.id ? `<div class="people">${s.people.map((p) => `<span class="chip">${esc(p.name)} · ${esc(p.role)}${p.status !== "assigned" ? " · " + esc(p.status) : ""}</span>`).join("") || "<span class='muted'>Nobody yet</span>"}</div>` : ""}
    </div>`;
  }).join("") + (rows.length > shown.length ? `<p class="muted small" style="padding:10px 16px">Showing the first ${shown.length} of ${rows.length}.</p>` : "") : `<p class="muted" style="padding:16px">No shifts match.</p>`;
  document.querySelectorAll("[data-open]").forEach((b) => (b.onclick = () => { open = open === b.dataset.open ? null : b.dataset.open; renderBoard(); }));
  document.querySelectorAll("[data-lang]").forEach((b) => (b.onclick = guard(async () => {
    const r = await api("language-request", { shiftId: b.dataset.lang });
    await afterDraft([r.message], `Drafted a request to ${r.candidates.length} speaker(s). Approve it in Drafts.`);
  })));
}

// ---------- waitlist -> winter offers ----------
function renderWaitlist() {
  const groups = new Map();
  board.waitlist.forEach((w) => {
    const g = groups.get(w.volunteerId) || { ...w, wanted: [] };
    g.wanted.push(w);
    groups.set(w.volunteerId, g);
  });
  $("#waitlist-card").innerHTML = groups.size ? [...groups.values()].slice(0, 12).map((g) => `
    <div class="wl"><div><b>${esc(g.name)}</b><br><span class="muted small">Wanted ${g.wanted.slice(0, 3).map((w) => dateLabel(w.date)).join(", ")}${g.wanted.length > 3 ? ` +${g.wanted.length - 3} more` : ""} · ${esc(g.languages.join(", "))}</span></div>
    <button class="pill sm dark" data-offer="${g.volunteerId}|${g.wanted[0].shiftId}">Offer winter shifts</button></div>`).join("")
    : `<p class="muted">Nobody is waiting. Reset the demo to start again.</p>`;
  document.querySelectorAll("[data-offer]").forEach((b) => (b.onclick = guard(async () => {
    const [volunteerId, shiftId] = b.dataset.offer.split("|");
    const r = await api("offers", { volunteerId, shiftId });
    const w = board.waitlist.find((x) => x.volunteerId === volunteerId);
    $("#offer-card").innerHTML = `<h3>Best winter shifts for ${esc(w.name.split(" ")[0])}</h3>` + r.offers.map((o) => `
      <div class="offer"><div><b>${dateLabel(o.shift.date)}</b> · ${esc(o.shift.human)}<small>${esc(o.why.join(" · "))}</small></div>
      <button class="pill sm lime" data-pledge="${volunteerId}|${o.shift.id}|${shiftId}">Pledge</button></div>`).join("") +
      `<p class="muted small">Pledge records a yes after the volunteer replies. The draft message is in Drafts.</p>`;
    $("#offer-card").querySelectorAll("[data-pledge]").forEach((p) => (p.onclick = guard(async () => {
      const [v, s, f] = p.dataset.pledge.split("|");
      await api("pledge", { volunteerId: v, shiftId: s, fromShiftId: f });
      toast("Pledged. The season seesaw just moved.");
      $("#offer-card").innerHTML = `<p class="muted">Pledged. Pick another volunteer.</p>`;
      await refresh();
    })));
    await afterDraft([r.message], "Drafted the offer. Approve it in Drafts.");
  })));
}

// ---------- Rain Check ----------
const EXAMPLES = [["Spanish", "Lo siento, no puedo el jueves"], ["English", "Sorry, I'm sick and can't come Thursday"], ["Bengali (romanized)", "Ami Mongolbar ashte parbo na"]];
async function initRainCheck() {
  volunteers = await api("volunteers");
  $("#rc-vol").innerHTML = volunteers.map((v) => `<option value="${v.id}" ${v.id === "v01" ? "selected" : ""}>${esc(v.name)} (${esc(v.languages.join(", "))})</option>`).join("");
  $("#rc-examples").innerHTML = EXAMPLES.map(([l, t]) => `<button class="chip" data-t="${esc(t)}">${l}</button>`).join("");
  document.querySelectorAll("#rc-examples .chip").forEach((c) => (c.onclick = () => ($("#rc-text").value = c.dataset.t)));
  $("#rc-read").onclick = guard(async () => {
    const volunteerId = $("#rc-vol").value;
    const r = await api("read-reply", { volunteerId, text: $("#rc-text").value });
    const p = r.parsed;
    $("#rc-result").innerHTML = `<h3>What the app understood</h3>
      <p><span class="chip ${p.intent === "cancel" ? "short" : "good"}">${esc(p.intent)}</span> ${p.language ? `<span class="chip language">${esc(p.language)}</span>` : ""}</p>
      <p>${esc(p.summary_en)}</p>
      ${r.shift ? `<div class="note">Matches <b>${esc(r.shift.dayLabel)} ${dateLabel(r.shift.date)}, ${esc(r.shift.human)}</b> (${esc(r.volunteer.name)}).</div>
      <button class="pill lime" id="rc-confirm">Confirm cancellation and draft the backfill</button>` : `<div class="note">No matching shift found. Staff would check by hand.</div>`}
      <p class="muted small">Read by ${esc(p.source === "claude" ? "Claude" : "built-in rules (set ANTHROPIC_API_KEY to use Claude)")}.</p>`;
    const c = $("#rc-confirm");
    if (c) c.onclick = guard(async () => {
      const r2 = await api("cancel", { volunteerId, shiftId: r.shift.id });
      $("#rc-result").innerHTML = `<h3>Spot freed</h3><p>${esc(r2.shift.dayLabel)} ${dateLabel(r2.shift.date)} now shows <b>${r2.shift.filled}/${r2.shift.needed}</b>.</p>
        <p><b>Best people to ask</b></p>` + r2.candidates.map((x) => `<div class="offer"><div><b>${esc(x.name)}</b><small>${esc(x.why.join(" · "))}</small></div></div>`).join("") +
        `<p class="muted small">Two drafts are waiting in Drafts: the backfill ask and a new shift offer for ${esc(r2.shift.people.length ? r.volunteer.name.split(" ")[0] : "the volunteer")}.</p>`;
      await afterDraft(r2.messages, "Cancellation handled. Two drafts need approval.");
    });
  });
}

// ---------- Weather ----------
function renderWeather() {
  const rows = board.shifts.filter((s) => s.weather?.available).slice(0, 8);
  $("#weather-card").innerHTML = rows.length ? rows.map((s) => {
    const w = s.weather, risky = w.risks.length > 0;
    return `<div class="wrow"><b>${dateLabel(s.date)}</b><span class="muted">${esc(s.human)}</span>
      <span>${esc(w.short)} · ${w.minTemp === w.maxTemp ? w.minTemp : w.minTemp + "–" + w.maxTemp}°F · ${w.maxPrecip}% precip ${risky ? w.risks.map((r) => `<span class="chip weather">${esc(r)}</span>`).join(" ") : `<span class="chip good">Fine</span>`}</span>
      ${risky ? `<button class="pill sm dark" data-weather="${s.id}">Draft heads-up</button>` : "<span></span>"}</div>`;
  }).join("") : `<p class="muted">No forecast available (offline?). The National Weather Service covers about the next 7 days.</p>`;
  document.querySelectorAll("[data-weather]").forEach((b) => (b.onclick = guard(async () => {
    const r = await api("weather-draft", { shiftId: b.dataset.weather, simulate: $("#simulate").checked });
    await afterDraft([r.message], "Drafted a “dress warm” heads-up. Staff decide about the distribution.");
  })));
}

// ---------- Drafts drawer ----------
function gmailUrl(m) {
  const body = m.body_en + (m.body_translated ? "\n\n---\n\n" + m.body_translated : "");
  return "https://mail.google.com/mail/?view=cm&fs=1&to=" + encodeURIComponent(m.to.map((p) => p.email).join(",")) + "&su=" + encodeURIComponent(m.subject) + "&body=" + encodeURIComponent(body);
}
function renderDrafts() {
  const n = board.messages.filter((m) => m.status === "needs approval").length;
  $("#draft-count").textContent = n;
  $("#drafts").innerHTML = board.messages.length ? board.messages.map((m) => {
    const approved = m.status === "approved";
    return `<div class="msg ${newest.has(m.id) ? "new" : ""}">
      <span class="chip ${approved ? "good" : "short"}">${approved ? "Approved" : "Needs approval"}</span> <span class="chip">${esc(m.type)}</span> <span class="chip">${m.source === "claude" ? "Written by Claude" : "Template"}</span>
      <h4>${esc(m.subject)}</h4><p class="muted small">To: ${esc(m.to.map((p) => p.name).join(", "))} (sample volunteers)</p>
      <pre class="body">${esc(m.body_en)}</pre>
      ${m.body_translated ? `<p class="muted small">Spanish version</p><pre class="body">${esc(m.body_translated)}</pre>` : ""}
      <div class="actions">
        ${approved ? "" : `<button class="pill sm dark" data-approve="${m.id}">Approve</button>`}
        <button class="pill sm ghost" data-copy="${m.id}">Copy</button>
        <a class="pill sm lime" ${approved ? `href="${gmailUrl(m)}" target="_blank" rel="noopener"` : 'aria-disabled="true" style="opacity:.4;pointer-events:none"'}>Open in Gmail</a>
      </div></div>`;
  }).join("") : `<p class="muted">No drafts yet. Try “Offer winter shifts” or the Rain Check demo.</p>`;
  document.querySelectorAll("[data-approve]").forEach((b) => (b.onclick = guard(async () => { await api("approve", { id: b.dataset.approve }); newest.clear(); await refresh(); toast("Approved. You can open it in Gmail now."); })));
  document.querySelectorAll("[data-copy]").forEach((b) => (b.onclick = guard(async () => {
    const m = board.messages.find((x) => x.id === b.dataset.copy);
    await navigator.clipboard.writeText(`Subject: ${m.subject}\n\n${m.body_en}${m.body_translated ? "\n\n---\n\n" + m.body_translated : ""}`);
    toast("Copied.");
  })));
}
async function afterDraft(messages, text) {
  newest = new Set(messages.map((m) => m.id));
  await refresh();
  $("#drawer").classList.add("open");
  toast(text);
}

// ---------- public data + MCP ----------
async function renderData() {
  const d = await api("public");
  const card = (cls, title, body, src) => `<div class="data-card ${cls}"><h3>${title}</h3>${body}<div class="src">${src}</div></div>`;
  const cards = [];
  const w = d.weather?.data;
  cards.push(card("lime", "Weather", w ? `<div class="bigs">${w.periods[0].temp}°F</div><p>${esc(w.periods[0].short)} now in Long Island City. Used to warn volunteers about cold, rain or heat.</p>` : "<p>Unavailable right now.</p>", "National Weather Service · api.weather.gov"));
  const h = d.holidays?.data?.byDate || {};
  const hs = Object.entries(h).filter(([k]) => k >= "2026-12-17" && k <= "2027-03-31");
  cards.push(card("", "Holidays", `<div class="bigs">${hs.length}</div><p>${hs.map(([k, v]) => `${dateLabel(k)}: ${esc(v)}`).join("<br>") || "None in range"}</p><p class="muted small">Flags shifts that fall on a holiday.</p>`, "Nager.Date public holidays"));
  const o = d.org?.data;
  cards.push(card("", "The nonprofit", o ? `<div class="bigs">$${(o.filings[0].revenue / 1e6).toFixed(1)}M</div><p>${esc(o.name)} reported ${o.filings[0].year} revenue. EIN ${esc(o.ein)}.</p>` : "<p>Unavailable.</p>", "ProPublica Nonprofit Explorer (Form 990)"));
  const l = d.languages?.data;
  cards.push(card("", "Neighborhood languages", l ? `<p class="small">People with limited English in ${esc(l.district)}</p>` + l.languages.slice(0, 5).map((x) => `<div class="lang-row"><span>${esc(x.language)}</span><div class="bar"><i style="width:${Math.min(100, x.pct * 2)}%"></i></div><span>${x.pct}%</span></div>`).join("") : "<p>Unavailable.</p>", "NYC Open Data · ACS " + (l?.period || "")));
  $("#data-grid").innerHTML = cards.join("");
}
const TOOLS = [["get_season_summary", "Fill by month"], ["get_shift_board", "Shifts with status flags"], ["find_language_gaps", "Shifts missing a needed language"], ["suggest_winter_shifts", "Top 3 winter shifts for a volunteer"], ["rank_backfill_candidates", "Who to ask to cover a shift"], ["get_weather_for_shift", "NWS forecast and risk"], ["get_neighborhood_languages", "NYC Open Data languages"], ["get_org_profile", "ProPublica 990 figures"], ["list_volunteers", "Sample volunteers"], ["list_pending_drafts", "Drafts awaiting approval"]];
$("#tool-list").innerHTML = TOOLS.map(([n, d]) => `<li><code>${n}</code> ${d}</li>`).join("");

// ---------- wiring ----------
$("#open-drafts").onclick = () => $("#drawer").classList.add("open");
$("#close-drafts").onclick = () => $("#drawer").classList.remove("open");
$("#simulate").onchange = guard(refresh);
$("#reset").onclick = guard(async () => { st = null; await api("reset", {}); newest.clear(); $("#offer-card").innerHTML = '<p class="muted">Pick “Offer winter shifts” on a volunteer to see their best three matches.</p>'; $("#rc-result").innerHTML = '<p class="muted">The reading shows here. Nothing changes until staff confirm.</p>'; await refresh(); toast("Demo data reset."); });

guard(async () => { await refresh(); await initRainCheck(); await renderData(); })();
