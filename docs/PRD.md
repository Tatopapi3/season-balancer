# Rain Check: PRD (v0, draft for team review)

Date: 2026-12-16. Owner: Juan. Edit this file in a pull request or tell Juan what to change.

## One-liner

Rain Check helps small food pantries turn December's rush of donors and volunteers into help that shows up in January. It uses the pantry's shift calendar, FDA recall data and Gmail, and a person approves every message.

## Problem

Local news reports say food banks get more volunteers and donations over the holidays than they can use, then fewer after the new year while need stays the same. We have not measured this ourselves, so say "food banks report" and quote no numbers we haven't checked. Today, extra volunteers get turned away by hand and nobody follows up in January.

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

Meat and poultry checks. Storing any information about families. Sending anything automatically. Routing across several pantries. Payments. Photo sorting. A QR code is a last-15-minutes bonus only if everything else works.

## Demo flow

1. Volunteer types what's short.
2. Donor asks what to bring and gets the current list, plus what the pantry has plenty of.
3. Donor shows a barcode. The app names the product, checks FDA recall data and flags possible matches.
4. Volunteer reads the label and accepts the item. The shortage count drops.
5. Claude drafts a thank-you in Gmail. The volunteer approves it.
6. **Rain Check:** the donor offers a full December Saturday. Claude reads the shift calendar, finds a short week and offers Saturday, January 23. The event lands on the donor's calendar. The week before, the pantry confirms it still needs them, and only then does a reminder draft go out.
7. Optional: a parent asks what's available today.

A click-through of this flow with made-up data is in [mockup.html](mockup.html). It is a reference only. No mockup code goes into the build.

## Requirements

**Must**
- **M1 Rain Check.** Given a full shift, read the shift calendar, find the next short weeks, offer one slot, and create the event after the donor says yes. (Google Calendar)
- **M2 Recall check.** Barcode to product (Open Food Facts), then FDA recall search. Result is "possible match," "no matching recall found" or "can't check." Never "safe."
- **M3 Human approval.** A volunteer accepts every item and approves every message before anything is saved or sent.

**Should**
- **S1 Needs list** donors can ask about, including what the pantry has plenty of (shared sheet or our own MCP server).
- **S2 Gmail drafts:** thank-you and the week-before check-in. Drafts only.

**Could**
- **C1** Parent "what's available" view. **C2** Phone view and QR code.

## Tools and data

| Tool | Use | Status |
| --- | --- | --- |
| FDA food recall API | Finds possible recalls | Worked with no key on Dec 12; data updated Dec 2 |
| Open Food Facts API | Barcode to product | Identified a test barcode on Dec 12 |
| Google Calendar connector | Shift calendar and the new event | Not tested yet. Confirm in everyone's Claude account |
| Gmail connector | Drafts only | Draft creation worked in a test on Dec 13 |

Sample shift calendar (make a test Google Calendar in the first 10 minutes), Saturdays, signed up / needed: Dec 19 14/8, Dec 26 12/8, Jan 2 7/8, Jan 9 5/8, Jan 16 4/8, Jan 23 2/8, Jan 30 3/8.

## Safety rules

- A name match does not mean this item is recalled. Compare brand, size and lot code.
- No match never means "safe."
- Meat and poultry: the app says "can't check this one."
- A rain check becomes a reminder only after the pantry confirms it still needs the help.
- Store nothing about the families the pantry serves. Never promise food we can't confirm is on the shelf.
- Never commit API keys, tokens or OAuth files.

## Nonprofit: Hour Children (Long Island City)

- Use only public information, such as the pantry hours on their website (Mon 2-4, Tue 10:30-12:30, Thu 2-4, which may be out of date).
- Label all demo data as sample data.
- No partnership is confirmed. Don't say or imply one unless they tell us so.
- Show no real personal information.

## Work split (proposed, assign on the night)

| Piece | Owner | Minutes | If it fails |
| --- | --- | --- | --- |
| M1 Rain Check with Google Calendar | TBD | 50 | Make a calendar invite file from fixed dates |
| M2 Barcode and recall check | TBD | 40 | Type the barcode number |
| S1 Needs list | TBD | 20 | Show a fixed list |
| S2 Gmail drafts | TBD | 20 | Cut the check-in |
| Test calendar and sample data | TBD | 10 | Use the screenshot |
| Join the pieces | Everyone | 30 | Demo M1 alone |
| Rehearse twice, then freeze code | Everyone | 15 | Never skip |

## Risks

- The Google Calendar connector may not work in every account. Test it first.
- A wrong recall match. A person always checks the label.
- Wi-Fi fails. Keep screenshots of every step.
- Scope creep. Cut from the bottom of the table above, never M1 or M2.

## Open questions

- Who demos, and who talks?
- Do we ask Hour Children for permission before the demo?
- Do all four of us have the connectors working in Claude?
