// Message drafts. Template text is the fallback; when ANTHROPIC_API_KEY is set, Claude writes the
// message and the reply parsing instead (see llm.js). Nothing here ever sends anything.
import { parseDate } from "./engine.js";
import { draftWithClaude, parseWithClaude, llmMode } from "./llm.js";

const when = (s, es = false) => {
  const d = parseDate(s.date).toLocaleDateString(es ? "es-US" : "en-US", { weekday: "long", month: "long", day: "numeric" });
  return `${d}, ${s.human}`;
};
const first = (v) => v.name.split(" ")[0];
const list = (items) => items.map((x) => `• ${x}`).join("\n");

const T = {
  redirect: (c) => ({
    subject: `Thank you, and a January shift for you?`,
    en: `Hi ${first(c.volunteer)},\n\nThank you for offering to help on ${when(c.shift)}. That shift is full, but the pantry needs people in the winter. Could you join us on one of these dates?\n\n${list(c.offers.map((o) => when(o)))}\n\nReply with the date that works and we'll save you a spot. Thank you for helping Hour Children.`,
    es: `Hola ${first(c.volunteer)},\n\nGracias por ofrecerte a ayudar el ${when(c.shift, true)}. Ese turno ya está completo, pero la despensa necesita voluntarios en invierno. ¿Podrías unirte en una de estas fechas?\n\n${list(c.offers.map((o) => when(o, true)))}\n\nResponde con la fecha que te convenga y te guardamos un lugar. Gracias por ayudar a Hour Children.`,
  }),
  "language-request": (c) => ({
    subject: `Could you help with ${c.language} on ${when(c.shift)}?`,
    en: `Hi ${c.names},\n\nWe're looking for a ${c.language}-speaking volunteer for the pantry on ${when(c.shift)}. Could you help that day? Reply yes or no and we'll confirm.\n\nThank you!`,
    es: c.language === "Spanish" ? `Hola ${c.names},\n\nBuscamos a un voluntario que hable español para la despensa el ${when(c.shift, true)}. ¿Podrías ayudarnos ese día? Responde sí o no y lo confirmamos.\n\n¡Gracias!` : null,
  }),
  backfill: (c) => ({
    subject: `Can you cover ${when(c.shift)}?`,
    en: `Hi ${c.names},\n\nA volunteer can't make the pantry on ${when(c.shift)}. Could you cover that shift? Reply yes or no and we'll confirm.\n\nThank you for stepping in.`,
    es: `Hola ${c.names},\n\nUn voluntario no puede venir a la despensa el ${when(c.shift, true)}. ¿Podrías cubrir ese turno? Responde sí o no y lo confirmamos.\n\nGracias por ayudarnos.`,
  }),
  "rain-check": (c) => ({
    subject: `No problem, and a new date for you`,
    en: `Hi ${first(c.volunteer)},\n\nThanks for letting us know. We'll cover ${when(c.shift)}. When you're ready, could you join us on ${c.next ? when(c.next) : "another date"}? Reply and we'll hold it for you.`,
    es: `Hola ${first(c.volunteer)},\n\nGracias por avisarnos. Cubriremos el ${when(c.shift, true)}. Cuando puedas, ¿te gustaría venir el ${c.next ? when(c.next, true) : "otra fecha"}? Responde y te lo reservamos.`,
  }),
  weather: (c) => ({
    subject: `Weather heads-up for ${when(c.shift)}`,
    en: `Hi everyone,\n\nThe forecast for ${when(c.shift)} is ${c.weather.short.toLowerCase()} (${c.weather.minTemp}°F, ${c.weather.maxPrecip}% chance of precipitation). We're outdoors, so please dress warm and arrive 15 minutes early. Staff will tell you if anything changes.\n\nSource: National Weather Service${c.weather.simulated ? " (simulated for this demo)" : ""}.`,
    es: `Hola a todos,\n\nEl pronóstico para el ${when(c.shift, true)} es ${c.weather.short.toLowerCase()} (${c.weather.minTemp}°F, ${c.weather.maxPrecip}% de probabilidad de precipitación). Trabajamos al aire libre, así que abríguense y lleguen 15 minutos antes. El personal avisará si algo cambia.`,
  }),
};

export async function draft(type, ctx) {
  const t = T[type](ctx);
  const base = { type, subject: t.subject, body_en: t.en, body_translated: ctx.language === "Spanish" ? t.es : null, language: ctx.language || null, source: "template" };
  const ai = await draftWithClaude(type, ctx, base);
  return tidy(ai || base);
}

// "2:00–4:00 p.m." followed by a sentence period would print "p.m..".
const fix = (s) => (typeof s === "string" ? s.replace(/([ap]\.m\.)\.(?!\.)/g, "$1") : s);
const tidy = (m) => ({ ...m, subject: fix(m.subject), body_en: fix(m.body_en), body_translated: fix(m.body_translated) });

export async function parseReply(text, shifts, fallback) {
  return (await parseWithClaude(text, shifts)) || { ...fallback, source: "template" };
}

export { llmMode };
