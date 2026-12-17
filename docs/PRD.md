# Season Balancer: combined PRD

Hackathon build for the Hour Children food pantry (Long Island City), Pursuit Season of Giving, Dec 16, 2026.
Status: built as a working demo in `app/`. Concept demo, not an official Hour Children tool.

## One sentence
December has more food-pantry volunteers than spots and January to March run short. Season Balancer moves the extra volunteers into the winter gaps, matches languages, and turns cancellations into backfills, with staff approving every message.

## Where it came from
| Source | What we kept |
|---|---|
| Chris (base, incl. his revision) | The product and its four features, the "code decides who is asked, Claude only reads and drafts" rule, the fit with Hour Children's existing systems (PDF application, inquiries@, Idealist, Mailchimp/Kindful; Plentiful is client data and is **not** connected) |
| Christina ("Every Hour") | Monthly staffing targets and showing the months furthest below target, one-tap booking, cancel frees the spot, check-in and no-show, recurring and group shifts (the last four are future work) |
| Juan | Safety framing, privacy limits, the weekly cap, public-data and MCP plan |
| Deshawn (laundry pickup idea) | Parked. It involves client families, which conflicts with "no client data". Needs Hour Children's answers before any pilot |

## Features (all built)
1. **Season view.** Volunteers signed up vs needed for Dec, Jan, Feb, Mar. A seesaw illustration tilts with the numbers.
2. **Redirect December overflow.** Volunteers waitlisted on a full December shift get their best three winter shifts, ranked by month shortfall, shift shortfall, same weekday, and a missing language. Pledge records the yes.
3. **Language match.** A shift with no speaker of a needed language gets a request to the right volunteers. Needed languages: Spanish (Mon, Thu), Bengali (Tue).
4. **Rain Check.** Paste a reply in any language. The app reads it (Claude when `ANTHROPIC_API_KEY` is set, built-in rules otherwise), staff confirm, the spot is freed, a backfill draft and a new-shift offer are created.
5. **Weather Watch.** NWS forecast per distribution. Flags 50%+ precipitation, 32°F or colder, 90°F or hotter, drafts a heads-up. It is advice; the app never cancels a distribution.
6. **Drafts drawer.** Every message is "needs approval". Approve, then copy or open in Gmail. Nothing is sent by the app.
7. **MCP server.** Ten read-only tools so Claude can query the board and public data.

## Public data
| Source | Used for |
|---|---|
| National Weather Service (api.weather.gov) | Forecast per shift |
| Nager.Date | Holiday conflicts (MLK Day, Jan 18, falls on a Monday distribution) |
| ProPublica Nonprofit Explorer | Hour Children's public Form 990 figures |
| NYC Open Data (LEP by community district, ACS 2015-2019) | Which languages to recruit: Spanish 43.5%, Greek 9.9%, Bengali 7.8%, Chinese 7.1% of limited-English speakers in CD 401 |

Not used: Census ACS API (now needs a key), USDA recall API (blocked, and meat is out of scope).

## Rules
- Staff approve every message and assignment change. The app drafts; it never sends.
- Code decides who is asked (language, weekday, weekly cap of 2, fewest recent shifts). Claude only reads free text and writes drafts.
- No data about the people the pantry serves. Volunteers in the demo are made up (`@example.org`), labeled sample on screen.
- Public pantry facts only: Mon 2-4 pm, Tue 10:30 am-12:30 pm, Thu 2-4 pm, outdoors on 11th Street. No partnership is confirmed and no contact has been made.
- Meat and perishable food are out of scope.
- Repo stays private; nothing public mentions Anthropic's involvement.

## Design
Inspired by clay.com: playful clay-style illustration on green hills under a teal sky, big bold headline, lime and black pill buttons, cream rounded cards, floating pill nav.

## Not built (next)
Real volunteer import (CSV), check-in and no-show marking, recurring and group shifts, service certificates, a real email provider (needs Hour Children's setup), more languages in messages.

## Open questions for Hour Children
Which email provider do they use? Where does the volunteer list live today (PDF application, inquiries@, Idealist)? Which languages are really needed per day? Would they want weather advice at all?
