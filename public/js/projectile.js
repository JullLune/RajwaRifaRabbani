/* Introductory physics model: a ball launched from ground level, no drag. */
(() => {
  'use strict';
  const speed = document.getElementById('velocity');
  const angle = document.getElementById('angle');
  const path = document.getElementById('trajectory-path');
  const status = document.getElementById('trajectory-stats');
  const speedDisplay = document.getElementById('velocity-display');
  const angleDisplay = document.getElementById('angle-display');
  if (![speed, angle, path, status, speedDisplay, angleDisplay].every(Boolean)) return;
  const g = 9.81;
  function render() {
    const v = Number(speed.value), degrees = Number(angle.value);
    const radians = degrees * Math.PI / 180;
    const vx = v * Math.cos(radians), vy = v * Math.sin(radians);
    const duration = 2 * vy / g;
    const distance = vx * duration;
    const height = vy ** 2 / (2 * g);
    const scale = Math.min(420 / Math.max(distance, 1), 168 / Math.max(height, 1));
    const coords = Array.from({ length: 61 }, (_, i) => {
      const t = duration * i / 60;
      const x = 35 + vx * t * scale;
      const y = 210 - Math.max(0, vy * t - 0.5 * g * t ** 2) * scale;
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`;
    });
    path.setAttribute('d', coords.join(' '));
    speedDisplay.textContent = `${v} m/s`;
    angleDisplay.textContent = `${degrees}°`;
    status.textContent = `Distance ${distance.toFixed(1)} m · Peak ${height.toFixed(1)} m · Flight ${duration.toFixed(2)} s`;
  }
  [speed, angle].forEach((input) => input.addEventListener('input', render));
  render();
})();
