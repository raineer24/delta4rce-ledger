# delta4rce-ledger

Personal raid ledger for **Delta Force: Garena Mobile** — Operations Mode (Zero Dam PvE farming). Tracks Tekniq Alloy balance, per-raid profit/loss, extraction rate, and operator performance so farming decisions are made from data, not vibes.

> Built for one user's solo grind (`raineer24` / in-game `monkeys24`). Not affiliated with the game publisher.

## Why it exists

The tracker follows a strict philosophy: **measure, don't nag.** It surfaces the numbers you need to decide whether to run another match, but it never gates you with "quota met, log off" popups. The only hard stop is the user's own sleep rule (22:00 PH). Everything else is informational.

## Tech stack

- **Vite** + **React** (JSX)
- **localStorage** persistence — no backend, no accounts, fully offline
- **JSON backup** export/import for safekeeping
- No heavy UI framework; styling lives in `src/App.css`

## Features

### Balance & reconciliation
- **Sync ⬡** — the single source of truth for balance. You enter your real in-game Tekniq Alloy count and the app reconciles the ledger against it. (Replaced the old bulk "Log Session" / manual "Log Tx" entry paths.)
- **AS OF [time]** — a quiet uppercase timestamp under the current balance (rendered in `RaidForm.jsx`). It only updates when the balance *actually changes* via Sync, then freezes until the next sync, so you always know how fresh the number is.

### Daily Ledger
- Chronological event list per day with context badges:
  - `FIRST` — first event of the day
  - `WOKE` — triggers on a >24h gap from the previous event (a new session after a long break)
  - `LAST` — last event of the day

### Coach Panel (`Insights.jsx`)
- **Extraction %** (color-coded, green at ≥80%)
- **K / Raid** and **K/D**
- **Avg Net / Run** with total net
- **Best Run** (top single-raid profit)
- **Daily Pace** — runs/day, framed as "trust your energy"
- Per-mode breakdown (e.g. Normal vs Easy)

### Stats Header
- Today's Combat Status (earnings, wins/losses, extraction)
- Yesterday / Day Before / Weekly comparison cards

### Operator stats
- Per-character rollups (e.g. Nox, Hackclaw, Luna): best net/killer, safest (ext %), best value (loot).

## Data model (do not break)

Raid records use these JSON keys:

| Key | Meaning |
|-----|---------|
| `character` | Operator used (NOT "operator") |
| `map` | Mode/map label (NOT "mode") |
| `gross` | Raw loot value |
| `net` | Actual profit after gear cost |
| `extracted` | bool — did the raid extract |
| `kills` | int |
| `gear` | gear value lost/used |
| `session` | bool — synthetic bulk-session row |

Format helpers exported from `src/lib/format.js`: `fmt`, `fmtM`, `fmtTime`, `isExtracted`, `mapShort`, `raidTs`.

## Project structure

```
src/
  App.jsx                  # root, wires tracker state into components
  App.css                  # all styling
  hooks/useTracker.js      # state + localStorage + derived stats (lastBalanceSet, avgDaily)
  lib/stats.js             # calcStats, buildLedgerDays, buildOperatorStats, buildInsights
  lib/format.js            # number/time formatters
  components/
    StatsHeader.jsx        # combat status + day/week cards
    Insights.jsx           # Coach Panel
    RaidForm.jsx           # raid entry + AS OF balance label
    LedgerModal.jsx        # daily ledger with FIRST/WOKE/LAST badges
    RaidList.jsx           # grouped raid rows
    SessionModal.jsx       # bulk session entry (auto-uses current balance)
```

## Getting started

```bash
npm install
npm run dev      # local dev server with HMR
npm run build    # production build to dist/
npm run preview  # preview the production build
```

## Roadmap / known cleanup

- [ ] `buildOperatorStats`: show **net** (not gross) in the "Best Run" column
- [ ] Data hygiene: legacy backups contain stray `session: true` rows and died raids mistakenly flagged `extracted: true`
- [ ] Death context tracking (cause + location)
- [ ] Sweeper tax calculator (gear lost specifically to PvP)
- [ ] Mode-aware extraction thresholds (Easy vs Normal)
- [ ] Season snapshot card (play time, matches, ext %, assets)

## License

Personal project. Use, fork, or break as you see fit.