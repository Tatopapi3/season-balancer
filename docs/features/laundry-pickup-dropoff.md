# Feature: Volunteer Laundry Pickup & Drop-off

Status: Draft v0.1 for team review. Date: 2026-12-16. Team: Team Rain Check.
Source: copied from the team's PRD draft, `PRD-volunteer-laundry-pickup.md` (Hour Children, Long Island City). Change this file in a pull request, or tell the team what to change.

Written for: Team Rain Check members reviewing scope before any build.

> **Assumptions to validate first.** Hour Children has not told us that laundry is a pain point. This feature is built on the public facts we found (supportive housing for formerly incarcerated mothers and their children, volunteer-run programs, staff-led coordination). Every item marked *[Validate]* needs a conversation with Hour Children staff before we build.

> **Fit with Rain Check (read before building).** This feature conflicts with two rules in [PRD.md](../PRD.md) and is not part of the food pantry scope:
> - PRD Non-goals: "Storing any information about the people the pantry serves." This feature stores a family record (alias or ID, handoff point, pickup window, notes), so the rule has to change or the feature has to drop it.
> - PRD Safety rules: "Store nothing about the people the pantry serves." Same conflict.
> - Laundry is not a food pantry service. It would be a separate program at Hour Children, so it needs its own scope decision and its own partner sign-off.
>
> Resolve these with the team (and Juan, who owns PRD.md) before any build.

## 1. Summary

Mothers in Hour Children's housing and programs often manage childcare, work or job training, and appointments with limited time and transportation. Laundry is a recurring, unglamorous burden. This feature lets approved volunteers **pick up bagged laundry, get it cleaned, and return it** on a schedule, coordinated through one board that staff control. It reuses the same shift board and assignment engine as the rest of our app (Google Sheets + Claude + Gmail drafts), so volunteers, staff, and cancellations/backfills all live in one place.

## 2. Problem

- Families have little spare time; laundromat trips with children are hard.
- Hour Children relies on volunteers, but coordination is manual (calls, emails, sign-up sheets).
- Laundry is a trust-heavy errand: it involves a family's belongings, home or building access, and a vulnerable population. A casual volunteer approach creates safety, privacy, and dignity risks.

## 3. Goals

1. Give each participating family a predictable, **dignified** laundry service with no awkward coordination on their side.
2. Let staff schedule, approve, and monitor every pickup/drop-off from one screen.
3. Keep **client information minimal and protected**: volunteers see only what they need, only when they need it.
4. Reduce staff time spent on volunteer matching, reminders, and cancellations.

## 4. Non-goals (v1)

- No payment handling, donations tracking, or reimbursements.
- No direct messaging between volunteers and families; all contact goes through staff-approved messages.
- No folding/ironing, mending, or dry cleaning.
- No routing optimization beyond simple grouping by area.
- No new data on clients beyond what staff already hold.

## 5. Users

| Role | Who | Needs |
|---|---|---|
| **Family** | Formerly incarcerated mothers and their children in Hour Children programs/housing | Reliable service, privacy, control over timing, no stigma |
| **Volunteer** | Vetted community members | Clear, short, safe tasks; know exactly where/when; easy to cancel |
| **Coordinator (staff)** | Hour Children staff | Full control, approval of all messages, visibility into issues |

## 6. User stories

- As a **coordinator**, I can enroll a family and set their pickup window and preferences (e.g., bag type, language, no-contact drop at door vs. staff-handoff).
- As a **coordinator**, I can approve which volunteers are eligible for this program.
- As a **volunteer**, I can claim an open laundry run, see time window and a handoff location, and get reminders.
- As a **volunteer**, I can mark "picked up," "at laundromat/cleaned," and "dropped off" with one tap each.
- As a **family member**, I get a short heads-up message (in my language) before each pickup and drop-off, and can reschedule by replying.
- As a **coordinator**, if a volunteer cancels, the board shows the gap and a backfill request is drafted for me to approve (this is the "Rain Check" flow).
- As a **coordinator**, I can see anything that went wrong (missing bag, delay, concern) and follow up privately.

## 7. Core flow

1. **Enroll (staff).** Staff add a family record: alias/ID, handoff method, preferred language, pickup window, notes.
2. **Schedule.** The board generates recurring runs (e.g., weekly). Each run is a shift with a pickup slot and a drop-off slot (typically 24-72 hours later).
3. **Match.** The engine proposes volunteers by availability, language, location, and reliability history. Staff approve or change.
4. **Notify.** Claude drafts multilingual heads-up messages to family and volunteer. Staff approve; Gmail drafts are created; nothing sends automatically.
5. **Pickup.** Volunteer collects the sealed, labeled bag at the staff-defined handoff point. Marks "picked up."
6. **Clean.** Volunteer washes the laundry or uses an approved laundromat/partner. Marks "cleaned."
7. **Drop-off.** Volunteer returns the bag to the same handoff point. Marks "dropped off." Family gets a confirmation message.
8. **Close-out.** Staff see the run complete; issues are flagged for follow-up.

## 8. Functional requirements

### P0 (must have for pilot)

