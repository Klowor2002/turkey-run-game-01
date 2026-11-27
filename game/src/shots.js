// GOBBLE DASH — the deterministic screenshot states. ?shot=title|farm|
// kitchen|end (with a fixed seed) stages one exact scene from the real
// simulation state, so every screenshot is a true render of this game's
// own code — the same world, sprites and HUD the player sees.

import { FIELD, TURKEY_X } from './config.js';

/** Place one obstacle of a kind at an exact screen x in a staged scene. */
function place(world, kind, x) {
  const ob = world.spawn(kind, x);
  ob.passed = false;
  return ob;
}

/** The cover: the title screen, staged by main.js (mode stays title). */
export function stageTitle(world) {
  world.state.mode = 'title';
  world.state.time = 1.2;
}

/** Stage 1 in full flight: turkey mid-jump over a fence, farmer close. */
export function stageFarm(world) {
  const s = world.state;
  world.startRun();
  s.events.length = 0;
  s.popups.length = 0;
  s.distanceM = 128;
  s.score = 940;
  s.scroll = 2600;
  s.stage = 0;
  s.stageBannerT = 0;
  s.turkey.y = 86;
  s.turkey.vy = 120;
  s.turkey.runPhase = 4.2;
  s.farmer.gap = 176;
  s.farmer.state = 'chase';
  place(world, 'fence', TURKEY_X - 6);
  place(world, 'corn', 760);
  place(world, 'corn', 830);
  place(world, 'hay', 1010);
  place(world, 'crate', 1150);
  s.popups.push({ text: 'GOBBLE GOBBLE!', x: 300, y: 300, color: '#fffaf0', size: 30, t: 0.2, life: 9 });
  s.mode = 'play';
}

/** Stage 3: hidden in a barrel while the farmer searches, knife falling. */
export function stageKitchen(world) {
  const s = world.state;
  world.startRun();
  s.events.length = 0;
  s.popups.length = 0;
  s.distanceM = 742;
  s.score = 7350;
  s.scroll = 16400;
  s.stage = 2;
  s.stageBannerT = 0;
  s.lives = 2;
  const barrel = place(world, 'barrel', TURKEY_X - 34);
  s.turkey.hidden = barrel;
  s.farmer.state = 'search';
  s.farmer.stateT = 2.4;
  s.farmer.gap = 208;
  s.farmer.lookDir = -1;
  const knife = place(world, 'hangingknife', 700);
  knife.triggered = true;
  knife.falling = 30;
  place(world, 'table', 830);
  place(world, 'oven', 1096);
  s.knives.push({ x: 585, y: FIELD.groundY - 210, vx: 0, vy: 0, spin: 2.2, thrown: true, dead: false });
  s.popups.push({ text: 'WHERE\'S THAT TURKEY?', x: 300, y: 268, color: '#fffaf0', size: 27, t: 0.2, life: 9 });
  s.mode = 'play';
}

/** The escaped ending: through the Freedom Gate, pardoned. */
export function stageEscaped(world) {
  const s = world.state;
  world.startRun();
  s.events.length = 0;
  s.popups.length = 0;
  s.distanceM = 1000;
  s.score = 12480;
  s.scroll = 22100;
  s.stage = 2;
  s.stageBannerT = 0;
  s.cornEaten = 14;
  s.closeCalls = 3;
  s.farmer.gap = 420;
  world.endRun(true);
  // Spread the pardon confetti through the lower frame, around the
  // turkey and the gate, instead of leaving it all at the top.
  s.particles.forEach((p, i) => {
    p.y = 470 + ((i * 53) % 190);
    p.x = 90 + ((i * 197) % 1100);
    p.size *= 1.7;
  });
  s.events.length = 0;
  s.mode = 'escaped';
}

/** Stage a named scene; returns false for an unknown name. */
export function stageShot(world, name) {
  if (name === 'title') stageTitle(world);
  else if (name === 'farm') stageFarm(world);
  else if (name === 'kitchen') stageKitchen(world);
  else if (name === 'end') stageEscaped(world);
  else return false;
  return true;
}
