// GOBBLE DASH — every tuning number, the autumn palette and the stage
// definitions live in this one file, defined before anything renders.
// The playfield is a fixed 1280x720 logical area; the renderer scales it
// to the window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 618, hudH: 54 };

/** The simulation's fixed step, in seconds: 60 updates a second. */
export const STEP = 1 / 60;

/** Where the turkey runs on screen; the world scrolls past it. */
export const TURKEY_X = 430;

/** The whole escape, in metres: cross the Freedom Gate at the goal. */
export const GOAL_M = 1000;

/** One coherent autumn palette for every stage, screen and sprite. */
export const PALETTE = {
  amber: '#f2a93b',
  amberLight: '#ffd98a',
  rust: '#c1502e',
  rustDark: '#8f3520',
  pumpkin: '#e07b26',
  pumpkinLight: '#f6a94c',
  cream: '#f7ead2',
  creamDark: '#e8d3ac',
  teal: '#17454d',
  tealDeep: '#0e2f36',
  tealLight: '#2e6b74',
  leaf: '#7a8c2f',
  leafDark: '#55661f',
  bark: '#6b4630',
  barkDark: '#4a2e1f',
  skyDawn: '#f7c873',
  skyDusk: '#e88a4e',
  night: '#58406b',
  red: '#d93b2b',
  white: '#fffaf0',
  ink: '#2b1c12',
};

/** The turkey's body, jump arc and stumble rules. */
export const TURKEY = {
  width: 86,
  standHeight: 98,
  slideHeight: 50,
  jumpVelocity: 980,
  gravity: 2350,
  slideSeconds: 0.62,
  invulnerableSeconds: 1.4,
  lives: 3,
};

/** The farmer: the gap between his knife and the turkey's tail is the game. */
export const FARMER = {
  startGap: 305,
  catchGap: 26,
  maxGap: 560,
  tripLoss: 82,
  knifeHitLoss: 62,
  ovenHitLoss: 74,
  spottedLoss: 88,
  cornGain: 24,
  pieGain: 44,
  passGain: 16,
  closeCallScore: 500,
  closeCallGap: 435,
  searchSpeed: 58,
  lungeEvery: [11, 9.5, 7.5],
  lungeWindup: 0.55,
  lungeDash: 0.34,
  lungeLoss: 58,
  windedSeconds: 1.5,
  throwEvery: [0, 3.6, 3.1],
  cornerCutEvery: 7.5,
  cornerCutLoss: 34,
};

/**
 * The three stages, farmyard to kitchen. speed is the scroll speed in
 * px/s, metres converts scroll pixels to the distance counter, pressure
 * is how fast the farmer closes the gap while the turkey runs clean.
 */
export const STAGES = [
  {
    id: 'farmyard',
    name: 'STAGE 1 · FARMYARD',
    short: 'FARMYARD',
    fromM: 0,
    speed: 302,
    metres: 0.046,
    pressure: 3.9,
    sky: ['#f9d488', '#f2a93b', '#e07b26'],
    ground: '#a9713a',
    groundDark: '#8a5727',
    far: '#d98e4a',
    near: '#b06a34',
  },
  {
    id: 'barnyard',
    name: 'STAGE 2 · BARNYARD',
    short: 'BARNYARD',
    fromM: 334,
    speed: 336,
    metres: 0.046,
    pressure: 5.5,
    sky: ['#e88a4e', '#c1502e', '#7a3b4d'],
    ground: '#96603a',
    groundDark: '#74461f',
    far: '#a85a38',
    near: '#84482a',
  },
  {
    id: 'kitchen',
    name: 'STAGE 3 · THE KITCHEN',
    short: 'KITCHEN',
    fromM: 667,
    speed: 372,
    metres: 0.046,
    pressure: 7.1,
    sky: ['#58406b', '#7a4a52', '#a85a3c'],
    ground: '#8a6a4e',
    groundDark: '#6e5138',
    far: '#5e4258',
    near: '#4a3049',
  },
];

/** Which stage a distance belongs to (0, 1 or 2). */
export function stageIndexAt(distanceM) {
  if (distanceM >= STAGES[2].fromM) return 2;
  if (distanceM >= STAGES[1].fromM) return 1;
  return 0;
}

/** Obstacle kinds each stage may spawn, weighted by repetition. */
export const SPAWN_TABLE = [
  ['fence', 'crate', 'fence', 'hay', 'corn', 'branch', 'pumpkinpatch', 'corn'],
  ['crate', 'trough', 'barrel', 'corn', 'branch', 'fence', 'pie', 'trough'],
  ['table', 'oven', 'table', 'barrel', 'hangingknife', 'pie', 'oven', 'corn'],
];

/** Metres between spawns, and between guaranteed hiding spots. */
export const SPAWN_GAP_M = { min: 34, max: 58 };
export const HIDE_EVERY_M = { min: 118, max: 168 };

/** Score values: running pays a little, daring pays a lot. */
export const SCORE = {
  perMetre: 2,
  passObstacle: 25,
  corn: 50,
  pie: 150,
  closeCall: 500,
  escapeBonus: 1000,
};
