// The word graph and the day's ladder: two words are neighbours when one changes a single letter.
// `shortestPath` walks the graph breadth first; `pickLadder` chooses the day's start word from the
// ranked list and a summit word three or four rungs above it, so every day's ladder is solvable.

import { WORD_LENGTH } from './words.js';

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';
const SUMMIT_DEPTH = 4;

/** Every dictionary word one letter away from `word`. */
export function neighbours(word, dictionary) {
  const found = [];
  const letters = word.split('');
  for (let i = 0; i < WORD_LENGTH; i += 1) {
    const original = letters[i];
    for (const ch of ALPHABET) {
      if (ch === original) continue;
      letters[i] = ch;
      const candidate = letters.join('');
      if (dictionary.has(candidate)) found.push(candidate);
    }
    letters[i] = original;
  }
  return found;
}

/**
 * The shortest ladder from `from` to `to`, both ends included, or null within `maxDepth` steps.
 * Breadth first with a parent map, so the path is the shortest one; the frontier is ordered by
 * the alphabet, which makes the answer the same on every machine.
 */
export function shortestPath(from, to, dictionary, maxDepth = 8) {
  const parent = new Map([[from, null]]);
  let frontier = [from];
  for (let depth = 0; depth < maxDepth && frontier.length > 0; depth += 1) {
    const next = [];
    for (const word of frontier) {
      for (const candidate of neighbours(word, dictionary)) {
        if (parent.has(candidate)) continue;
        parent.set(candidate, word);
        if (candidate === to) return unwind(parent, to);
        next.push(candidate);
      }
    }
    frontier = next;
  }
  return null;
}

function unwind(parent, to) {
  const path = [];
  let word = to;
  while (word !== null) {
    path.push(word);
    word = parent.get(word);
  }
  return path.reverse();
}

/** A small deterministic hash of a day number, so the day's ladder is the same for everyone. */
function dayHash(day, salt) {
  let h = (day * 2654435761 + salt * 40503) >>> 0;
  h = (h ^ (h >>> 15)) * 2246822519 >>> 0;
  return (h ^ (h >>> 13)) >>> 0;
}

/**
 * The day's ladder: a start word from the ranked list and a summit word at depth 3 or 4 that is
 * itself on the ranked list, both picked by the day number. Falls back to a nearby pair when the
 * day's probes find nothing, so a ladder always exists.
 */
export function pickLadder(ranked, dictionary, day) {
  const start = ranked[dayHash(day, 1) % ranked.length];
  const reachable = new Map([[start, null]]);
  const byDepth = [[start]];
  for (let depth = 1; depth <= SUMMIT_DEPTH; depth += 1) {
    const next = [];
    for (const word of byDepth[depth - 1]) {
      for (const candidate of neighbours(word, dictionary)) {
        if (reachable.has(candidate)) continue;
        reachable.set(candidate, word);
        next.push(candidate);
      }
    }
    byDepth.push(next);
    const common = next.filter((w) => ranked.includes(w));
    if (depth >= 3 && common.length > 0) {
      const answer = common[dayHash(day, depth) % common.length];
      return { start, answer, path: unwind(reachable, answer) };
    }
  }
  // No ranked summit within four rungs: the deepest ranked word found, else the start itself.
  for (let depth = byDepth.length - 1; depth >= 1; depth -= 1) {
    const common = byDepth[depth].filter((w) => ranked.includes(w));
    if (common.length > 0) {
      const answer = common[dayHash(day, 99) % common.length];
      return { start, answer, path: unwind(reachable, answer) };
    }
  }
  return { start, answer: start, path: [start] };
}
