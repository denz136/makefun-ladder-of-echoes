// The word lists, loaded once from the plain text files under game/data/ (one lowercase word per
// whitespace-separated run): `answers` is the rank-ordered list of common five-letter words,
// `all` the whole dictionary of five-letter words the judge accepts as a rung.

export const WORD_LENGTH = 5;

export async function loadWords() {
  const [rankedText, allText] = await Promise.all([fetchText('data/answers-ranked.txt'), fetchText('data/answers.txt')]);
  const ranked = rankedText.trim().split(/\s+/).filter((w) => w.length === WORD_LENGTH);
  const dictionary = new Set(allText.trim().split(/\s+/).filter((w) => w.length === WORD_LENGTH));
  for (const w of ranked) dictionary.add(w);
  return { ranked, dictionary };
}

async function fetchText(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`missing word list: ${path}`);
  return (await response.text()).trim();
}

/** True when `word` changes exactly one letter of `from`. */
export function isOneLetterApart(word, from) {
  let diff = 0;
  for (let i = 0; i < WORD_LENGTH; i += 1) if (word[i] !== from[i]) diff += 1;
  return diff === 1;
}

/** How many different letters `word` shares with `target`: the echo count the player sees. */
export function echoCount(word, target) {
  let shared = 0;
  for (const ch of new Set(word)) if (target.includes(ch)) shared += 1;
  return shared;
}
