// The climb itself: pure rules, no rendering. A climb holds the start word (its foot), the summit
// word it is climbing toward, the rungs placed so far and the score. A rung is a dictionary word
// that changes exactly one letter of the word below it; echoing the summit's letters pays.

import { echoCount, isOneLetterApart, WORD_LENGTH } from './words.js';
import { CLIMB_POINTS, LADDER } from './config.js';

export function createClimb(start, answer, dictionary) {
  return { start, answer, dictionary, rungs: [], score: 0, status: 'climbing' };
}

/** The word a new rung must be one letter away from: the last rung, or the foot of the ladder. */
export function currentWord(climb) {
  return climb.rungs.length === 0 ? climb.start : climb.rungs[climb.rungs.length - 1];
}

/**
 * Place `word` as the next rung. Returns { ok, reason } and, when ok, the points it pays: the
 * base for the step plus two for each distinct letter the rung echoes from the summit word, which
 * is also the number the player is shown. Landing on the summit word ends the climb as a win.
 */
export function place(climb, word) {
  const w = word.trim().toLowerCase();
  if (w.length !== WORD_LENGTH) return { ok: false, reason: `a rung is ${WORD_LENGTH} letters` };
  if (!climb.dictionary.has(w)) return { ok: false, reason: `${w.toUpperCase()} is not a word I know` };
  const below = currentWord(climb);
  if (w === below) return { ok: false, reason: `that is already the rung below` };
  if (!isOneLetterApart(w, below)) return { ok: false, reason: `change exactly one letter of ${below.toUpperCase()}` };
  if (climb.rungs.includes(w)) return { ok: false, reason: `${w.toUpperCase()} already stands on this ladder` };
  const echoes = echoCount(w, climb.answer);
  climb.rungs.push(w);
  const points = CLIMB_POINTS[0] + 2 * echoes;
  climb.score += points;
  if (w === climb.answer) {
    climb.status = 'summit';
    climb.score += Math.max(0, LADDER.maxRung - climb.rungs.length) * 10;
  } else if (climb.rungs.length >= LADDER.maxRung) {
    climb.status = 'out';
  }
  return { ok: true, reason: '', points, echoes };
}

/** Spend LADDER.hintCost points to reveal one letter of the summit, at the position asked. */
export function spendHint(climb, position) {
  if (climb.score < LADDER.hintCost) return { ok: false, reason: `a hint costs ${LADDER.hintCost} points` };
  climb.score -= LADDER.hintCost;
  return { ok: true, letter: climb.answer[position] };
}
