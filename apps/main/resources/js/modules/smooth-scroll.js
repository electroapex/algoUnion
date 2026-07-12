/**
 * Smooth Scroll — physics-based momentum and deceleration.
 *
 * Desktop only: touch devices use native scroll for better
 * responsiveness. Intercepts wheel and keyboard events, feeds
 * them into a velocity accumulator, and applies the position
 * via rAF with exponential decay friction.
 *
 * Respects prefers-reduced-motion.
 */

export function initSmoothScroll() {
  // Skip on touch devices — native scroll is smoother on mobile
  if ('ontouchstart' in window) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // ---- Physics state ----
  const S = {
    velocity: 0,
    animId: null,
    lastTime: 0,
  };

  const C = {
    friction: 0.93,       // per-frame multiplier at 60 fps (slightly higher friction = shorter glide)
    sensitivity: 0.5,     // wheel → velocity multiplier
    inertia: 0.85,        // how much current velocity persists against new input
    minVelocity: 0.5,     // below this the loop stops
    maxVelocity: 800,     // absolute cap (reduced from 1200 for smoother feel)
    keyboardStep: 50,     // px per arrow-key press
  };

  // ---- Core tick ----
  function tick(now) {
    const dt = Math.min((now - S.lastTime) / 16.667, 4);
    S.lastTime = now;

    const maxY = document.documentElement.scrollHeight - window.innerHeight;
    const currentY = window.scrollY;
    const targetY = currentY + S.velocity * dt;
    const clampedY = Math.max(0, Math.min(targetY, maxY));

    window.scrollTo(0, clampedY);

    if (clampedY !== targetY) {
      S.velocity *= 0.08;
    }

    S.velocity *= Math.pow(C.friction, dt);

    if (Math.abs(S.velocity) > C.minVelocity) {
      S.animId = requestAnimationFrame(tick);
    } else {
      S.animId = null;
      S.velocity = 0;
    }
  }

  function kick() {
    if (!S.animId) {
      S.lastTime = performance.now();
      S.animId = requestAnimationFrame(tick);
    }
  }

  function addVelocity(v) {
    const input = v * C.sensitivity;
    if (S.animId) {
      S.velocity = S.velocity * C.inertia + input * (1 - C.inertia);
    } else {
      S.velocity = input;
    }
    S.velocity = Math.max(-C.maxVelocity, Math.min(C.maxVelocity, S.velocity));
    kick();
  }

  // ---- Wheel (mouse + trackpad) ----
  window.addEventListener('wheel', (e) => {
    e.preventDefault();
    let delta = e.deltaY;
    if (e.deltaMode === 1) delta *= 20;
    else if (e.deltaMode === 2) delta *= window.innerHeight;
    addVelocity(delta);
  }, { passive: false });

  // ---- Keyboard ----
  window.addEventListener('keydown', (e) => {
    let delta = 0;
    switch (e.key) {
      case 'ArrowDown':  delta = C.keyboardStep; break;
      case 'ArrowUp':    delta = -C.keyboardStep; break;
      case 'PageDown':   delta = window.innerHeight * 0.8; break;
      case 'PageUp':     delta = -window.innerHeight * 0.8; break;
      case ' ':
        delta = (e.shiftKey ? -1 : 1) * window.innerHeight * 0.8;
        break;
      case 'Home':
        e.preventDefault();
        S.velocity = 0;
        cancelAnimationFrame(S.animId);
        S.animId = null;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      case 'End':
        e.preventDefault();
        S.velocity = 0;
        cancelAnimationFrame(S.animId);
        S.animId = null;
        window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
        return;
      default:
        return;
    }
    e.preventDefault();
    addVelocity(delta);
  }, { passive: false });
}
