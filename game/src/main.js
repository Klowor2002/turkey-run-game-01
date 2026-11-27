// GOBBLE DASH — boot and the one loop: input is read every frame, the
// world advances in fixed 1/60 s steps (several in a slow frame, none in
// a fast one), and the renderer paints what is there. Screens flow
// title -> play -> caught/escaped -> (R) a fresh run.
//
// ?seed=N fixes the chase pattern. ?shot=title|farm|kitchen|end stages
// a deterministic scene instead of running the loop, paints it and sets
// window.__shotReady for the screenshot harness.

import { FIELD, STEP } from './config.js';
import { createRng } from './rng.js';
import { createWorld } from './world.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : 20261127;

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const world = createWorld(createRng(seed));
const renderer = createRenderer(canvas);
const input = createInput(window);
input.attachPointer(canvas);
const audio = createAudio();

let paused = false;
let lastStatus = '';

function announce(s) {
  let msg = '';
  if (s.mode === 'title') msg = 'Gobble Dash. Press Enter to run.';
  else if (s.mode === 'play') msg = `Running. ${Math.floor(s.distanceM)} metres, score ${Math.floor(s.score)}, ${s.lives} lives.`;
  else if (s.mode === 'caught') msg = `Caught at ${Math.floor(s.distanceM)} metres. Press R to run again.`;
  else if (s.mode === 'escaped') msg = `Escaped! Pardoned at 1000 metres. Press R to run again.`;
  if (msg !== lastStatus) {
    lastStatus = msg;
    if (status) status.textContent = msg;
  }
}

function drainEvents(s) {
  for (const name of s.events) audio.play(name);
  s.events.length = 0;
}

function frameInput(edges) {
  const levels = input.levels();
  return {
    up: levels.up,
    down: levels.down,
    jumpPressed: edges.jump > 0,
    upPressed: edges.jump > 0,
  };
}

function handleEdges(edges, s) {
  if (edges.mute > 0) audio.toggleMute();
  if (edges.pause > 0 && s.mode === 'play') paused = !paused;
  if (s.mode === 'title' && (edges.confirm > 0 || edges.jump > 0)) {
    audio.unlock();
    world.startRun();
  } else if ((s.mode === 'caught' || s.mode === 'escaped')
    && (edges.restart > 0 || edges.confirm > 0 || edges.jump > 0)) {
    audio.unlock();
    world.startRun();
  }
}

// The test hook: the autopilot proof drives the real world through this.
window.__gobble = { world, STEP };

if (shot) {
  if (stageShot(world, shot)) {
    // Advance a few fixed steps so staged motion (a falling knife, the
    // search) settles into the scene, then paint the exact frame.
    if (shot !== 'title' && shot !== 'end') {
      for (let i = 0; i < 6; i++) world.step(STEP, { up: false, down: false, jumpPressed: false });
    }
    world.state.events.length = 0;
    renderer.render(world.state);
    renderer.render(world.state);
    window.__shotReady = true;
  }
} else {
  let last = performance.now();
  let acc = 0;
  function loop(now) {
    requestAnimationFrame(loop);
    let frame = (now - last) / 1000;
    last = now;
    if (frame > MAX_FRAME) frame = MAX_FRAME;
    const edges = input.takeEdges();
    handleEdges(edges, world.state);
    if (!paused) {
      acc += frame;
      const fi = frameInput(edges);
      let guard = 0;
      while (acc >= STEP && guard < 16) {
        world.step(STEP, fi);
        // A held key is a level, but a tap edge fires on one step only.
        fi.jumpPressed = false;
        fi.upPressed = false;
        acc -= STEP;
        guard += 1;
      }
    }
    drainEvents(world.state);
    announce(world.state);
    renderer.render(world.state);
    if (paused) {
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'rgba(14,47,54,0.6)';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      ctx.fillStyle = '#fffaf0';
      ctx.font = "900 54px 'Arial Black', Arial, sans-serif";
      ctx.textAlign = 'center';
      ctx.fillText('PAUSED', FIELD.width / 2, FIELD.height / 2);
    }
  }
  requestAnimationFrame(loop);
}
