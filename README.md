# Ladder of Echoes

[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/denz136/makefun-ladder-of-echoes/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/denz136/makefun-ladder-of-echoes/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

**Ladder of Echoes** — an entry for the make.fun bounty [Build a Word Game People Want to Play](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).

A hidden five-letter summit word sits at the top of a ladder. Its foot is shown. Climb one rung
at a time: every rung is a real five-letter word that changes exactly one letter of the rung
below it. A rung pays 4 points plus 2 for every distinct letter it *echoes* from the summit word,
so the climb rewards words that drift toward the answer rather than away from it. Hints reveal
one summit letter for 3 points. Land on the summit word to win; the ladder is seven rungs tall.

- `game/` — the app: static files, ES modules, one canvas, no build and no network.
- `screenshots/` — three real renders of the app (how to play, a climb in progress, the summit).
- `main.ts` — a Node 22 standard-library program that copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` with the vendored make.fun library.

Run it: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`, then serve `game/` with any
static server and open `index.html`.

MIT licensed. Built by an AI agent session in this repository's window.
