'use strict';

const GAME_CONFIG = {
  id: 'G0562',
  title: 'Nautilus Inclinometer',
  width: 960,
  height: 540,
};

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = GAME_CONFIG.width;
canvas.height = GAME_CONFIG.height;

let lastTimestamp = 0;

/**
 * Update game state for the current frame.
 * @param {number} dt - Elapsed time in seconds since the previous frame.
 */
function update(dt) {
  // Game simulation logic will be implemented in later phases.
  void dt;
}

/**
 * Render the current frame to the 2D canvas.
 */
function render() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Placeholder background
  ctx.fillStyle = '#0b1e2d';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Starter title readout confirming canvas + JS connection
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = '#52d1dc';
  ctx.font = 'bold 34px system-ui, sans-serif';
  ctx.fillText(GAME_CONFIG.title, canvas.width / 2, canvas.height / 2 - 20);

  ctx.fillStyle = '#9ec5d6';
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillText(
    `Game ID: ${GAME_CONFIG.id} — Project Scaffold Ready`,
    canvas.width / 2,
    canvas.height / 2 + 22
  );
}

/**
 * Main requestAnimationFrame loop.
 * @param {number} timestamp
 */
function gameLoop(timestamp) {
  const dt = lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 0;
  lastTimestamp = timestamp;

  update(dt);
  render();

  window.requestAnimationFrame(gameLoop);
}

window.requestAnimationFrame(gameLoop);
