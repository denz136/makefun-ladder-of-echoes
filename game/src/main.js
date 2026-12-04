// Boot and the one loop: words load from game/data, the game object is built from the day's date,
// input is read every frame, and the renderer paints the current screen. ?shot=help|play|end
// stages that scene instead (real rules, scripted words), paints twice and sets __shotReady.

import { BEST_KEY } from './config.js';
import { createGame } from './game.js';
import { createInput } from './input.js';
import { createRenderer, drawClimb, drawHelp, drawSummit, SCREEN_CLIMB, SCREEN_HELP, SCREEN_SUMMIT } from './render.js';
import { stageShot } from './shots.js';
import { loadWords, WORD_LENGTH } from './words.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const { frame } = createRenderer(canvas);

function fitCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
fitCanvas();
window.addEventListener('resize', fitCanvas);

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private windows: this visit only */ }
}

/** Paint one screen by name from the state snapshot the game holds, inside one scaled frame. */
function drawScene(screen, state) {
  frame((ctx) => {
    if (screen === SCREEN_HELP) drawHelp(ctx, state);
    else if (screen === SCREEN_SUMMIT) drawSummit(ctx, state);
    else drawClimb(ctx, state);
  });
}

const dateNumber = Number.parseInt(params.get('day') ?? '', 10) || Math.floor(Date.now() / 86400000);
const words = await loadWords();
const game = createGame(words, dateNumber, readBest, saveBest);

if (shot) {
  const scene = await stageShot(shot, game);
  let painted = 0;
  function paint() {
    drawScene(scene.screen, scene.state);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
} else {
  const input = createInput(window, WORD_LENGTH);
  function tick() {
    if (input.again) { game.restart(); input.again = false; }
    if (input.confirm) { game.confirmTyped(); input.confirm = false; }
    if (input.hintRequest >= 0) { game.requestHint(input.hintRequest); input.hintRequest = -1; }
    game.setTyped(input.typed);
    const state = game.state();
    drawScene(state.screen, state);
    requestAnimationFrame(tick);
  }
  tick();
}
