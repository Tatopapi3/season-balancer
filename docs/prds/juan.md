# Season Balancer: Juan's PRD (v0.3)

Date: 2026-12-16. Owner: Juan. Team: Juan Fernandez, Chris Wozniak, Christina Ruiz, Deshawn Jeter.
This is Juan's draft. Chris, Christina and Deshawn are each writing their own PRD in this folder, and the team will combine the best parts into the final plan. It builds on Chris's shift-board design ([four-ideas.md](../research/four-ideas.md)). Change it in a pull request, or tell Juan what to change.

## One-liner

One screen that spreads holiday volunteers into the lean months, fills language gaps and backfills cancellations, with Claude drafting every message and staff approving each one. (Chris's pitch.)

It runs on a shift board in Google Sheets, Gmail drafts and the National Weather Service API. Our example pantry is Hour Children's food pantry in Long Island City.

## Problem

Hour Children's pantry runs three distributions a week (Monday, Tuesday, Thursday), and a coordinator leads a group of weekly volunteers. It averages about 225 visitors a week and fed over 9,600 people last fiscal year. The pantry publicly asks for volunteer translators, and it runs outdoors in a gated parking lot. Staffing that by hand is slow, and the gaps are easy to miss.

Local news reports say food banks get more volunteers over the holidays than they can use, then fewer after the new year while need stays the same. We have not measured this ourselves, so say "food banks report." Sources: [hour-children.md](../research/hour-children.md).

## Users

- **Pantry coordinator (staff):** sees the board, approves every message.
- **Volunteers:** receive drafted offers, requests and heads-ups, and cancel by replying in any language.

We handle volunteer data only, never data about the people the pantry serves.

## Features

All four run on one shift board and one matching engine.

| # | Feature | What it does | Real tool |
| --- | --- | --- | --- |
| 1 | **Season Balancer** | When a December shift is full, offers the volunteer an understaffed January or February shift, in their own language | Sheet, Gmail draft |
| 2 | **Language Match** | Flags any shift without a speaker of a needed language and drafts a multilingual request to the best-matched volunteers in one click | Sheet, Gmail draft |
| 3 | **Rain Check** | A volunteer cancels, even in Spanish or another language. Claude reads the message, the board shows the gap, and the app drafts a backfill request to the best backups and offers the canceller a new shift | Sheet, Gmail draft |
| 4 | **Weather Watch** | Pulls the forecast for each distribution in the next 7 days and drafts a heads-up on rainy or cold days. Staff decide any changes | National Weather Service API, Gmail draft |

The product takes the name of its first feature, Season Balancer, which is Chris's name. Chris's idea 3 keeps its name, Rain Check.

## Goals

1. Run one thread live in about 2 minutes on one board.
2. Use real tools: Google Sheets, Gmail, the NWS weather API.
3. Show staff approving every outgoing message.

Judging: impact on giving or nonprofits, real use of connectors/MCPs/APIs, and a working live demo.

## Demo flow

1. The board shows distributions by date. December is full, January and February are thin, and one January shift has no Spanish speaker.
2. **Season Balancer:** a December volunteer can't be placed. Claude drafts an offer for Thursday, January 21 in their language.
3. **Language Match:** the unmatched shift gets a one-click multilingual request to the best-matched volunteers.
4. **Rain Check:** a volunteer replies in Spanish that they can't come. Claude reads it, the board shows the gap, and the backfill request and a new-shift offer appear as drafts.
5. **Weather Watch:** the real forecast for the next distribution produces a heads-up draft.
6. Staff approve each draft. Nothing sends automatically.

## Requirements

**Must**
- **M1** One shift board with sample distributions and sample volunteers (name, languages, availability, email).
- **M2** Season Balancer and Language Match, sharing one matching engine.
- **M3** Staff approve every message. Drafts only.

**Should**
- **S1** Rain Check (cancellation handling), including reading a cancellation in another language.
- **S2** Weather Watch.

**Could**
- **C1** A phone-sized view.
- **C2** Drop-off intake with a barcode recall check (our original food-side idea). Only if everything else works.

## Safety rules

- Volunteer data only. No data about the people the pantry serves, and nothing about them in the demo. Hour Children serves formerly incarcerated mothers and their children.
- All volunteer names and emails in the demo are made up.
- Staff approve every message. Drafts only.
- Translations are drafts for staff to review. They help with written messages and do not replace interpreters.
- Claude never tells volunteers a distribution is cancelled. Staff make that call after seeing the forecast.
- Show the forecast time with every weather heads-up.
- Never commit API keys, tokens or OAuth files.

## Tools and data

| Tool | Use | Status |
| --- | --- | --- |
| Google Sheet (shift board) | Distributions, volunteers, assignments | Not tested. The Drive connector may refuse edits to files it didn't create, so create the sheet through Claude, or keep a fallback board |
| Gmail connector | Drafts only | Draft creation worked in a test on Dec 13 |
| NWS API (api.weather.gov) | Forecast for each distribution | Worked with no key on Dec 16. Needs a User-Agent header. Covers only about the next 7 days |
| FDA recall API, Open Food Facts | Stretch C2 only | Both worked on Dec 12 |

On Dec 16 the forecast for Thursday, Dec 17 was sunny, 43°F and 0% chance of rain. To demo a rainy heads-up, use a clearly labeled test day, or the cold threshold.

## Nonprofit: Hour Children (Long Island City)

- Use only public information. Pantry hours: Monday 2:00-4:00 p.m., Tuesday 10:30 a.m.-12:30 p.m., Thursday 2:00-4:00 p.m. (their page has no date).
- Label all demo data as sample data.
- No partnership is confirmed, and we have not contacted them. We also don't know how they schedule volunteers today. Don't say or imply either.

## Work split (proposed, assign on the night)

| Piece | Owner | Minutes | If it fails |
| --- | --- | --- | --- |
| Shift board and sample data | TBD | 25 | Keep the board in a local file |
| Matching engine: Season Balancer and Language Match | TBD | 50 | Match by hand in the demo |
| Rain Check: read a cancellation, draft the replies | TBD | 40 | Cut it |
| Weather Watch | TBD | 25 | Show a saved forecast |
| Gmail drafts and the approval screen | TBD | 30 | Show drafts in Gmail |
| Join the pieces | Everyone | 30 | Demo Season Balancer alone |
| Rehearse twice, then freeze code | Everyone | 15 | Never skip |

## Risks

- Volunteer scheduling is a crowded category. What sets us apart is language matching, reading a cancellation in any language, and the weather check. Lead with those.
- The Google Sheet may not be editable through the connector. Test it first.
- Four features is a lot for about two hours. Cut Weather Watch, then Rain Check, and never M1 or M2.
- Wi-Fi fails. Keep screenshots of every step.

## Open questions

- Do we adopt this shift-board plan, or keep the donor-side plan from v0.2 (barcode recall check and needs list)?
- Is Season Balancer the final name? The repo and team chat are still called Rain Check.
- Which language do we use in the demo? Hour Children doesn't say which languages it needs.
- Who demos, and who talks?
- Do all four of us have the Google Drive and Gmail connectors working in Claude?
