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

## Replace your existing VS Code project (do not create another GitHub repo)

1. **Back up** your current `cr7-goal-tracker` directory (e.g. copy to Desktop `cr7-backup`).
2. Extract the ZIP and open its **`cr7-goal-tracker`** folder.
3. Copy these items **into your existing project** (same folders):
   - `server.js`
   - `package.json`
   - `public/index.html`, `public/app.js`, `public/styles.css`
   - `public/videos/` (with placeholder text)
   - `content/goal-log.json` (new folder)
   - `scripts/add-goal.js` (new folder)
   - `tests/goal-events.test.js`
   - `README.md` (optional)
4. You can **leave your private `.env` alone**, and copy the new `.env.example` if desired. The new server ignores `API_FOOTBALL_KEY`, so it won't try the paid API. Keep `.env` out of Git. The new ZIP includes a safe `.gitignore`.
5. VS Code Terminal: `npm test` then `npm start`.
6. Open `http://localhost:3000` and confirm **992 goals, 8 to go**.
7. In the existing project, publish changes to the existing GitHub/Render service:
   ```bash
   git add server.js package.json public content scripts tests README.md .gitignore
   git commit -m "Switch CR7 tracker to manual ledger with 992 goals and video slot"
   git push origin main
   ```
8. In Render → Deploys, confirm the newest deployment succeeds. Refresh your public site.

**Note:** The ZIP is a complete project, but don't run `git init` in the extracted copy if you intend to update your existing GitHub repository. Instead copy its files into your current VS Code/Git folder so the existing `.git` is preserved.

## Add your video for goal #992

The video you mentioned has **not been uploaded to this chat**, so **no actual video is included** in the ZIP.

- Copy a video file you have permission to share to `public/videos/ronaldo-992.mp4` (lowercase name, exactly).
- Use **MP4 encoded as H.264** for broad iPhone/browser support. If your phone recording is `.mov`, convert it to H.264 MP4 first using software such as HandBrake.
- In your local browser, refresh. The "Latest Goal" card will replace the placeholder with a playable video when the file exists.
- `git add public/videos/ronaldo-992.mp4 && git commit -m "Add Ronaldo goal 992 highlight" && git push origin main`.
- Large files: GitHub blocks individual files over 100 MB; use a shorter/compressed clip. Do not publish copyrighted television broadcast footage without permission simply because you recorded it.

## Updating after the next goal

In the VS Code terminal:

```bash
npm run add-goal
```

Answer the prompts (match date, opponent, goal type, reliable source, etc.), type `YES` to confirm, and run:

```bash
npm test
git add content/goal-log.json public/videos
# Only include videos if you actually have one to add
git commit -m "Record Ronaldo career goal 993"
git push origin main
```

Alternatively edit `content/goal-log.json` and add a goal to the end of the `goals` list (ascending date). The server calculates the career count from the number of entries. **Do not manually increase `baseline.goals` when you also add a goal entry** or you will double-count it. Do not add goals that were ruled out or credited to another player. For goals after 2026 or a new club season, the yearly/season counters need rollover review.

## How the manual system works

- `GET /api/health` returns `{ "ok": true, "mode": "manual", "automaticUpdates": false }`.
- `GET /api/overview` is generated from `content/goal-log.json`; no external API requests.
- Home page's **Check Updates** button retrieves the latest **published** data from Render; it cannot discover new goals.
- Existing web visitors automatically get the updated version after Render deploys your GitHub changes and they reload the page.
- No login/admin panel or automatic scoreboard: this is intentionally simple and secure.

## Data references (read Dec 23, 2026)

- Career goal index through #991: https://www.cr7counter.com/goals/team/al-nassr
- December 16 brace: https://www.spl.com.sa/en/news/can-t-stop-wont-stop-ronaldo-moves-within-nine-of-magical-mark-as-al-nassr-go-top
- December 23 Super Cup final: https://www.reuters.com/sports/soccer/ronaldo-strikes-al-nassr-win-saudi-super-cup-2026-12-23/
- December 23 match goals and 992 tally: https://www.beinsports.com/en-us/soccer/articles/all-goals-al-ahli-vs-al-nassr-saudi-super-cup-2026-12-23
- Goal #988 match: https://www.sofascore.com/news/cristiano-ronaldo-heads-in-goal-no-988-to-beat-al-qadsiah-and-move-12-from-1000

An independent fan project. Goal counts can vary by source/attribution. Match records are not a comprehensive archive.
