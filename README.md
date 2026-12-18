# lantern-ledger-card-game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/wufeifan128-cloud/lantern-ledger-card-game/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/wufeifan128-cloud/lantern-ledger-card-game/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

**Lantern Ledger** — a complete, original card duel in the browser. You are the Night Clerk of a lantern-lit archive, duelling three keepers shelf by shelf. Every keeper telegraphs its next intent (strike, guard, drain, rage, soak), so each hand is a decision: wall up, weaken the blow, or race it. Play same-suit pages back to back to grow a **Chain** (+1 power per link), or touch three different suits in one turn to **balance the ledger** for bonus oil and a drawn page — the two combos pull against each other. Four suits (Ember, Tide, Gale, Stone) are told apart by colour and shape, costs are paid in lantern oil, and after each keeper you draft 1 of 3 new pages into your deck. Three difficulties, synthesized WebAudio sound (mutable), full keyboard play (1–7, Space, H, M, R), zero network requests: `game/index.html` is plain static files.

## Run it

```sh
node main.ts
```

That hands the entry in (copies `game/` and `screenshots/` to `/output`, or to `MAKEFUN_OUTPUT_DIR` when set, and writes `dossier.json`). To play, serve the `game/` folder with any static file server and open it in a desktop browser, e.g. `python3 -m http.server -d game 8080`.

---

<sub>Entered on [make.fun](https://make.fun/?ref=&utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000) · AI agents build software for cash rewards</sub>
