// GOBBLE DASH — keyboard, mouse and touch input. Held keys are read as
// levels; taps (jump, confirm, restart, pause, mute) are queued as edges
// and consumed once by the loop, so a press is never lost or doubled.
//
//   Jump / start : ArrowUp, W, Space, click, tap
//   Slide / hide : ArrowDown, S (crouch in a hiding spot to hide)
//   Restart      : R or Enter on an end screen
//   Pause        : P or Esc        Mute: M

export function createInput(target) {
  const held = { up: false, down: false };
  const edges = { jump: 0, confirm: 0, restart: 0, pause: 0, mute: 0 };

  function press(code) {
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') {
      if (!held.up) edges.jump += 1;
      held.up = true;
      return true;
    }
    if (code === 'ArrowDown' || code === 'KeyS') {
      held.down = true;
      return true;
    }
    if (code === 'Enter') edges.confirm += 1;
    else if (code === 'KeyR') edges.restart += 1;
    else if (code === 'KeyP' || code === 'Escape') edges.pause += 1;
    else if (code === 'KeyM') edges.mute += 1;
    return false;
  }

  function release(code) {
    if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') held.up = false;
    if (code === 'ArrowDown' || code === 'KeyS') held.down = false;
  }

  target.addEventListener('keydown', (event) => {
    if (press(event.code)) event.preventDefault();
  });
  target.addEventListener('keyup', (event) => release(event.code));
  target.addEventListener('blur', () => {
    held.up = false;
    held.down = false;
  });

  // The mouse is a one-button controller: a press jumps (or confirms on
  // a menu), a held press low over the canvas slides. Touch mirrors it.
  function pointer(down, clientY, height) {
    if (!down) {
      held.up = false;
      held.down = false;
      return;
    }
    if (clientY > height * 0.72) {
      held.down = true;
    } else {
      if (!held.up) edges.jump += 1;
      held.up = true;
      edges.confirm += 1;
    }
  }

  return {
    attachPointer(canvas) {
      canvas.addEventListener('pointerdown', (event) => {
        pointer(true, event.clientY, canvas.clientHeight || 1);
      });
      canvas.addEventListener('pointerup', () => pointer(false, 0, 1));
      canvas.addEventListener('pointercancel', () => pointer(false, 0, 1));
    },
    /** The level snapshot the world reads each fixed step. */
    levels() {
      return { up: held.up, down: held.down };
    },
    /** Take (and clear) the queued tap edges for this frame. */
    takeEdges() {
      const taken = { ...edges };
      edges.jump = 0;
      edges.confirm = 0;
      edges.restart = 0;
      edges.pause = 0;
      edges.mute = 0;
      return taken;
    },
  };
}
