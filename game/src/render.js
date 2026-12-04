// Everything the player sees, drawn on one canvas by the boot loop's drawScene: the ladder panel
// on the left (foot at the bottom, hidden summit at the top), the typing row, message line, hint
// bar and score on the right, and the how-to-play and summit screens as full panels.

import { roundRectPath } from './shapes.js';
import { FONT, LADDER, PALETTE, STAGE } from './config.js';
import { WORD_LENGTH } from './words.js';

export const SCREEN_HELP = 'help';
export const SCREEN_CLIMB = 'climb';
export const SCREEN_SUMMIT = 'summit';

const BOX = 74;
const STEP = BOX + 10;

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    /** Paint inside one frame scaled to the fixed stage, whatever the window's size. */
    frame(draw) {
      const s = Math.min(canvas.width / STAGE.width, canvas.height / STAGE.height);
      ctx.save();
      ctx.setTransform(s, 0, 0, s, (canvas.width - STAGE.width * s) / 2, (canvas.height - STAGE.height * s) / 2);
      draw(ctx);
      ctx.restore();
    },
  };
}

function panel(ctx, x, y, w, h, fill = PALETTE.panel) {
  ctx.fillStyle = fill;
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRectPath(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
}

function text(ctx, str, x, y, size, colour, align = 'left', weight = '600') {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function letterRow(ctx, word, x, y, cursor = -1, active = false) {
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    const bx = x + i * (STEP + 10);
    ctx.fillStyle = i < word.length && active ? PALETTE.rungActive : PALETTE.rung;
    ctx.strokeStyle = i === cursor ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = i === cursor ? 3 : 1.5;
    roundRectPath(ctx, bx, y, BOX, BOX, 10);
    ctx.fill();
    ctx.stroke();
    if (i < word.length) {
      ctx.fillStyle = PALETTE.letter;
      ctx.font = `700 ${BOX * 0.52}px ${FONT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(word[i].toUpperCase(), bx + BOX / 2, y + BOX / 2 + 2);
    }
  }
}

function backdrop(ctx, best) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  text(ctx, 'LADDER OF ECHOES', 32, 30, 26, PALETTE.gold, 'left', '800');
  text(ctx, best > 0 ? `best height ${best}` : '', STAGE.width - 32, 30, 18, PALETTE.muted, 'right');
}

/** The climbing screen: the ladder on the left, typing, hints and score on the right. */
export function drawClimb(ctx, state) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  text(ctx, 'LADDER OF ECHOES', 32, 30, 26, PALETTE.gold, 'left', '800');
  text(ctx, state.best > 0 ? `best height ${state.best}` : '', STAGE.width - 32, 30, 18, PALETTE.muted, 'right');
  // Left panel: hidden summit at the top, the foot at the bottom, rungs between.
  panel(ctx, 32, 64, 560, 592);
  const summitMask = state.answerMask.map((ch) => (ch === null ? '?' : ch.toUpperCase())).join('');
  text(ctx, 'SUMMIT', 56, 100, 15, PALETTE.gold);
  letterRow(ctx, summitMask.split(''), 56, 110, -1, false);
  const rungRows = LADDER.maxRung;
  for (let i = 0; i < rungRows; i += 1) {
    const y = 198 + i * 58;
    const fromBottom = rungRows - i;
    text(ctx, String(fromBottom), 56, y + BOX / 2, 16, PALETTE.muted);
    const word = state.climb.rungs[fromBottom - 1] ?? '';
    letterRow(ctx, word.split(''), 92, y, -1, false);
  }
  text(ctx, `the foot: ${state.climb.start.toUpperCase()}`, 92, 198 + rungRows * 58 + 34, 17, PALETTE.letter);
  // Right panel: typing, message, hint bar, score.
  const rx = 632;
  panel(ctx, rx, 64, STAGE.width - rx - 32, 592);
  text(ctx, 'TYPE THE NEXT RUNG', rx + 28, 104, 17, PALETTE.text);
  letterRow(ctx, state.typed.split(''), rx + 28, 128, state.typed.length, true);
  text(ctx, `below: ${state.below.toUpperCase()}`, rx + 28, 232, 18, PALETTE.muted);
  text(ctx, state.message, rx + 28, 274, 19, state.messageOk ? PALETTE.good : PALETTE.bad, 'left', '700');
  text(ctx, `HINT (H or 1-${WORD_LENGTH}) reveals summit letter ${state.hintPosition + 1} — costs ${LADDER.hintCost} pts`, rx + 28, 320, 15, PALETTE.muted);
  letterRow(ctx, state.answerMask.map((ch) => (ch === null ? '?' : ch.toUpperCase())), rx + 28, 342, state.hintPosition, false);
  text(ctx, `SCORE ${state.climb.score}`, rx + 28, 470, 28, PALETTE.gold, 'left', '800');
  text(ctx, `height ${state.climb.rungs.length} of ${LADDER.maxRung}`, rx + 28, 512, 18, PALETTE.text);
  text(ctx, 'each rung: one letter changed, +2 per summit letter it echoes', rx + 28, 556, 14, PALETTE.muted);
  text(ctx, 'Enter places · Backspace erases · R restarts', rx + 28, 590, 14, PALETTE.muted);
}

/** The how-to-play screen, shown first: the whole game on one panel. */
export function drawHelp(ctx, state) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  text(ctx, 'LADDER OF ECHOES', 32, 30, 26, PALETTE.gold, 'left', '800');
  panel(ctx, 120, 60, STAGE.width - 240, 600);
  text(ctx, 'HOW TO PLAY', STAGE.width / 2, 112, 30, PALETTE.gold, 'center', '800');
  const lines = [
    'Today\'s ladder has a hidden summit word.',
    'Its foot is a word you are told.',
    '',
    'Climb one rung at a time: each rung is a real',
    '5-letter word that changes exactly one letter',
    'of the rung below it.',
    '',
    'A rung pays 4 points, +2 for every letter it',
    'echoes from the summit word — echo the summit',
    'to score big, and land on it to win.',
    '',
    'H (or 1-5) reveals one summit letter for 3 points.',
    'Enter places a word · Backspace erases · R restarts.',
  ];
  lines.forEach((line, i) => text(ctx, line, STAGE.width / 2, 168 + i * 32, 21, PALETTE.text, 'center'));
  text(ctx, 'press Enter to start the climb', STAGE.width / 2, 622, 22, PALETTE.gold, 'center', '800');
}

/** The summit screen: the answer revealed, the ladder climbed, the score. */
export function drawSummit(ctx, state) {
  ctx.fillStyle = PALETTE.backdrop;
  ctx.fillRect(0, 0, STAGE.width, STAGE.height);
  text(ctx, 'LADDER OF ECHOES', 32, 30, 26, PALETTE.gold, 'left', '800');
  const won = state.climb.status === 'summit';
  panel(ctx, 120, 60, STAGE.width - 240, 600);
  text(ctx, won ? 'SUMMIT REACHED' : 'OUT OF RUNGS', STAGE.width / 2, 112, 30, won ? PALETTE.gold : PALETTE.bad, 'center', '800');
  text(ctx, `the summit word was  ${state.climb.answer.toUpperCase()}`, STAGE.width / 2, 164, 24, PALETTE.text, 'center');
  text(ctx, `the foot was  ${state.climb.start.toUpperCase()}`, STAGE.width / 2, 200, 19, PALETTE.muted, 'center');
  state.climb.rungs.forEach((w, i) => {
    text(ctx, `${i + 1}. ${w.toUpperCase()}`, STAGE.width / 2, 250 + i * 30, 19, PALETTE.letter, 'center');
  });
  const y = 250 + state.climb.rungs.length * 30 + 20;
  text(ctx, `SCORE ${state.climb.score}`, STAGE.width / 2, y + 16, 38, PALETTE.gold, 'center', '800');
  text(ctx, state.newBest ? 'a new best height!' : `best height ${state.best}`, STAGE.width / 2, y + 66, 19, PALETTE.muted, 'center');
  text(ctx, 'press R to climb a new ladder', STAGE.width / 2, y + 118, 21, PALETTE.text, 'center');
}
