# Hour Children: our 4 strongest ideas

Source: Chris Wozniak's post in the team chat, December 16, 2026 (7:48 PM). Saved here so it doesn't scroll away.

1. **Season Balancer.** Pantries often get more volunteers than they need in December and too few in January and February. When a December shift is full, our app offers the volunteer an understaffed January or February shift in their own language, so holiday energy turns into winter commitments.
2. **Language-matched staffing.** Hour Children's pantry publicly says it needs volunteer translators. Our app flags any shift without a speaker of a needed language and drafts a multilingual request to the best-matched volunteers in one click.
3. **Rain Check.** When a volunteer cancels, even by replying in Spanish or any other language, Claude reads the message, the board shows the gap, and the app drafts a backfill request to the best available backups while offering the person who cancelled a new shift.
4. **Weather Watch.** The pantry runs outdoors in a parking lot, so we pull the National Weather Service forecast for each distribution and have Claude draft a heads-up to volunteers on rainy or cold days. Staff always decide any changes.

**How it fits together.** All four run on one shift board and one assignment engine (Google Sheets + Claude + Gmail drafts + the NWS weather API). Staff approve every message before it goes out, and we only handle volunteer data, never client data.

**Pitch.** "One screen that spreads holiday volunteers into the lean months, fills language gaps and backfills cancellations, with Claude drafting every message and staff approving each one."

**Facts from Hour Children's own pantry page** (confirmed there on Dec 16): it says the pantry currently needs volunteer translators, and it's located in a gated parking lot on 11th Street between 36th and 37th Avenues.

## Notes added after review (Dec 16)

- The weather API (api.weather.gov) worked with no key. It sent a forecast updated the same day, but only covers about the next 7 days, so Weather Watch can't preview a distribution weeks away.
- Chris's idea 3 is called "Rain Check," which is also the project's name. See the PRD's open questions.
