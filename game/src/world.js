// GOBBLE DASH — the simulation: the turkey, the farmer's chase/search/
// lunge/winded brain, obstacles, hiding spots, projectiles, stages and
// collisions. Pure logic on a fixed step: no DOM, no drawing, no sound —
// it appends named events and popups that audio.js and render.js consume.

import {
  FARMER, FIELD, GOAL_M, HIDE_EVERY_M, SCORE, SPAWN_GAP_M, SPAWN_TABLE,
  STAGES, TURKEY, TURKEY_X, stageIndexAt,
} from './config.js';

/** Obstacle footprints (width, height) and how each is beaten. */
export const OBSTACLES = {
  fence: { w: 66, h: 56, beat: 'jump' },
  crate: { w: 58, h: 58, beat: 'jump' },
  trough: { w: 96, h: 42, beat: 'jump' },
  oven: { w: 98, h: 118, beat: 'jump', hurts: 'oven' },
  table: { w: 138, h: 86, beat: 'slide' },
  branch: { w: 120, h: 54, beat: 'slide', top: 140 },
  hay: { w: 104, h: 74, beat: 'hide' },
  pumpkinpatch: { w: 110, h: 56, beat: 'hide' },
  barrel: { w: 72, h: 88, beat: 'hide' },
  hangingknife: { w: 34, h: 150, beat: 'dodge' },
  corn: { w: 40, h: 52, beat: 'pickup' },
  pie: { w: 48, h: 30, beat: 'pickup' },
};

