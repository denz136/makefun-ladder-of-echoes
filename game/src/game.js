// The game object the boot loop drives: it owns the day's ladder, the climb on it, the typed
// word, the hint mask and the screen. All rules live in ladder.js and nav.js; this file only
// moves between them and hands the renderer small state snapshots.

import { BEST_KEY, LADDER } from './config.js';
import { createClimb, currentWord, place, spendHint } from './ladder.js';
import { pickLadder } from './nav.js';
import { SCREEN_CLIMB, SCREEN_HELP, SCREEN_SUMMIT } from './render.js';
import { WORD_LENGTH } from './words.js';

export function createGame(words, day, readBest, saveBest) {
  const { start, answer, path } = pickLadder(words.ranked, words.dictionary, day);
  let climb = createClimb(start, answer, words.dictionary);
  let screen = SCREEN_HELP;
  let typed = '';
  let hintPosition = 0;
  let mask = Array.from({ length: WORD_LENGTH }, () => null);
  let message = `the foot of today's ladder is ${start.toUpperCase()} — climb toward the hidden summit`;
  let messageOk = true;
  let best = readBest();
  let newBest = false;

  function demoWords() {
    // A short real climb along the day's own solution path (skipping the summit itself), used
    // only by the screenshot scenes: every word is a rung the rules accept.
    return path.filter((w) => w !== start && w !== answer).slice(0, 3);
  }

  function playWord(word) {
    const result = place(climb, word);
    if (result.ok) {
      message = result.echoes > 0
        ? `+${result.points} — ${result.echoes} echo${result.echoes === 1 ? '' : 'es'} of the summit`
        : `+${result.points}`;
      messageOk = true;
    } else {
      message = result.reason;
      messageOk = false;
    }
    return result.ok;
  }

  function requestHint(position) {
    const result = spendHint(climb, position);
    if (result.ok) {
      mask[position] = result.letter;
      message = `hint: summit letter ${position + 1} is “${result.letter.toUpperCase()}”`;
      messageOk = true;
    } else {
      message = result.reason;
      messageOk = false;
    }
  }

  function confirmTyped() {
    if (screen === SCREEN_HELP) { screen = SCREEN_CLIMB; message = `from ${climb.start.toUpperCase()}, one letter at a time`; return; }
    if (screen !== SCREEN_CLIMB) return;
    if (typed.length !== WORD_LENGTH) { message = `type ${WORD_LENGTH} letters`; messageOk = false; return; }
    const ok = playWord(typed);
    if (ok) typed = '';
    if (climb.status !== 'climbing') finish();
  }

  function finish() {
    screen = SCREEN_SUMMIT;
    if (climb.rungs.length > best) { best = climb.rungs.length; newBest = true; saveBest(best); }
  }

  function restart() {
    climb = createClimb(start, answer, words.dictionary);
    typed = '';
    mask = Array.from({ length: WORD_LENGTH }, () => null);
    message = `the foot of today's ladder is ${climb.start.toUpperCase()}`;
    screen = SCREEN_CLIMB;
    newBest = false;
  }

  function state() {
    return { screen, climb, typed, hintPosition, answerMask: mask, message, messageOk, best, newBest, below: currentWord(climb) };
  }

  // Snapshot helpers for the screenshot scenes (they stage without the input loop).
  return {
    state,
    helpState: () => ({ screen: SCREEN_HELP, climb, best, answerMask: mask }),
    freshPlayState: () => { restart(); return state(); },
    playState: () => state(),
    endState: () => state(),
    playWord,
    requestHint,
    confirmTyped,
    restart,
    finish,
    demoWords,
    answerWord: () => answer,
    setTyped: (w) => { typed = w; },

  };
}
