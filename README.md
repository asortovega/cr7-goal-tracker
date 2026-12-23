# CR7 Goal Tracker — Manual Edition (updated December 23, 2026)

A complete replacement for the original Node.js + HTML/CSS/JS tracker, using **no paid football API**. Keeps the dark/neon design and Render deployment. Statistics update only after **you** add a verified goal and publish to GitHub.

## Current manually reviewed count

- **992** senior career goals (Saudi Pro League-aligned attribution convention) through Dec 23, 2026; **8 to go**.
- **985** baseline through Oct 30, plus **7 verified scoring events** (#986 through #992), in `content/goal-log.json`.
- **16** Al Nassr goals this 2026–27 season; **35** calendar-year goals (computed from the original site's 9 and 28 baseline + seven club goals). Those supporting subtotals are derived from this project's initial baseline; reconcile separately when updating across calendar/season boundaries.
- **Disputed attribution:** goal #982 on Oct 23 was counted in this league-aligned tally, although some providers attribute an own goal. Other sources may show **991** instead of 992.

### New goals entered

| Career # | Date | Opponent | Competition | Final score (Al Nassr viewpoint) |
|---|---|---|---|---|
| 986 | Nov 20 | Al Ahli | Saudi Pro League | 1–3 |
| 987 | Nov 24 | Al Sadd | AFC Champions League Elite | 2–1 |
| 988 | Dec 4 | Al Qadsiah | Saudi Pro League | 1–0 |
| 989 | Dec 12 | Al Shabab | Saudi Pro League | 2–1 |
| 990, 991 | Dec 16 | Al Fayha | Saudi Pro League | 4–2 |
| 992 | Dec 23 | Al Ahli | Saudi Super Cup | 3–1 |

## GitHub Pages and Render

The repository root redirects to docs when Pages publishes main from / (root).
To serve the tracker directly, choose Settings → Pages → Deploy from a branch → main → /docs and Save.
The project URL is https://asortovega.github.io/cr7-goal-tracker/.
Pages serves the committed docs directory directly. It needs no Node server or Render connection.
To preview locally, run `python3 -m http.server 8080 --directory docs` and open http://localhost:8080/.

Render still uses `npm start` and the original public directory. Edit the ledger and public files,
then run `npm run build:pages` locally with Node 18+ to regenerate the Pages files.
Keep the bundled portrait and fonts in docs. The build copies MP4 and WebM files from public/videos.
If retiring a video, remove it from both directories. Use H.264 MP4 with AAC audio for mobile playback.

## Updating after the next goal

In the VS Code terminal:

```bash
npm run add-goal
```

Answer the prompts (match date, opponent, goal type, reliable source, etc.), type `YES` to confirm, and run:

```bash
npm run build:pages
npm test
git add content/goal-log.json public/videos docs
# Only include videos if you actually have one to add
git commit -m "Record Ronaldo career goal 993"
git push origin main
```

Alternatively edit `content/goal-log.json` and add a goal to the end of the `goals` list (ascending date). The server calculates the career count from the number of entries. **Do not manually increase `baseline.goals` when you also add a goal entry** or you will double-count it. Do not add goals that were ruled out or credited to another player. For goals after 2026 or a new club season, the yearly/season counters need rollover review.

## How the manual system works

- `GET /api/health` returns `{ "ok": true, "mode": "manual", "automaticUpdates": false }`.
- `GET /api/overview` is generated from `content/goal-log.json`; no external API requests.
- Home page's **Refresh** button reads the published overview from Render or the local Pages JSON; it cannot discover new goals.
- Existing web visitors automatically get the updated version after Render deploys your GitHub changes and they reload the page.
- No login/admin panel or automatic scoreboard: this is intentionally simple and secure.

## Data references (read Dec 23, 2026)

- Career goal index through #991: https://www.cr7counter.com/goals/team/al-nassr
- December 16 brace: https://www.spl.com.sa/en/news/can-t-stop-wont-stop-ronaldo-moves-within-nine-of-magical-mark-as-al-nassr-go-top
- December 23 Super Cup final: https://www.reuters.com/sports/soccer/ronaldo-strikes-al-nassr-win-saudi-super-cup-2026-12-23/
- December 23 match goals and 992 tally: https://www.beinsports.com/en-us/soccer/articles/all-goals-al-ahli-vs-al-nassr-saudi-super-cup-2026-12-23
- Goal #988 match: https://www.sofascore.com/news/cristiano-ronaldo-heads-in-goal-no-988-to-beat-al-qadsiah-and-move-12-from-1000

An independent fan project. Goal counts can vary by source/attribution. Match records are not a comprehensive archive.
