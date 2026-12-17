# Season Balancer

Balance the volunteers across the whole winter. A concept for the Hour Children food pantry (Long Island City), built at the Pursuit Season of Giving hackathon, Dec 16, 2026.

> Private hackathon repo. Concept demo, not an official Hour Children tool. All volunteers and sign-ups are made up.

December overflows with volunteers; January to March run short. Season Balancer offers extra December volunteers a winter shift, matches languages, turns cancellations into backfills, and warns about weather. Staff approve every message. The app drafts and never sends.

## Run it
Needs Node 20+ (built on Node 24).

```bash
cd app
npm install
npm start        # http://localhost:3000
npm test         # quick checks on the assignment engine
```

Optional: `export ANTHROPIC_API_KEY=...` so Claude reads replies and writes drafts. Without it the app uses built-in rules and templates. Never commit keys; `.gitignore` blocks them.

Use "Reset demo data" in the footer to start over. In Weather Watch, the "simulate" switch forces a cold, rainy forecast because the real one is usually calm.

## MCP server (Claude can read the board)
Ten read-only tools: season summary, shift board, language gaps, winter-shift suggestions, backfill ranking, NWS weather, neighborhood languages, nonprofit profile, volunteers, pending drafts.

```bash
claude mcp add season-balancer -- node app/mcp/server.js
```

Claude Desktop (`claude_desktop_config.json`):

```json
{ "mcpServers": { "season-balancer": { "command": "node", "args": ["/full/path/to/app/mcp/server.js"] } } }
```

Try: "Which January shifts have no Spanish speaker, and who could we ask?" The MCP server shares state with the web app (`app/data/state.json`).

## Public data
National Weather Service, Nager.Date holidays, ProPublica Nonprofit Explorer, NYC Open Data (neighborhood languages). No keys needed. Responses are cached in `app/data/cache/`.

## Docs
- [Combined PRD](docs/PRD.md)
- Team drafts: [docs/prds/](docs/prds/)
- Research: [docs/research/](docs/research/)
- [Older donor-side mockup](docs/mockup.html) (reference only)
- Feature draft: [volunteer laundry pickup and drop-off](docs/features/laundry-pickup-dropoff.md)

## Layout
```
app/server.js        web server (node:http)
app/src/engine.js    assignment logic: who gets asked
app/src/drafts.js    message templates + optional Claude drafting
app/src/public-data.js   NWS, holidays, ProPublica, NYC Open Data
app/mcp/server.js    MCP server
app/public/          Clay-inspired front-end
```

Season Balancer is the working name. The team chat is still called Rain Check.
