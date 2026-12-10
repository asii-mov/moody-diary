// Pure helpers for the book's motion. No DOM, no three.js — unit tested.

export const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);

/** Distance from the spine at which a page was grabbed, kept away from the hinge. */
export function grabRadius(x, pageW) {
  return clamp(Math.abs(x), pageW * 0.35, pageW);
}

/**
 * Angle (0 = lying right, PI = lying left) that puts the grabbed point of a
 * page under the pointer. `shift(theta)` is how far the whole book slides at
 * that angle (the cover recentres the book as it opens); 0 for inner pages.
 */
export function angleFromPointer(px, radius, shift = () => 0) {
  const f = (th) => radius * Math.cos(th) + shift(th) - px;
  if (f(0) <= 0) return 0;
  if (f(Math.PI) >= 0) return Math.PI;
  let lo = 0;
  let hi = Math.PI;
  for (let i = 0; i < 28; i++) {
    const mid = (lo + hi) / 2;
    if (f(mid) > 0) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

/** Where a released page should fall: a flick wins, otherwise the nearer side. */
export function settleTarget(theta, velocity, flick = 2.5) {
  if (velocity > flick) return Math.PI;
  if (velocity < -flick) return 0;
  return theta > Math.PI / 2 ? Math.PI : 0;
}

/**
 * Height of a leaf's hinge. Leaf 0 is the top of the right stack and the
 * bottom of the left one, so every leaf trades slots as it turns.
 */
export function hingeZ(index, count, theta, gap) {
  const right = (count - index) * gap;
  const left = (index + 1) * gap;
  return lerp(right, left, clamp(theta / Math.PI, 0, 1));
}

/** One step of a damped spring, clamped to [0, PI] with no bounce at the ends. */
export function springStep(s, target, dt, k = 210, c = 25) {
  const a = k * (target - s.theta) - c * s.vel;
  let vel = s.vel + a * dt;
  let theta = s.theta + vel * dt;
  if (theta <= 0) { theta = 0; if (vel < 0) vel = 0; }
  if (theta >= Math.PI) { theta = Math.PI; if (vel > 0) vel = 0; }
  const done = Math.abs(target - theta) < 0.002 && Math.abs(vel) < 0.02;
  return done ? { theta: target, vel: 0, done } : { theta, vel, done };
}

/**
 * Which items are on top of each stack. `open` lists cover-then-leaves; the
 * opened ones always form a prefix. Returns indices, or -1 / open.length when
 * that side shows the bare cover board.
 */
export function stackTops(open) {
  let k = 0;
  while (k < open.length && open[k]) k++;
  return { left: k - 1, right: k };
}

/** Keeps the world point under the cursor fixed while the view distance changes. */
export function zoomAbout(pan, ndc, halfBefore, halfAfter) {
  return {
    x: pan.x + ndc.x * (halfBefore.x - halfAfter.x),
    y: pan.y + ndc.y * (halfBefore.y - halfAfter.y),
  };
}

/** Moves the element at `i` one place up or down the z-order. */
export function reorder(list, i, dir) {
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const out = list.slice();
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}