export function createWorld(rng) {
  const s = {
    mode: 'title', // title | play | caught | escaped
    time: 0,
    score: 0,
    distanceM: 0,
    scroll: 0,
    stage: 0,
    stageBannerT: 0,
    lives: TURKEY.lives,
    turkey: {
      y: 0, // height above the ground, px
      vy: 0,
      sliding: 0,
      hidden: null, // the hiding spot object while hidden
      invulnerable: 0,
      runPhase: 0,
      hurtFlash: 0,
    },
    farmer: {
      gap: FARMER.startGap,
      state: 'chase', // chase | search | windup | lunge | winded
      stateT: 0,
      lookDir: 1,
      throwT: 4,
      lungeT: FARMER.lungeEvery[0],
      cornerT: FARMER.cornerCutEvery,
      stingT: 0,
    },
    obstacles: [],
    knives: [], // thrown or falling carving knives
    particles: [],
    popups: [],
    events: [],
    nextSpawnM: 26,
    nextHideM: 130,
    fxT: 0,
    closePopupT: 0,
    shake: 0,
    flashRed: 0,
    closeCalls: 0,
    cornEaten: 0,
  };

  function popup(text, x, y, color, size = 30) {
    s.popups.push({ text, x, y, color, size, t: 0, life: 1.15 });
  }

  function feathers(x, y, n, color = '#f7ead2') {
    for (let i = 0; i < n; i++) {
      s.particles.push({
        x, y,
        vx: rng.range(-70, 130), vy: rng.range(-190, -30),
        t: 0, life: rng.range(0.5, 1.0), color, size: rng.range(4, 9), spin: rng.range(-6, 6),
      });
    }
  }

  function spawn(kind, x) {
    const spec = OBSTACLES[kind];
    const ob = {
      kind, x, w: spec.w, h: spec.h, beat: spec.beat,
      passed: false, hit: false, triggered: false, falling: 0,
    };
    s.obstacles.push(ob);
    return ob;
  }

  function farmerX() {
    return TURKEY_X - s.farmer.gap;
  }

  /** Running dust at both pairs of feet, and steam off the oven in the
   *  kitchen: the chase should look fast and the kitchen should breathe. */
  function fxStep(dt) {
    s.fxT -= dt;
    if (s.closePopupT > 0) s.closePopupT -= dt;
    if (s.fxT > 0 || s.turkey.hidden) return;
    s.fxT = 0.13;
    s.particles.push({
      x: farmerX() + 4, y: FIELD.groundY - 4,
      vx: rng.range(-95, -45), vy: rng.range(-64, -18),
      t: 0, life: rng.range(0.35, 0.6), color: '#d8c49a',
      size: rng.range(6, 11), spin: 0, kind: 'dust', grav: 40,
    });
    s.particles.push({
      x: TURKEY_X + 8, y: FIELD.groundY - 3,
      vx: rng.range(-80, -40), vy: rng.range(-46, -12),
      t: 0, life: rng.range(0.3, 0.5), color: '#e5d3a8',
      size: rng.range(4, 8), spin: 0, kind: 'dust', grav: 40,
    });
    if (s.stage === 2) {
      for (const ob of s.obstacles) {
        if (ob.kind === 'oven' && ob.x > -80 && ob.x < FIELD.width) {
          s.particles.push({
            x: ob.x + rng.range(30, 68), y: FIELD.groundY - 124,
            vx: rng.range(-8, 8), vy: rng.range(-88, -58),
            t: 0, life: rng.range(0.7, 1.1), color: '#efe9da',
            size: rng.range(7, 12), spin: 0, kind: 'steam', grav: -50,
          });
        }
      }
    }
  }

  function startRun() {
    s.mode = 'play';
    s.time = 0;
    s.score = 0;
    s.distanceM = 0;
    s.scroll = 0;
    s.stage = 0;
    s.stageBannerT = 2.2;
    s.lives = TURKEY.lives;
    s.turkey.y = 0;
    s.turkey.vy = 0;
    s.turkey.sliding = 0;
    s.turkey.hidden = null;
    s.turkey.invulnerable = 0;
    s.turkey.hurtFlash = 0;
    s.farmer.gap = FARMER.startGap;
    s.farmer.state = 'chase';
    s.farmer.stateT = 0;
    s.farmer.throwT = 4;
    s.farmer.lungeT = FARMER.lungeEvery[0];
    s.farmer.cornerT = FARMER.cornerCutEvery;
    s.obstacles.length = 0;
    s.knives.length = 0;
    s.particles.length = 0;
    s.popups.length = 0;
    s.nextSpawnM = 26;
    s.nextHideM = 130;
    s.shake = 0;
    s.flashRed = 0;
    s.closeCalls = 0;
    s.cornEaten = 0;
    s.events.push('gobble', 'stage');
    popup('RUN, TURKEY, RUN!', TURKEY_X + 60, 300, '#fffaf0', 40);
  }

  function endRun(escaped) {
    s.mode = escaped ? 'escaped' : 'caught';
    if (escaped) {
      s.score += SCORE.escapeBonus;
      s.events.push('fanfare');
      for (let i = 0; i < 46; i++) {
        s.particles.push({
          x: rng.range(120, 1160), y: rng.range(-30, 240),
          vx: rng.range(-30, 30), vy: rng.range(30, 130),
          t: 0, life: rng.range(1.2, 2.4),
          color: rng.pick(['#f2a93b', '#c1502e', '#e07b26', '#7a8c2f', '#f7ead2']),
          size: rng.range(5, 10), spin: rng.range(-8, 8),
        });
      }
    } else {
      s.events.push('trombone');
      feathers(TURKEY_X, FIELD.groundY - 60, 14);
    }
  }

  function hurt(kind) {
    const t = s.turkey;
    if (t.invulnerable > 0 || s.mode !== 'play') return;
    t.invulnerable = TURKEY.invulnerableSeconds;
    t.hurtFlash = 0.35;
    s.shake = 0.32;
    feathers(TURKEY_X + 20, FIELD.groundY - t.y - 55, 9);
    if (kind === 'knife') {
      s.lives -= 1;
      s.farmer.gap = Math.max(60, s.farmer.gap - FARMER.knifeHitLoss);
      s.flashRed = 0.32;
      popup('NICKED!', TURKEY_X + 30, 330, '#d93b2b', 34);
      s.events.push('squawk', 'knife');
    } else if (kind === 'oven') {
      s.lives -= 1;
      s.farmer.gap = Math.max(60, s.farmer.gap - FARMER.ovenHitLoss);
      s.flashRed = 0.4;
      popup('SINGED!', TURKEY_X + 30, 330, '#d93b2b', 34);
      s.events.push('squawk', 'oven');
    } else {
      s.farmer.gap = Math.max(48, s.farmer.gap - FARMER.tripLoss);
      s.flashRed = Math.max(s.flashRed, 0.18);
      popup('TRIPPED!', TURKEY_X + 30, 330, '#c1502e', 32);
      s.events.push('thud');
    }
    if (s.lives <= 0) {
      s.farmer.gap = FARMER.catchGap;
    }
  }

  function enterHide(spot) {
    const t = s.turkey;
    t.hidden = spot;
    t.sliding = 0;
    s.farmer.state = 'search';
    s.farmer.stateT = 2.4; // seconds he spends searching before giving up
    s.farmer.lookDir = 1;
    popup('HIDDEN…', TURKEY_X + 10, 350, '#f7ead2', 26);
    s.events.push('slide');
  }

  function exitHideSpotted() {
    const t = s.turkey;
    t.hidden = null;
    s.farmer.state = 'chase';
    s.farmer.gap = Math.max(52, s.farmer.gap - FARMER.spottedLoss);
    t.invulnerable = Math.max(t.invulnerable, 0.8);
    popup('SPOTTED!', TURKEY_X + 40, 320, '#d93b2b', 38);
    s.events.push('spotted');
    feathers(TURKEY_X, FIELD.groundY - 60, 6);
  }

  function closeCall(spot) {
    const t = s.turkey;
    t.hidden = null;
    spot.passed = true;
    s.closeCalls += 1;
    s.score += SCORE.closeCall;
    s.farmer.state = 'winded';
    s.farmer.stateT = FARMER.windedSeconds + 0.5;
    s.farmer.gap = FARMER.closeCallGap;
    popup('CLOSE CALL! +500', TURKEY_X + 90, 300, '#ffd98a', 38);
    s.events.push('closecall');
    feathers(TURKEY_X + 10, FIELD.groundY - 70, 5, '#ffd98a');
  }

  function stepFarmer(dt, stage) {
    const f = s.farmer;
    f.stateT -= dt;
    if (f.state === 'search') {
      // He creeps forward, looking left and right, "?" overhead. When
      // the search timer runs out he gives up and stomps past the spot:
      // the turkey has out-waited him — a close call.
      f.gap -= FARMER.searchSpeed * dt;
      f.lookDir = Math.sin(s.time * 2.4) > 0 ? 1 : -1;
      const spot = s.turkey.hidden;
      if (spot && f.stateT <= 0) closeCall(spot);
      else if (!spot) f.state = 'chase';
      return;
    }
    if (f.state === 'winded') {
      f.gap = Math.min(FARMER.maxGap, f.gap + 150 * dt);
      if (f.stateT <= 0) f.state = 'chase';
      return;
    }
    if (f.state === 'windup') {
      if (f.stateT <= 0) {
        f.state = 'lunge';
        f.stateT = FARMER.lungeDash;
        s.events.push('knife');
      }
      return;
    }
    if (f.state === 'lunge') {
      f.gap -= 300 * dt;
      if (f.stateT <= 0) {
        // The lunge lands only if the turkey is on the ground in reach.
        if (s.turkey.y < 26 && !s.turkey.hidden) {
          f.gap = Math.max(52, f.gap - FARMER.lungeLoss + 300 * FARMER.lungeDash);
          popup('HE LUNGED!', TURKEY_X - 60, 300, '#d93b2b', 30);
          s.events.push('squawk');
          s.shake = Math.max(s.shake, 0.22);
        } else {
          popup('MISSED!', farmerX() + 90, 330, '#ffd98a', 30);
        }
        f.state = 'winded';
        f.stateT = FARMER.windedSeconds;
      }
      return;
    }
    // chase: the steady pressure of the whole game.
    f.gap -= stage.pressure * dt;
    if (FARMER.lungeEvery[s.stage] > 0) {
      f.lungeT -= dt;
      if (f.lungeT <= 0) {
        f.state = 'windup';
        f.stateT = FARMER.lungeWindup;
        f.lungeT = FARMER.lungeEvery[s.stage] * rng.range(0.85, 1.2);
      }
    }
    if (s.stage === 2) {
      // In the kitchen he cuts corners: short bursts that squeeze the gap.
      f.cornerT -= dt;
      if (f.cornerT <= 0) {
        f.gap = Math.max(52, f.gap - FARMER.cornerCutLoss);
        f.cornerT = FARMER.cornerCutEvery * rng.range(0.8, 1.25);
        popup('HE CUTS THE CORNER!', farmerX() + 170, 260, '#e07b26', 26);
        s.events.push('sting');
      }
    }
    if (FARMER.throwEvery[s.stage] > 0) {
      f.throwT -= dt;
      if (f.throwT <= 0 && f.gap > 120) {
        f.throwT = FARMER.throwEvery[s.stage] * rng.range(0.85, 1.25);
        s.knives.push({
          x: farmerX() + 78, y: FIELD.groundY - 128,
          vx: 640, vy: -260, spin: 0, thrown: true, dead: false,
        });
        s.events.push('knife');
      }
    }
    // A rising sting as he closes in, never more than every 1.6 s.
    f.stingT -= dt;
    if (f.gap < 140 && f.stingT <= 0) {
      f.stingT = 1.6;
      s.events.push('sting');
    }
  }

  function step(dt, input) {
    s.time += dt;
    const t = s.turkey;
    // Particles and popups always drift, on every screen.
    for (const p of s.particles) {
      p.t += dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.grav ?? 260) * dt;
    }
    s.particles = s.particles.filter((p) => p.t < p.life);
    for (const p of s.popups) {
      p.t += dt;
      p.y -= 34 * dt;
    }
    s.popups = s.popups.filter((p) => p.t < p.life);
    if (s.shake > 0) s.shake -= dt;
    if (s.flashRed > 0) s.flashRed -= dt;
    if (s.mode !== 'play') return;

    const stage = STAGES[s.stage];
    fxStep(dt);
    if (t.invulnerable > 0) t.invulnerable -= dt;
    if (t.hurtFlash > 0) t.hurtFlash -= dt;
    if (s.stageBannerT > 0) s.stageBannerT -= dt;
    t.runPhase += dt * (s.turkey.hidden ? 0 : 11);

    const speed = t.hidden ? 0 : stage.speed;
    if (!t.hidden) {
      s.scroll += speed * dt;
      const before = s.distanceM;
      s.distanceM += speed * dt * stage.metres;
      s.score += (s.distanceM - before) * SCORE.perMetre;
      const idx = stageIndexAt(s.distanceM);
      if (idx !== s.stage) {
        s.stage = idx;
        s.stageBannerT = 2.4;
        s.events.push('stage');
        popup(STAGES[idx].name + '!', 640, 210, '#fffaf0', 44);
      }
      if (s.distanceM >= GOAL_M) {
        s.distanceM = GOAL_M;
        endRun(true);
        return;
      }
    }

    // --- the turkey's own verbs -------------------------------------
    if (t.hidden) {
      if (input.jumpPressed || input.up) exitHideSpotted();
    } else {
      if ((input.jumpPressed || input.upPressed) && t.y <= 0.01) {
        // Crouching beside a hiding spot hides instead of jumping.
        const spot = s.obstacles.find((o) => o.beat === 'hide' && !o.passed
          && Math.abs(o.x + o.w / 2 - TURKEY_X) < 78);
        if (input.down && spot) enterHide(spot);
        else {
          t.vy = TURKEY.jumpVelocity;
          t.y = 0.01;
          t.sliding = 0;
          s.events.push('jump');
        }
      }
      if (t.y > 0.01 || t.vy !== 0) {
        t.vy -= TURKEY.gravity * dt;
        t.y += t.vy * dt;
        if (t.y <= 0) {
          t.y = 0;
          t.vy = 0;
        }
      }
      if (input.down && t.y <= 0.01) {
        const spot = s.obstacles.find((o) => o.beat === 'hide' && !o.passed
          && Math.abs(o.x + o.w / 2 - TURKEY_X) < 78);
        if (spot && !input.jumpPressed) enterHide(spot);
        else {
          if (t.sliding <= 0) s.events.push('slide');
          t.sliding = TURKEY.slideSeconds;
        }
      }
      if (t.sliding > 0) t.sliding -= dt;
    }

    // --- spawning -----------------------------------------------------
    if (!t.hidden) {
      if (s.distanceM >= s.nextHideM) {
        s.nextHideM = s.distanceM + rng.range(HIDE_EVERY_M.min, HIDE_EVERY_M.max);
        spawn(s.stage === 0 ? rng.pick(['hay', 'pumpkinpatch']) : 'barrel', 1330);
        s.nextSpawnM = Math.max(s.nextSpawnM, s.distanceM + 20);
      } else if (s.distanceM >= s.nextSpawnM) {
        s.nextSpawnM = s.distanceM + rng.range(SPAWN_GAP_M.min, SPAWN_GAP_M.max);
        spawn(rng.pick(SPAWN_TABLE[s.stage]), 1330);
      }
    }

    // --- obstacles scroll, collide, and are scored --------------------
    const turkeyH = t.sliding > 0 ? TURKEY.slideHeight : TURKEY.standHeight;
    const turkeyTop = FIELD.groundY - t.y - turkeyH;
    const turkeyBottom = FIELD.groundY - t.y;
    for (const ob of s.obstacles) {
      ob.x -= speed * dt;
      if (ob.kind === 'hangingknife' && !ob.triggered && ob.x < TURKEY_X + 150) {
        ob.triggered = true;
        s.events.push('knife');
      }
      if (ob.triggered && ob.falling < 170) ob.falling = Math.min(170, ob.falling + 620 * dt);
      if (ob.passed || t.hidden) continue;
      const overlapX = TURKEY_X + TURKEY.width > ob.x + 8 && TURKEY_X < ob.x + ob.w - 8;
      if (!overlapX) {
        if (!ob.passed && ob.x + ob.w < TURKEY_X - 6) {
          ob.passed = true;
          if (ob.beat === 'jump' || ob.beat === 'slide' || ob.beat === 'dodge') {
            s.score += SCORE.passObstacle;
            s.farmer.gap = Math.min(FARMER.maxGap, s.farmer.gap + FARMER.passGain);
            // Clearing an obstacle with the knife right behind you is
            // the game's heartbeat: name it, so the player feels it.
            if (s.farmer.gap < 175 && s.closePopupT <= 0) {
              s.closePopupT = 2.6;
              popup('TOO CLOSE!', TURKEY_X + 70, 268, '#ff9a86', 30);
              s.events.push('sting');
            }
          }
        }
        continue;
      }
      if (ob.beat === 'pickup') {
        const midY = FIELD.groundY - (ob.kind === 'corn' ? 60 : 26);
        if (Math.abs(turkeyBottom - 40 - midY) < 92) {
          ob.passed = true;
          if (ob.kind === 'corn') {
            s.score += SCORE.corn;
            s.cornEaten += 1;
            s.farmer.gap = Math.min(FARMER.maxGap, s.farmer.gap + FARMER.cornGain);
            popup('+50 CORN!', TURKEY_X + 40, 350, '#ffd98a', 26);
            s.events.push('chime');
          } else {
            s.score += SCORE.pie;
            s.farmer.gap = Math.min(FARMER.maxGap, s.farmer.gap + FARMER.pieGain);
            popup('+150 PIE POWER!', TURKEY_X + 40, 350, '#ffd98a', 26);
            s.events.push('pie');
          }
          feathers(TURKEY_X + 40, FIELD.groundY - 70, 3, '#ffd98a');
        }
        continue;
      }
      if (ob.beat === 'hide') continue; // hiding spots never hurt
      if (ob.beat === 'jump') {
        const obTop = FIELD.groundY - ob.h;
        if (turkeyBottom > obTop + 10) {
          ob.passed = true;
          hurt(ob.hurts || 'trip');
        }
      } else if (ob.beat === 'slide') {
        const obTop = FIELD.groundY - (ob.top || ob.h) - (ob.top ? 0 : 0);
        const obBottom = ob.top ? FIELD.groundY - ob.top + ob.h : FIELD.groundY;
        const headHit = turkeyTop < obBottom - 6 && turkeyBottom > obTop + 6;
        if (headHit && t.sliding <= 0) {
          ob.passed = true;
          hurt('trip');
        } else if (headHit && ob.kind === 'branch') {
          ob.passed = true;
          hurt('trip');
        }
      } else if (ob.beat === 'dodge' && ob.triggered && ob.falling >= 165) {
        if (Math.abs(TURKEY_X + 40 - (ob.x + ob.w / 2)) < 44 && t.y < 30) {
          ob.passed = true;
          hurt('knife');
        }
      }
    }
    s.obstacles = s.obstacles.filter((o) => o.x + o.w > -80);

    // --- knives in the air ---------------------------------------------
    for (const k of s.knives) {
      k.x += (k.vx - speed) * dt;
      k.y += k.vy * dt;
      k.vy += 900 * dt;
      k.spin += 14 * dt;
      if (k.y > FIELD.groundY - 8) {
        k.y = FIELD.groundY - 8;
        k.dead = true;
      }
      if (!k.dead && !t.hidden && t.invulnerable <= 0) {
        const cx = TURKEY_X + TURKEY.width / 2;
        const cy = FIELD.groundY - t.y - turkeyH / 2;
        if (Math.abs(k.x - cx) < 44 && Math.abs(k.y - cy) < turkeyH / 2 + 8) {
          k.dead = true;
          hurt('knife');
        }
      }
    }
    s.knives = s.knives.filter((k) => !k.dead && k.x < 1420);

    // --- the farmer -----------------------------------------------------
    stepFarmer(dt, stage);
    // A lunge never catches mid-dash: it resolves as a hit or a miss in
    // stepFarmer, and only the steady chase can close the final gap.
    const lunging = s.farmer.state === 'lunge' || s.farmer.state === 'windup';
    if (s.farmer.gap <= FARMER.catchGap && !t.hidden && !lunging) {
      s.farmer.gap = FARMER.catchGap;
      endRun(false);
    } else if (s.lives <= 0) {
      endRun(false);
    }
  }

  return {
    state: s,
    startRun,
    step,
    spawn,
    farmerX,
    /** Test/autopilot hook: force an ending through the real rules. */
    endRun,
  };
}
