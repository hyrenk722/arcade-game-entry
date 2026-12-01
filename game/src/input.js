// Emberfall: keyboard and mouse, read once per frame.
// Arrow keys or A/D slide the keeper; the mouse drags it too.
// Space or a click fires the flare; Enter or R starts and restarts.

export function createInput(canvas) {
  const keys = new Set();
  const input = {
    left: false,
    right: false,
    flareQueued: false,
    startQueued: false,
    restartQueued: false,
    mouseX: null,
    mouseDown: false,
    mouseMoveAt: 0,
    muted: false,
  };

  function markKey(code) {
    if (code === 'ArrowLeft' || code === 'KeyA') input.left = true;
    if (code === 'ArrowRight' || code === 'KeyD') input.right = true;
  }

  function clearKey(code) {
    if (code === 'ArrowLeft' || code === 'KeyA') input.left = false;
    if (code === 'ArrowRight' || code === 'KeyD') input.right = false;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    markKey(event.code);
    if (event.code === 'Space') {
      input.flareQueued = true;
      event.preventDefault();
    }
    if (event.code === 'Enter') input.startQueued = true;
    if (event.code === 'KeyR') input.restartQueued = true;
    if (event.code === 'KeyM') input.muted = !input.muted;
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    clearKey(event.code);
  });

  window.addEventListener('blur', () => {
    keys.clear();
    input.left = false;
    input.right = false;
  });

  function canvasX(clientX) {
    const rect = canvas.getBoundingClientRect();
    return ((clientX - rect.left) / rect.width) * canvas.width;
  }

  canvas.addEventListener('pointermove', (event) => {
    input.mouseX = canvasX(event.clientX);
    input.mouseMoveAt = performance.now();
  });

  canvas.addEventListener('pointerdown', (event) => {
    input.mouseX = canvasX(event.clientX);
    input.mouseMoveAt = performance.now();
    input.mouseDown = true;
    input.flareQueued = true;
    input.startQueued = true;
  });

  canvas.addEventListener('pointerup', () => {
    input.mouseDown = false;
  });

  // The frame loop calls this after reading the flags, so one press
  // is never spent twice and never leaks into the next frame.
  input.consume = function consumeInput() {
    const spent = {
      flare: input.flareQueued,
      start: input.startQueued,
      restart: input.restartQueued,
    };
    input.flareQueued = false;
    input.startQueued = false;
    input.restartQueued = false;
    return spent;
  };

  return input;
}
