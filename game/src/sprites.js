// GOBBLE DASH — every picture in the game is drawn here on canvas, in
// code: the turkey, the farmer, the obstacles, the oven, the Freedom
// Gate. No image files, no external assets, one autumn palette.

import { FIELD, PALETTE as P } from './config.js';

const G = FIELD.groundY;

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function circle(ctx, x, y, r, color) {
  ellipse(ctx, x, y, r, r, color);
}

function text(ctx, str, x, y, size, color, align = 'center', weight = '900') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function strokeText(ctx, str, x, y, size, fill, stroke, align = 'center') {
  ctx.font = `900 ${size}px 'Arial Black', Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineWidth = size / 7;
  ctx.strokeStyle = stroke;
  ctx.strokeText(str, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

/** A thought/speech bubble with a tail, comic style. */
export function drawBubble(ctx, x, y, w, h, label, color = P.ink) {
  ctx.fillStyle = P.white;
  ctx.strokeStyle = P.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 16);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h - 2);
  ctx.lineTo(x + 34, y + h + 18);
  ctx.lineTo(x + 52, y + h - 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, 24, color);
}

/**
 * The turkey: a plump bird with a fanned tail, a squash-and-stretch run
 * cycle (phase), long getaway legs, and a terrified eye when the farmer
 * is close. Sliding flattens it; hurt flashes it red.
 */
export function drawTurkey(ctx, x, groundY, opts = {}) {
  const phase = opts.phase || 0;
  const sliding = !!opts.sliding;
  const airborne = (opts.y || 0) > 4;
  const scared = !!opts.scared;
  const flash = !!opts.flash;
  const baseY = groundY - (opts.y || 0);
  const body = flash ? '#e88a7a' : '#a9602f';
  const bodyDark = flash ? '#c1502e' : '#7e441f';
  const cream = flash ? '#ffd9d0' : P.cream;

  ctx.save();
  ctx.translate(x, baseY);
  if (sliding) {
    ctx.scale(1.18, 0.62);
    ctx.translate(0, -34);
  }
  // Legs: two orange stilts scissoring with the run phase.
  ctx.strokeStyle = P.pumpkin;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const stride = airborne ? 14 : Math.sin(phase) * 20;
  ctx.beginPath();
  ctx.moveTo(30, -34);
  ctx.lineTo(30 + stride, sliding ? -4 : 0);
  ctx.moveTo(58, -34);
  ctx.lineTo(58 - stride, sliding ? -4 : 0);
  ctx.stroke();
  // Fanned tail: five feathers fanned behind, autumn-tipped.
  for (let i = 0; i < 5; i++) {
    const a = -0.5 + i * 0.26;
    const fx = 6 + Math.cos(a + Math.PI) * 6;
    const fy = -72 + Math.sin(a) * 10;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(a - 1.15);
    ellipse(ctx, -22, 0, 26, 10, i % 2 ? bodyDark : body);
    ellipse(ctx, -40, 0, 8, 7, P.rust);
    ctx.restore();
  }
  // Plump body with a cream breast, on a soft dark rim so the bird
  // pops off any background even shrunk to thumbnail size.
  const squash = airborne || sliding ? 1 : 1 + Math.sin(phase * 2) * 0.045;
  ctx.save();
  ctx.translate(46, -58);
  ctx.scale(1, squash);
  ellipse(ctx, 0, 3, 52, 38, 'rgba(43,28,18,0.38)');
  ellipse(ctx, 0, 0, 47, 34, body);
  ellipse(ctx, 16, 4, 30, 24, cream);
  // Wing, flapping when airborne.
  ctx.save();
  ctx.rotate(airborne ? -0.5 + Math.sin(phase * 3) * 0.3 : 0.15);
  ellipse(ctx, -4, -2, 24, 13, bodyDark);
  ctx.restore();
  ctx.restore();
  // Neck and head, stretched forward in a panic.
  ctx.strokeStyle = body;
  ctx.lineWidth = 13;
  ctx.beginPath();
  ctx.moveTo(78, -74);
  ctx.quadraticCurveTo(96, -88, 100, -100);
  ctx.stroke();
  circle(ctx, 104, -104, 17, body);
  // Wattle and snood: bright red, unmistakably a turkey.
  ellipse(ctx, 108, -90, 6, 11, P.red);
  ctx.strokeStyle = P.red;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(114, -112);
  ctx.quadraticCurveTo(124, -104, 120, -94);
  ctx.stroke();
  // Beak.
  ctx.fillStyle = P.amber;
  ctx.beginPath();
  ctx.moveTo(118, -106);
  ctx.lineTo(136, -100);
  ctx.lineTo(118, -95);
  ctx.closePath();
  ctx.fill();
  // Eye: wide and scared when the knife is near.
  circle(ctx, 107, -108, scared ? 6.5 : 5, P.white);
  circle(ctx, 109, -108, scared ? 3.4 : 2.6, P.ink);
  if (scared) {
    // Sweat drops flying off.
    ctx.fillStyle = '#9fd8e8';
    ctx.beginPath();
    ctx.ellipse(88, -124, 4, 7, 0.5, 0, Math.PI * 2);
    ctx.ellipse(128, -122, 3.5, 6, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * The farmer: overalls, a cook's apron, a chef hat he refuses to take
 * off, and the carving knife. States change his face and pose: chase
 * (grinning, knife up), search (hand shading his eyes, "?" in render),
 * windup (knife high), lunge (leaning hard), winded (bent over).
 */
export function drawFarmer(ctx, x, groundY, opts = {}) {
  const state = opts.state || 'chase';
  const phase = opts.phase || 0;
  const look = opts.lookDir || 1;
  const baseY = groundY;
  ctx.save();
  ctx.translate(x, baseY);
  const lean = state === 'lunge' ? 0.42 : state === 'windup' ? -0.12 : state === 'winded' ? 0.3 : 0.08;
  ctx.rotate(lean * 0.4);
  // Legs in boots, pumping.
  ctx.strokeStyle = '#3d4a63';
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  const stride = state === 'winded' || state === 'search' ? 4 : Math.sin(phase) * 17;
  ctx.beginPath();
  ctx.moveTo(-6, -62);
  ctx.lineTo(-6 + stride, 0);
  ctx.moveTo(16, -62);
  ctx.lineTo(16 - stride, 0);
  ctx.stroke();
  rect(ctx, -14 + stride, -8, 20, 8, P.barkDark);
  rect(ctx, 8 - stride, -8, 20, 8, P.barkDark);
  // Overalls and shirt.
  rect(ctx, -20, -118, 52, 60, '#3d4a63');
  rect(ctx, -20, -148, 52, 34, '#b8433a');
  // Apron, splashed with gravy (he insists it is gravy).
  ctx.fillStyle = P.cream;
  ctx.beginPath();
  ctx.moveTo(-12, -142);
  ctx.lineTo(26, -142);
  ctx.lineTo(30, -66);
  ctx.lineTo(-16, -66);
  ctx.closePath();
  ctx.fill();
  ellipse(ctx, 8, -96, 7, 10, '#a9713a');
  ellipse(ctx, 16, -78, 4, 5, '#a9713a');
  // Head with chef hat.
  circle(ctx, 6, -168, 21, '#e8b08a');
  rect(ctx, -15, -196, 42, 12, P.white);
  ellipse(ctx, 6, -200, 17, 12, P.white);
  // Face by state.
  ctx.fillStyle = P.ink;
  if (state === 'search') {
    circle(ctx, 6 + look * 5, -170, 3, P.ink);
    circle(ctx, 18 + look * 5, -170, 3, P.ink);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(12, -156, 6, 0.3, Math.PI - 0.6);
    ctx.stroke();
    // Hand shading his eyes, scanning.
    ctx.strokeStyle = '#e8b08a';
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(24, -140);
    ctx.lineTo(34 + look * 8, -180);
    ctx.stroke();
  } else if (state === 'winded') {
    text(ctx, '×', 0, -168, 15, P.ink);
    text(ctx, '×', 14, -168, 15, P.ink);
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(7, -152, 5, Math.PI + 0.4, -0.4);
    ctx.stroke();
  } else {
    circle(ctx, 0, -170, 3.2, P.ink);
    circle(ctx, 13, -170, 3.2, P.ink);
    // A wide, hungry grin.
    ctx.strokeStyle = P.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(7, -160, 8, 0.15, Math.PI - 0.15);
    ctx.stroke();
  }
  // The knife arm: raised in chase/windup, thrust in a lunge.
  const armAngle = state === 'windup' ? -2.2 : state === 'lunge' ? -0.5 : -1.15;
  ctx.save();
  ctx.translate(28, -138);
  ctx.rotate(armAngle);
  ctx.strokeStyle = '#b8433a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(30, 0);
  ctx.stroke();
  drawKnifeShape(ctx, 34, -4, 0.5);
  ctx.restore();
  // Free arm pumping (or clutching his side when winded).
  ctx.strokeStyle = '#b8433a';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(-18, -138);
  if (state === 'winded') ctx.lineTo(-26, -84);
  else ctx.lineTo(-30, -110 + Math.sin(phase) * 8);
  ctx.stroke();
  ctx.restore();
}

/** The carving knife itself: long blade, dark handle. Angle in radians. */
export function drawKnifeShape(ctx, x, y, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = '#d8dde2';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(44, -5);
  ctx.lineTo(52, 0);
  ctx.lineTo(44, 6);
  ctx.lineTo(0, 7);
  ctx.closePath();
  ctx.fill();
  rect(ctx, -16, -1, 17, 9, P.barkDark);
  ctx.restore();
}

/** A spinning thrown knife, drawn at its flight position. */
export function drawThrownKnife(ctx, x, y, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  ctx.fillStyle = '#d8dde2';
  ctx.beginPath();
  ctx.moveTo(-26, -4);
  ctx.lineTo(18, -6);
  ctx.lineTo(30, 0);
  ctx.lineTo(18, 6);
  ctx.lineTo(-26, 4);
  ctx.closePath();
  ctx.fill();
  rect(ctx, -40, -3, 15, 7, P.barkDark);
  ctx.restore();
}

/** One obstacle or pickup, drawn from its left edge at the ground line. */
export function drawObstacle(ctx, ob, groundY) {
  const x = ob.x;
  const g = groundY;
  switch (ob.kind) {
    case 'fence': {
      rect(ctx, x, g - 44, ob.w, 9, P.bark);
      rect(ctx, x, g - 24, ob.w, 9, P.bark);
      for (let i = 0; i < 3; i++) rect(ctx, x + 6 + i * 24, g - 56, 10, 56, P.barkDark);
      break;
    }
    case 'crate': {
      rect(ctx, x, g - 58, 58, 58, '#b3814a');
      ctx.strokeStyle = P.barkDark;
      ctx.lineWidth = 4;
      ctx.strokeRect(x + 3, g - 55, 52, 52);
      ctx.beginPath();
      ctx.moveTo(x + 4, g - 54);
      ctx.lineTo(x + 54, g - 4);
      ctx.moveTo(x + 54, g - 54);
      ctx.lineTo(x + 4, g - 4);
      ctx.stroke();
      break;
    }
    case 'trough': {
      rect(ctx, x, g - 34, ob.w, 16, '#7a5a86');
      rect(ctx, x + 6, g - 18, 10, 18, P.barkDark);
      rect(ctx, x + ob.w - 16, g - 18, 10, 18, P.barkDark);
      ellipse(ctx, x + ob.w / 2, g - 36, ob.w / 2 - 4, 6, '#5e86a8');
      break;
    }
    case 'oven': {
      // The oven: a black iron range with an open, glowing fire door,
      // a chimney pipe, and a pool of firelight on the floor.
      const glow = ctx.createRadialGradient(x + 49, g - 2, 6, x + 49, g - 2, 96);
      glow.addColorStop(0, 'rgba(255,170,60,0.5)');
      glow.addColorStop(1, 'rgba(255,170,60,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(x - 50, g - 30, 200, 34);
      rect(ctx, x + 66, g - 152, 16, 36, '#454049');
      rect(ctx, x + 60, g - 158, 28, 8, '#2e2a30');
      rect(ctx, x, g - 118, ob.w, 118, '#2e2a30');
      rect(ctx, x, g - 118, ob.w, 14, '#454049');
      circle(ctx, x + 24, g - 128 + 14, 9, '#17141a');
      circle(ctx, x + 74, g - 128 + 14, 9, '#17141a');
      const flicker = 0.75 + Math.sin(ob.x * 0.4) * 0.25;
      const grad = ctx.createRadialGradient(x + 49, g - 42, 4, x + 49, g - 42, 44);
      grad.addColorStop(0, `rgba(255,214,120,${flicker})`);
      grad.addColorStop(0.55, 'rgba(224,123,38,0.9)');
      grad.addColorStop(1, 'rgba(143,53,32,0.15)');
      ctx.fillStyle = grad;
      ctx.fillRect(x + 12, g - 82, 74, 74);
      ctx.strokeStyle = '#17141a';
      ctx.lineWidth = 5;
      ctx.strokeRect(x + 12, g - 82, 74, 74);
      ctx.fillStyle = P.amberLight;
      ctx.beginPath();
      ctx.moveTo(x + 34, g - 14);
      ctx.quadraticCurveTo(x + 49, g - 52, x + 64, g - 14);
      ctx.closePath();
      ctx.fill();
      text(ctx, 'OVEN!', x + 49, g - 96, 17, '#ffd98a');
      break;
    }
    case 'table': {
      // A kitchen table: slide under it or trip over it.
      rect(ctx, x, g - 86, ob.w, 13, '#8a5a34');
      rect(ctx, x + 8, g - 73, 10, 73, P.barkDark);
      rect(ctx, x + ob.w - 18, g - 73, 10, 73, P.barkDark);
      rect(ctx, x + 30, g - 100, 44, 14, P.cream); // a waiting platter
      ellipse(ctx, x + 52, g - 102, 24, 5, '#c9cdd4');
      break;
    }
    case 'branch': {
      // A low orchard branch at head height, from a trunk at the right.
      rect(ctx, x + ob.w - 16, g - 240, 26, 240, P.barkDark);
      ctx.strokeStyle = P.bark;
      ctx.lineWidth = 17;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(x + ob.w, g - 148);
      ctx.quadraticCurveTo(x + ob.w / 2, g - 132, x, g - 144);
      ctx.stroke();
      ellipse(ctx, x + 30, g - 152, 16, 9, P.leaf);
      ellipse(ctx, x + 66, g - 140, 14, 8, P.leafDark);
      circle(ctx, x + 44, g - 128, 8, P.red); // one low apple
      break;
    }
    case 'hay': {
      ellipse(ctx, x + ob.w / 2, g - 30, ob.w / 2, 38, '#dcab3f');
      ellipse(ctx, x + ob.w / 2, g - 48, ob.w / 3, 26, '#eec95e');
      ctx.strokeStyle = '#b98a26';
      ctx.lineWidth = 3;
      for (let i = 0; i < 5; i++) {
        ctx.beginPath();
        ctx.moveTo(x + 14 + i * 20, g - 8);
        ctx.lineTo(x + 22 + i * 20, g - 44 - (i % 2) * 14);
        ctx.stroke();
      }
      break;
    }
    case 'pumpkinpatch': {
      ellipse(ctx, x + 26, g - 18, 26, 19, P.pumpkin);
      ellipse(ctx, x + 62, g - 24, 32, 25, P.pumpkinLight);
      ellipse(ctx, x + 92, g - 14, 20, 15, P.pumpkin);
      rect(ctx, x + 58, g - 54, 7, 9, P.leafDark);
      ctx.strokeStyle = P.leaf;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 6, g - 4);
      ctx.quadraticCurveTo(x + 55, g - 22, x + 104, g - 4);
      ctx.stroke();
      break;
    }
    case 'barrel': {
      ctx.fillStyle = '#96683c';
      ctx.beginPath();
      ctx.ellipse(x + 36, g - 44, 34, 46, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = P.barkDark;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x + 4, g - 66);
      ctx.lineTo(x + 68, g - 66);
      ctx.moveTo(x + 4, g - 24);
      ctx.lineTo(x + 68, g - 24);
      ctx.stroke();
      break;
    }
    case 'hangingknife': {
      // A carving knife dangling over the counter; it drops as you near.
      // A pulsing red target on the floor says exactly where it lands.
      const drop = ob.falling || 0;
      const pulse = 0.55 + Math.sin(ob.x * 0.35) * 0.3;
      ctx.fillStyle = ob.triggered ? 'rgba(217,59,43,0.55)' : `rgba(217,59,43,${pulse * 0.5})`;
      ctx.beginPath();
      ctx.ellipse(x + 17, g - 4, 30, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#3a3f46';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 17, g - 300);
      ctx.lineTo(x + 17, g - 168 + drop);
      ctx.stroke();
      if (drop > 6) {
        // Speed streaks while it falls: the drop must read at a glance.
        ctx.strokeStyle = 'rgba(255,250,240,0.75)';
        ctx.lineWidth = 3;
        for (const dx of [-8, 14, 30]) {
          ctx.beginPath();
          ctx.moveTo(x + dx, g - 196 + drop);
          ctx.lineTo(x + dx, g - 168 + drop);
          ctx.stroke();
        }
      }
      drawKnifeShape(ctx, x - 12, g - 160 + drop, Math.PI / 2 + 0.25);
      if (!ob.triggered) {
        circle(ctx, x + 17, g - 322, 15, P.red);
        text(ctx, '!', x + 17, g - 321, 24, P.white);
      }
      break;
    }
    case 'corn': {
      const bobY = Math.sin(ob.x * 0.05) * 4;
      ctx.save();
      ctx.translate(x + 20, g - 58 + bobY);
      ctx.rotate(0.5);
      ellipse(ctx, 0, 0, 14, 30, '#f2c230');
      ctx.strokeStyle = '#c99612';
      ctx.lineWidth = 1.8;
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 6, -25);
        ctx.lineTo(i * 6, 25);
        ctx.stroke();
      }
      ctx.restore();
      ellipse(ctx, x + 10, g - 32 + bobY, 10, 20, P.leaf);
      break;
    }
    case 'pie': {
      const bobY = Math.sin(ob.x * 0.05) * 3;
      ellipse(ctx, x + 24, g - 16 + bobY, 31, 11, '#c9cdd4');
      ellipse(ctx, x + 24, g - 21 + bobY, 27, 12, '#d99a4e');
      ctx.strokeStyle = '#b57a34';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 8, g - 26 + bobY);
      ctx.lineTo(x + 40, g - 18 + bobY);
      ctx.moveTo(x + 10, g - 17 + bobY);
      ctx.lineTo(x + 38, g - 27 + bobY);
      ctx.stroke();
      break;
    }
    default:
      break;
  }
}

/** The Freedom Gate at the end of the kitchen: pardon, on a banner. */
export function drawGate(ctx, x, groundY) {
  rect(ctx, x, groundY - 300, 16, 300, P.barkDark);
  rect(ctx, x + 190, groundY - 300, 16, 300, P.barkDark);
  ctx.fillStyle = P.teal;
  ctx.beginPath();
  ctx.moveTo(x - 14, groundY - 300);
  ctx.lineTo(x + 220, groundY - 300);
  ctx.lineTo(x + 206, groundY - 244);
  ctx.lineTo(x, groundY - 244);
  ctx.closePath();
  ctx.fill();
  text(ctx, 'FREEDOM GATE', x + 103, groundY - 272, 25, P.amberLight);
  for (let i = 0; i < 6; i++) {
    circle(ctx, x + 14 + i * 36, groundY - 232, 5, i % 2 ? P.amber : P.cream);
  }
}

/** A plump heart for the HUD lives row (full or spent). */
export function drawHeart(ctx, x, y, size, full) {
  ctx.fillStyle = full ? P.red : 'rgba(247,234,210,0.25)';
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.9);
  ctx.bezierCurveTo(x - size * 1.2, y + size * 0.1, x - size * 0.55, y - size * 0.8, x, y - size * 0.15);
  ctx.bezierCurveTo(x + size * 0.55, y - size * 0.8, x + size * 1.2, y + size * 0.1, x, y + size * 0.9);
  ctx.fill();
}

export { text, strokeText, ellipse, rect, circle };
