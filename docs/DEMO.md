# Season Balancer: how to use it and the team demo script

Live app: https://season-balancer-juan-fernandezs-projects-7b6fcd46.vercel.app
Everything on screen is sample data. Volunteers are made up. The app drafts messages; staff approve them; nothing is ever sent by the app.

## Before we go on (5 minutes)
- [ ] Open the live link in one browser tab. Click **Reset demo data** (footer) so everyone sees the same start.
- [ ] Be signed in to Gmail in that browser (for the "Open in Gmail" step). The addresses are fake (`@example.org`): **never press Send**.
- [ ] Juan only: for the MCP moment, `git pull`, then `cd app && npm install`, then `claude mcp add season-balancer -- node app/mcp/server.js`. Run one test question first.
- [ ] Backup if the wifi dies: `cd app && npm start` and use http://localhost:3000. Run it once while online so the weather and languages data are cached.
- [ ] Say it plainly if asked: concept demo, no partnership confirmed with Hour Children, no real volunteer or client data.

## How to use the app (the 60-second version)
1. **Top of the page:** the seesaw and four numbers. December is full (70 of 70) with 11 volunteers waiting. January is 40% staffed.
2. **December overflow:** pick a waiting volunteer, press **Offer winter shifts**. You get their three best January to March shifts and a drafted message (drawer on the right).
3. **Pledge** records their yes. The seesaw and the month bars move.
4. **Shift board:** tabs filter Short, Full, Language gaps, Weather, Holidays. **Ask speakers** drafts a request for a missing Spanish or Bengali speaker. **Who** shows who is on the shift.
5. **Rain Check:** paste a reply in any language, press **Read the reply**, then **Confirm cancellation**. The spot frees up, and you get a backfill draft and a new-shift offer (with a Spanish version).
6. **Weather Watch:** live National Weather Service forecast. Flip **Simulate** to see a cold, rainy day, then **Draft heads-up**.
7. **Drafts drawer:** every message says "Needs approval". Press **Approve**, then **Copy** or **Open in Gmail**.
8. **MCP:** Claude can ask the same board questions through ten read-only tools.

## Demo script (about 3 minutes, four voices)

**Chris: the problem (30 sec)**
Screen: top of the page.
"Hour Children's food pantry in Long Island City serves hundreds of neighbors a week from a parking lot on 11th Street. Every December the volunteers pile in. Then January hits and shifts go empty. Meanwhile the pantry needs Spanish and Bengali speakers on the line, and people cancel in whatever language they speak. Staff juggle all of that by hand. This is Season Balancer."
Point at the seesaw: "December: full, 11 volunteers waiting. January: 40%."

**Christina: moving the overflow (45 sec)**
Screen: December overflow, then the season bars.
"These 11 people wanted to help and had nowhere to go. Watch." Press **Offer winter shifts** on Priya Nair. "The app picks her three most understaffed January to March shifts that fit her. Code decides who gets asked. A message is drafted and waits for staff."
Press **Pledge** on the first one. "She says yes and the seesaw moves toward balance. January just got a volunteer."
Open the drawer: "Staff read it, press Approve, and only then can it go out." (Press **Approve**. Do not send.)

**Deshawn: Rain Check, a cancellation in Spanish (45 sec)**
Screen: Rain Check section. Volunteer is Ana Morales. The Spanish example is already filled in.
"Ana replies in Spanish: 'Lo siento, no puedo el jueves.'" Press **Read the reply**. "It understands it's a cancellation, in Spanish, for Thursday." Press **Confirm cancellation**.
"The spot opens, the best people to cover it are ranked, and two drafts are ready: a backfill ask, and a new shift for Ana in her own language." Open the drawer and show the Spanish version.

**Juan: real data, MCP and safety (60 sec)**
Screen: Weather Watch, then Public data, then the Claude window.
"Weather Watch reads the live National Weather Service forecast. Today it's calm, so we simulate a cold front." Toggle **Simulate**, press **Draft heads-up**. "It only advises. It never cancels a distribution."
Scroll to Public data: "Real public sources: the weather service, holidays (MLK Day lands on a Monday distribution), the nonprofit's public 990 from ProPublica, and NYC Open Data, which says Bengali is the third most common language near the pantry after Spanish and Greek."
Switch to Claude: ask "Which January shifts have no Spanish speaker, and who could we ask?" "That's our MCP server: ten read-only tools. Claude can look at the board; only staff can send or change anything."
Close: "Code decides who is asked. AI only reads replies and drafts. Staff approve every message. Sample data only, no client data."

## If something goes wrong
- **Page won't load:** use the local backup (`npm start`).
- **Demo state is messy:** press **Reset demo data** and refresh.
- **Weather chip says unavailable:** the forecast covers about 7 days; the simulate switch still works.
- **A message says "Template" instead of "Written by Claude":** expected until the API account has credits. The demo still works.
- **Someone asks "is Hour Children using this?":** No. It's a concept built from their public information. We have not contacted them.

## Likely judge questions
- **Why not just a spreadsheet?** It connects four jobs staff do by hand: spotting winter gaps, matching languages, handling cancellations in other languages, and weather. The code ranks; the humans approve.
- **Where does the real data come from?** National Weather Service, Nager.Date, ProPublica, NYC Open Data. All free, no keys.
- **What is the AI doing?** Reading free-text replies in any language and drafting messages. It does not pick who is asked or change any schedule.
- **What's next?** Import their real volunteer list (CSV), check-in and no-shows, recurring and group shifts, and a real email provider.
