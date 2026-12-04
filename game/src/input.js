// Keyboard wiring: one input object the boot loop reads each frame. Letters and Backspace type a
// word, Enter places it (or starts the climb from the how-to-play screen), H spends a hint on the
// letter the cursor marks, 1-5 ask for a hint on that position, Space or R restarts.

export const KEY_ENTER = 'Enter';
export const KEY_BACK = 'Backspace';

/** The keyboard state, updated in place; the game reads `confirm`, `hintRequest` and `again`. */
export function createInput(target, wordLength) {
  const state = { typed: '', hintPosition: 0, confirm: false, hintRequest: -1, again: false };
  target.addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.code === 'Enter') {
      state.confirm = true;
      event.preventDefault();
    } else if (event.code === 'Backspace') {
      state.typed = state.typed.slice(0, -1);
      event.preventDefault();
    } else if (event.code === 'KeyH') {
      state.hintRequest = state.hintPosition;
      event.preventDefault();
    } else if (event.code.startsWith('Digit')) {
      const n = Number(event.code.slice(5));
      if (n >= 1 && n <= wordLength) {
        state.hintRequest = n - 1;
        event.preventDefault();
      }
    } else if (event.code === 'KeyR' || event.code === 'Space') {
      state.again = true;
      event.preventDefault();
    } else if (event.code.startsWith('Key')) {
      const letter = event.code.slice(3).toLowerCase();
      if (state.typed.length < wordLength) state.typed += letter;
    }
  });
  return state;
}
