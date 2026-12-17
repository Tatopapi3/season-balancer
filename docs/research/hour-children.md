# Hour Children: research

Source: Chris Wozniak's post in the team chat, December 16, 2026. Sources are the ones Chris linked.
Checked on hourchildren.org/our-food-pantry on Dec 16: the pantry hours, about 225 visitors per week, the pandemic peak near 800 per week, over 9,600 people fed last fiscal year, the need for volunteer translators, and the request for non-perishable food. Everything else below is Chris's research and has not been checked by anyone else.

## At a glance

- **Who they serve:** formerly incarcerated mothers and their children. Services for over 4,500 clients, including housing for almost 200 families each year. ([hourchildren.org/how-we-help](https://hourchildren.org/how-we-help))
- **Size:** EIN 13-3647412, 75 employees, about $7,963,301 in total revenue in 2023. ([CauseIQ](https://causeiq.com/organizations/hour-children,133647412))
- **Programs:** prison-based family services, supportive housing, the Hour Working Women job program, programs for children and teens, the food pantry, and two thrift shops that provide affordable goods, jobs and training and bring in revenue for programs. CauseIQ also mentions a furniture outlet.
- **Food pantry:** distribution runs Mondays and Thursdays 2:00-4:00 p.m. and Tuesdays 10:30 a.m.-12:30 p.m. About 225 visitors per week on average, a pandemic peak near 800 per week, and over 9,600 people fed last fiscal year. A coordinator leads a group of volunteers who come weekly to run each distribution. ([pantry page](https://hourchildren.org/our-food-pantry/))
- **Needs they list publicly:** volunteer translators, non-perishable food donations, and bulk or corporate food donations. Food is dropped off at the main office on weekdays. Money goes through their Kindful donation page by choosing "Hour Community Food Pantry."
- **Thrift revenue:** audited statements show thrift shop sales of $358,183 for FY2024, down from $408,594 the year before. ([financial statements](https://hourchildren.org/wp-content/uploads/2025/09/HOUR-CHILDREN-FIN-STMTS-6-30-24.docx))
- **Gaps in public information:** the main programs page doesn't say what the thrift shops accept, where or when to drop items off, or how to sign up for any program. That likely means many calls and emails asking the same questions.

## Likely pain points and what Claude could do

| Area | Likely daily friction | What a Claude build could do |
| --- | --- | --- |
| Pantry volunteers | Staffing 3 distributions a week by hand; finding translators | Shift sign-up from a Google Form or Sheet, gaps flagged, reminders drafted by Claude, volunteers matched by the languages they speak |
| Multilingual notices | Pantry hours, changes and flyers needed in several languages | Claude drafts translations of notices and signs for staff to review. Written materials only; it doesn't replace interpreters for conversations with clients |
| Food donation intake | Bulk and corporate drop-offs logged by hand, slow thank-yous | Log each drop-off (who, what, how much) to a sheet and have Claude draft a thank-you that states no dollar value |
| Online gifts | Thanking donors who give through Kindful | A thank-you desk working from a Kindful CSV export, with drafts created in Gmail |
| Thrift donations | Callers asking "do you take this?" | A "Can I donate this?" checker: upload a photo, Claude checks it against their acceptance policy and suggests where and when to drop it off (or donateNYC if they don't take it) |
| Thrift and furniture sales | Writing product listings by hand | Claude vision drafts listings from photos for staff to edit |
| Funding | Many funders to report to and find | Kindora MCP finds funders for food security, reentry and children; Claude drafts monthly impact updates from pantry numbers |
