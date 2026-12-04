// Every tuning number, colour and constant in one place. The game never depends on screen size:
// the renderer scales a fixed 1280x720 stage to the window.

export const STAGE = { width: 1280, height: 720 };

export const LADDER = { length: 5, maxRung: 7, hintCost: 3 };

/** Points a rung pays, by the number of letters that changed from the rung below. */
export const CLIMB_POINTS = [4, 3, 2];

export const PALETTE = {
  backdrop: '#101319',
  panel: '#1b2130',
  panelEdge: '#2c3550',
  rung: '#242c40',
  rungActive: '#2f3a58',
  gold: '#f2c94c',
  text: '#eef1f5',
  muted: '#93a0b8',
  good: '#5fd08a',
  bad: '#e5534b',
  letter: '#cfe0ff',
};

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';

/** localStorage key for the best height ever reached, in this browser only. */
export const BEST_KEY = 'ladder-of-echoes-best';
