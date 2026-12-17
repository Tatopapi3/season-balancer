# Rain Check: PRD (v0.2, draft for team review)

Date: 2026-12-16. Owner: Juan. Team: Juan Fernandez, Chris Wozniak, Christina Ruiz, Deshawn Jeter.
Change this file in a pull request, or tell Juan what to change.

## One-liner

Rain Check helps small food pantries turn December's rush of donors and volunteers into help that shows up in January. It uses the pantry's shift calendar, FDA recall data and Gmail, and a person approves every message. Our example pantry is Hour Children's food pantry in Long Island City.

## Problem

Local news reports say food banks get more volunteers and donations over the holidays than they can use, then fewer after the new year while need stays the same. We have not measured this ourselves, so say "food banks report" and quote no numbers we haven't checked.

At Hour Children the pantry runs three distributions a week, serves about 225 visitors a week on average, and fed over 9,600 people last fiscal year. A coordinator leads a group of weekly volunteers, and the pantry publicly asks for volunteer translators and non-perishable food. Extra volunteers who show up in December get turned away by hand, and nobody follows up in January. See [research/hour-children.md](research/hour-children.md).

## Users

- **Pantry volunteer or coordinator:** updates what's short, accepts items, approves messages.
- **Donor or volunteer:** asks what to bring, offers time.
- **Family (optional):** asks what's available today.

## Goals

1. Run one thread live in about 2 minutes: shortage, donor question, recall check, thank-you, Rain Check.
2. Use at least three real tools: Google Calendar connector, FDA recall API, Open Food Facts, Gmail.
3. Show a person approving every outgoing message and every accepted item.

Judging: impact on giving or nonprofits, real use of connectors/MCPs/APIs, and a working live demo.

## Non-goals

Meat, poultry and other perishable food. Storing any information about the people the pantry serves. Sending anything automatically. Routing across several pantries. Payments. Photo sorting. A QR code is a last-15-minutes bonus only if everything else works.

Ideas from Chris's research that we are parking on purpose are listed at the end.

## Demo flow

1. Volunteer types what's short.
2. Donor asks what to bring and gets the current list, plus what the pantry has plenty of. Non-perishable, packaged food only.
3. Donor shows a barcode. The app names the product, checks FDA recall data and flags possible matches.
4. Volunteer reads the label and accepts the item. The shortage count drops.
5. Claude drafts a thank-you in Gmail that states no dollar value. The volunteer approves it.
6. **Rain Check:** the donor offers a full December distribution shift. Claude reads the shift calendar, finds a short week and offers Thursday, January 21, 2:00-4:00 p.m. The event lands on the donor's calendar. The week before, the pantry confirms it still needs them, and only then does a reminder draft go out.
7. Optional: a parent asks what's available today.

A click-through of this flow with made-up data is in [mockup.html](mockup.html). It is a reference only, and no mockup code goes into the build. It still shows Saturday shifts. The build uses the pantry's real distribution days (Monday, Tuesday, Thursday).

## Requirements

**Must**
- **M1 Rain Check.** Given a full shift, read the shift calendar, find the next short weeks, offer one slot, and create the event after the donor says yes. (Google Calendar)
- **M2 Recall check.** Barcode to product (Open Food Facts), then FDA recall search. Result is "possible match," "no matching recall found" or "can't check." Never "safe."
- **M3 Human approval.** A volunteer accepts every item and approves every message before anything is saved or sent.

**Should**
- **S1 Needs list** donors can ask about, including what the pantry has plenty of (shared sheet or our own MCP server).
- **S2 Gmail drafts:** a thank-you that states no dollar value, and the week-before check-in. Drafts only.
- **S3 Language match.** Volunteers list the languages they speak. Rain Check prefers short shifts that need them, since the pantry asks for volunteer translators. This matches volunteers only. It does not replace interpreters for clients.

**Could**
- **C1** Parent "what's available" view.
- **C2** Phone view and QR code.
- **C3** Reminder drafts in the volunteer's language, for staff to review. Written messages only.
- **C4** Log each drop-off (who, what, how much) to a sheet.

## Tools and data

| Tool | Use | Status |
| --- | --- | --- |
| FDA food recall API | Finds possible recalls | Worked with no key on Dec 12; data updated Dec 2 |
| Open Food Facts API | Barcode to product | Identified a test barcode on Dec 12 |
| Google Calendar connector | Shift calendar and the new event | Not tested yet. Confirm in everyone's Claude account |
| Gmail connector | Drafts only | Draft creation worked in a test on Dec 13 |
| Kindora MCP | Possible funder lookup (parked) | Chris's research lists it. Not checked |

Sample shift calendar, one Thursday distribution per week, signed up / needed. All numbers are made up, and the pantry's holiday schedule is unchecked: Dec 17 12/8, Dec 24 11/8, Dec 31 9/8, Jan 7 6/8, Jan 14 4/8, Jan 21 2/8, Jan 28 3/8. Make a test Google Calendar with these in the first 10 minutes.

## Safety rules

- A name match does not mean this item is recalled. Compare brand, size and lot code.
- No match never means "safe."
- Non-perishable packaged food only. For meat, poultry and fresh food the app says "can't check this one."
- Thank-you messages never state a dollar value.
- A rain check becomes a reminder only after the pantry confirms it still needs the help.
- Store nothing about the people the pantry serves, and say nothing about them in the demo. Hour Children serves formerly incarcerated mothers and their children, so this matters.
- Never promise food we can't confirm is on the shelf.
- Never commit API keys, tokens or OAuth files.

## Nonprofit: Hour Children (Long Island City)

- Use only public information. Pantry hours: Monday 2:00-4:00 p.m., Tuesday 10:30 a.m.-12:30 p.m., Thursday 2:00-4:00 p.m. (checked on their site on Dec 16, and the page has no date).
- Label all demo data as sample data.
- No partnership is confirmed, and we have not contacted them. Don't say or imply one unless they tell us so.
- Show no real personal information.

## Work split (proposed, assign on the night)

| Piece | Owner | Minutes | If it fails |
| --- | --- | --- | --- |
| M1 Rain Check with Google Calendar | TBD | 50 | Make a calendar invite file from fixed dates |
| M2 Barcode and recall check | TBD | 40 | Type the barcode number |
| S1 Needs list | TBD | 20 | Show a fixed list |
| S2 Gmail drafts | TBD | 20 | Cut the check-in |
| Test calendar and sample data | TBD | 10 | Use a screenshot |
| Join the pieces | Everyone | 30 | Demo M1 alone |
| Rehearse twice, then freeze code | Everyone | 15 | Never skip |

## Risks

- The Google Calendar connector may not work in every account. Test it first.
- A wrong recall match. A person always checks the label.
- Wi-Fi fails. Keep screenshots of every step.
- Scope creep. Cut from the bottom of the table above, never M1 or M2.

## Parked ideas from the research

| Idea | Why parked |
| --- | --- |
| Thank-you desk from a Kindful export | Needs a donor export we don't have. A second product |
| Multilingual notices and signs | Kept as C3 for volunteer reminders only |
| "Can I donate this?" checker for the thrift shops | Different workflow, and the shops' acceptance policy isn't public |
| Product listings from photos | A sales tool, not giving |
| Funder search and monthly impact updates (Kindora MCP) | Chris to check if the MCP works in our accounts. A real MCP would help the judging, but it only adds scope if the core is done |

## Open questions

- Who demos, and who talks?
- Do we ask Hour Children for permission before the demo, and is there time?
- Do all four of us have the Google Calendar and Gmail connectors working in Claude?
- Which of the parked ideas, if any, does the team want as a stretch goal?
