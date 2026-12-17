// Quick checks. Run with: npm test
import assert from "node:assert/strict";
import * as E from "./src/engine.js";

const s = E.seedState();
const sum = E.seasonSummary(s);
assert.equal(sum[0].filled, sum[0].needed, "December is fully staffed");
assert.ok(sum[1].ratio < 0.6, "January is short");
assert.ok(s.shifts.every((x) => ["Mon", "Tue", "Thu"].includes(x.day)), "only Mon, Tue, Thu shifts");

// Nobody works more than 2 shifts in a week.
const load = {};
s.assignments.filter((a) => a.status === "assigned").forEach((a) => {
  const k = a.volunteerId + "|" + E.weekOf(s.shifts.find((x) => x.id === a.shiftId).date);
  load[k] = (load[k] || 0) + 1;
});
assert.ok(Object.values(load).every((n) => n <= E.WEEKLY_CAP), "weekly cap holds");

// Redirect: a waitlisted December volunteer gets 3 winter offers, and pledging closes the January gap.
const w = s.assignments.find((a) => a.status === "waitlisted");
const offers = E.winterOffers(s, w.volunteerId, w.shiftId);
assert.equal(offers.length, 3);
assert.ok(offers.every((o) => o.shift.date >= "2027-01-01"));
const before = E.seasonSummary(s)[1].filled + E.seasonSummary(s)[2].filled + E.seasonSummary(s)[3].filled;
E.pledge(s, w.volunteerId, offers[0].shift.id, w.shiftId);
const after = E.seasonSummary(s)[1].filled + E.seasonSummary(s)[2].filled + E.seasonSummary(s)[3].filled;
assert.equal(after, before + 1);

// Cancellation in Spanish.
const p = E.parseReplyFallback("Lo siento, no puedo el jueves");
assert.deepEqual([p.intent, p.language, p.days], ["cancel", "Spanish", ["Thu"]]);
console.log("All checks passed");
