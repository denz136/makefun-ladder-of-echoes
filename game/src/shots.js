// The screenshot scenes behind ?shot=help|play|end: each stages the real game (the day's ladder,
// real rungs from its own solution path), paints it twice and sets window.__shotReady, so a
// headless browser screenshots frames the game itself drew.

import { SCREEN_CLIMB, SCREEN_HELP, SCREEN_SUMMIT } from './render.js';

export async function stageShot(name, game) {
  if (name === 'help' || name === 'start') return { screen: SCREEN_HELP, state: game.helpState() };
  game.freshPlayState();
  if (name === 'play') {
    for (const word of game.demoWords().slice(0, 3)) game.playWord(word);
    game.requestHint(0);
    return { screen: SCREEN_CLIMB, state: game.playState() };
  }
  if (name === 'end') {
    for (const word of game.demoWords()) game.playWord(word);
    game.playWord(game.answerWord());
    game.finish();
    return { screen: SCREEN_SUMMIT, state: game.endState() };
  }
  return { screen: SCREEN_HELP, state: game.helpState() };
}