- Staff-only enrollment, scheduling, and volunteer approval.
- **Handoff points instead of home addresses** for volunteers wherever possible (e.g., staffed front desk or a secured drop shelf at the building) *[Validate]*.
- One-tap status updates: picked up → cleaned → dropped off, each timestamped.
- Staff approval required for every outbound message (reuse existing draft-then-approve rule).
- Volunteer cancellation triggers a backfill draft to eligible backups and flags the gap on the board.
- Multilingual message drafts (English/Spanish at launch; more later).
- Bag labeling: a printable label with a run ID only (no names or addresses).
- Audit log of who saw/changed what.

### P1 (next)

- Reminder messages 24 hours and 2 hours before a window.
- Family reschedule by reply; Claude reads the reply and proposes a new slot for staff approval.
- Volunteer reliability and language matching in the assignment engine.
- Simple weekly report for staff: runs completed, cancellations, backfill time, open issues.

### P2 (later)

- Group nearby pickups into one volunteer trip.
- Weather-aware notes (ties to Weather Watch): rain bags, delays, indoor handoff.
- Partner laundromat integration.

## 9. Privacy, safety, and dignity (non-negotiable)

This population has strong reasons to value privacy and control. These are design constraints, not nice-to-haves.

- **Data minimization.** Our earlier team principle was "volunteer data only, never client data." A laundry service cannot work without some client info, so v1 uses the **smallest possible footprint**: an internal ID or first-name alias, a handoff point, and a time window. No full names, no case or legal history, no children's names or ages. Real contact details stay in Hour Children's own systems. *[Validate with staff and their data policy]*
- **Role-based access.** Volunteers see only their own assigned runs. Staff see everything. Family records are not visible on any shared tab.
- **Volunteer vetting.** Only volunteers Hour Children has already screened can claim runs. Confirm what screening exists and whether background checks are required for this task *[Validate]*.
- **Safety.** No volunteer enters a residence. No contact outside the app flow. Volunteers can report a concern at any step; staff are alerted.
- **Dignity.** Neutral wording in every message; no mention of incarceration or program status. Sealed, unmarked bags. Family can opt out or pause at any time with no explanation.
- **Consent.** Families opt in, and understand what a volunteer will and won't see.
- **Retention.** Delete family-linked run data on a set schedule (e.g., 90 days) *[Validate]*.
- **AI handling.** Claude drafts messages and reads replies but never sends, decides, or stores client details beyond what the board holds. A human approves each message.

## 10. Technical approach (fits our stack)

- **Google Sheets** as the shift board: `Families` (staff-only), `Volunteers`, `Runs`, `Events/Audit`.
- **Assignment engine:** same as Season Balancer and Rain Check; scores volunteers by availability, language, area, and history.
- **Claude:** drafts multilingual messages, interprets replies (cancellations, reschedules), and summarizes issues for staff.
- **Gmail drafts:** every outbound message is created as a draft for staff review.
- **Access control:** separate sheets or protected ranges so volunteers never receive the family list. A volunteer-facing view (simple form or page) shows only their run.
- **Optional:** NWS forecast feed for weather notes.

## 11. Success metrics

| Metric | Target for pilot |
|---|---|
| On-time pickup and drop-off | 90% or higher |
| Runs completed without staff rework | 80% or higher |
| Median time to backfill a cancelled run | under 4 hours |
| Staff hours spent coordinating per week | at least 50% lower than baseline *[measure baseline]* |
| Family satisfaction (short staff-run check-in) | 4 of 5 or higher |
| Privacy incidents | 0 |

## 12. Pilot and rollout

1. Interview staff and a few willing families to confirm laundry is a real need. *Stop here if it isn't.*
2. Pilot with 3-5 families and 5-8 vetted volunteers for 4-6 weeks.
3. Review incidents, completion rates, and feedback; adjust handoff method and messaging.
4. Expand only with staff sign-off.

## 13. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Privacy breach of client info | Minimal data, role-based access, audit log, staff-owned records |
| Volunteer safety or misconduct | Vetted volunteers only, no home entry, concern reporting |
| Lost or damaged laundry | Sealed labeled bags, photo-free tracking, clear liability policy from Hour Children *[Validate]* |
| Stigma or loss of dignity | Neutral wording, opt-out anytime, private handoffs |
| Low volunteer reliability | Backups, reminders, Rain Check backfill |
| Who pays for detergent/laundromat | Open question below |
| Scope creep into a full client management system | Keep v1 to scheduling and status only |
| Conflict with Rain Check data rules (see top of this doc) | Resolve before build; do not store family records in the pantry sheet |

## 14. Open questions

1. Do families actually want this, and which ones? What are their real laundry constraints (on-site machines, building rules)?
2. Where does the washing happen: volunteer's home, a laundromat, or a partner? Who pays?
3. What is the approved handoff method per site?
4. What volunteer screening does Hour Children require for tasks involving families' belongings?
5. What can Hour Children share with us, and under what data-sharing terms?
6. Does Hour Children's insurance or liability policy cover this activity?
7. Which languages are needed beyond English and Spanish?
8. Where would the data live long-term (our sheet vs. their systems)?
9. Does the team want to change the "store nothing about people served" rule in PRD.md, or drop this feature from Rain Check?

## 15. Out of scope for this doc

Branding, final UI design, volunteer recruitment strategy, and legal/compliance review. These need follow-up with Hour Children before any pilot.
