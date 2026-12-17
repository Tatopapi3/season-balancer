// Sample data for the demo. Volunteers are made up. Nothing here describes real people
// or the families the pantry serves.

export const PANTRY = {
  name: "Hour Community Food Pantry",
  org: "Hour Children",
  city: "Long Island City, NY",
  // Approximate point near 11th Street between 36th and 37th Avenues.
  lat: 40.757,
  lon: -73.936,
  ein: "133647412",
  // NYC Community District used for the public language data (Astoria, Long Island City).
  cdCode: "401",
  site: "https://hourchildren.org/our-food-pantry/",
};

// Public pantry hours (hourchildren.org/our-food-pantry).
export const SLOTS = {
  Mon: { key: "Mon", label: "Monday", start: "14:00", end: "16:00", human: "2:00–4:00 p.m." },
  Tue: { key: "Tue", label: "Tuesday", start: "10:30", end: "12:30", human: "10:30 a.m.–12:30 p.m." },
  Thu: { key: "Thu", label: "Thursday", start: "14:00", end: "16:00", human: "2:00–4:00 p.m." },
};

// Placeholders until the coordinator confirms real targets.
export const ROLE_TARGETS = { bagger: 5, greeter: 2, stocker: 1, registration: 2 };

// Placeholder language needs, chosen from the top limited-English languages near the pantry.
export const LANG_NEEDED = { Mon: ["Spanish"], Tue: ["Bengali"], Thu: ["Spanish"] };

// The demo treats Dec 16, 2026 as "today" so the data is the same every run.
export const DEMO_TODAY = "2026-12-16";
export const RANGE = { start: "2026-12-17", end: "2027-03-31" };
export const MONTHS = ["2026-12", "2027-01", "2027-02", "2027-03"];

const v = (id, name, languages, days, roles, past, firstTime = false) => ({
  id,
  name,
  email: `${name.toLowerCase().replace(/[^a-z]+/g, ".")}.demo@example.org`,
  languages: ["English", ...languages],
  days,
  roles,
  past,
  firstTime,
});

export const VOLUNTEERS = [
  v("v01", "Ana Morales", ["Spanish"], ["Mon", "Thu"], ["bagger", "greeter"], 12),
  v("v02", "Luis Herrera", ["Spanish"], ["Thu", "Tue"], ["bagger", "stocker"], 8),
  v("v03", "Carmen Ortiz", ["Spanish"], ["Mon", "Tue"], ["registration", "greeter"], 15),
  v("v04", "Diego Salazar", ["Spanish"], ["Thu", "Mon"], ["bagger"], 3),
  v("v05", "Nadia Rahman", ["Bengali"], ["Tue", "Thu"], ["registration", "greeter"], 9),
  v("v06", "Imran Chowdhury", ["Bengali"], ["Tue", "Mon"], ["bagger", "stocker"], 4),
  v("v07", "Mei Lin Chen", ["Chinese"], ["Tue", "Thu"], ["greeter", "registration"], 6),
  v("v08", "Jason Wu", ["Chinese"], ["Mon", "Tue"], ["bagger"], 2),
  v("v09", "Eleni Papadakis", ["Greek"], ["Mon", "Thu"], ["greeter", "registration"], 11),
  v("v10", "Samira Haddad", ["Arabic"], ["Thu", "Tue"], ["registration", "greeter"], 5),
  v("v11", "João Pereira", ["Portuguese"], ["Mon", "Thu"], ["bagger", "stocker"], 7),
  v("v12", "Marie Dubois", ["French"], ["Tue", "Mon"], ["greeter"], 1),
  v("v13", "Priya Nair", [], ["Mon", "Tue", "Thu"], ["registration"], 10),
  v("v14", "Marcus Bell", [], ["Thu"], ["bagger", "stocker"], 14),
  v("v15", "Tasha Green", [], ["Mon", "Tue"], ["bagger", "greeter"], 6),
  v("v16", "Owen Park", ["Korean"], ["Thu", "Tue"], ["bagger"], 2),
  v("v17", "Grace Liu", [], ["Mon", "Thu"], ["greeter", "registration"], 0, true),
  v("v18", "Henry Adams", [], ["Tue"], ["stocker", "bagger"], 18),
  v("v19", "Sofia Rossi", ["Italian"], ["Mon", "Thu"], ["greeter", "bagger"], 4),
  v("v20", "Kofi Mensah", [], ["Tue", "Thu"], ["bagger", "stocker"], 5),
  v("v21", "Lena Fischer", [], ["Mon"], ["registration"], 2),
  v("v22", "Andre Brooks", [], ["Thu", "Mon"], ["bagger"], 9),
  v("v23", "Yasmin Ali", ["Arabic"], ["Mon", "Tue"], ["greeter", "registration"], 3),
  v("v24", "Tom Nguyen", [], ["Tue", "Thu"], ["bagger", "stocker"], 1),
  v("v25", "Rosa Delgado", ["Spanish"], ["Tue"], ["greeter"], 0, true),
  v("v26", "Victor Sanchez", ["Spanish"], ["Mon", "Thu"], ["stocker", "bagger"], 6),
];
