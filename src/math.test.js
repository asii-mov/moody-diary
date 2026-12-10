import { describe, it, expect } from 'vitest';
import {
  angleFromPointer, grabRadius, settleTarget, hingeZ, springStep,
  stackTops, zoomAbout, reorder,
} from './math.js';

describe('angleFromPointer', () => {
  it('tracks the cursor across the spine', () => {
    expect(angleFromPointer(2, 2)).toBe(0);
    expect(angleFromPointer(0, 2)).toBeCloseTo(Math.PI / 2, 4);
    expect(angleFromPointer(-2, 2)).toBe(Math.PI);
    expect(angleFromPointer(1, 2)).toBeCloseTo(Math.PI / 3, 4);
  });

  it('clamps beyond the page edge', () => {
    expect(angleFromPointer(9, 2)).toBe(0);
    expect(angleFromPointer(-9, 2)).toBe(Math.PI);
  });

  it('accounts for the book sliding as the cover opens', () => {
    const shift = (th) => -1 * (1 - th / Math.PI);
    const th = angleFromPointer(-0.5, 2, shift);
    expect(2 * Math.cos(th) + shift(th)).toBeCloseTo(-0.5, 4);
  });
});

describe('grabRadius', () => {
  it('never lets the grab point collapse onto the hinge', () => {
    expect(grabRadius(0.01, 2)).toBeCloseTo(0.7);
    expect(grabRadius(-1.5, 2)).toBe(1.5);
    expect(grabRadius(5, 2)).toBe(2);
  });
});

describe('settleTarget', () => {
  it('falls to the nearer side', () => {
    expect(settleTarget(1, 0)).toBe(0);
    expect(settleTarget(2, 0)).toBe(Math.PI);
  });
  it('lets a flick override position', () => {
    expect(settleTarget(0.4, 5)).toBe(Math.PI);
    expect(settleTarget(2.9, -5)).toBe(0);
  });
});

describe('hingeZ', () => {
  it('swaps stack order between the two sides', () => {
    const n = 10;
    expect(hingeZ(0, n, 0, 1)).toBeGreaterThan(hingeZ(1, n, 0, 1));
    expect(hingeZ(0, n, Math.PI, 1)).toBeLessThan(hingeZ(1, n, Math.PI, 1));
  });
  it('keeps the cover (index -1) outermost on both sides', () => {
    expect(hingeZ(-1, 10, 0, 1)).toBe(11);
    expect(hingeZ(-1, 10, Math.PI, 1)).toBe(0);
  });
});

describe('springStep', () => {
  it('settles on the target without leaving [0, PI]', () => {
    let s = { theta: 1.2, vel: 6 };
    for (let i = 0; i < 240; i++) {
      s = springStep(s, Math.PI, 1 / 60);
      expect(s.theta).toBeGreaterThanOrEqual(0);
      expect(s.theta).toBeLessThanOrEqual(Math.PI);
    }
    expect(s.done).toBe(true);
    expect(s.theta).toBe(Math.PI);
  });
  it('takes roughly 0.4s for a released page', () => {
    let s = { theta: Math.PI / 2, vel: 0 };
    let frames = 0;
    while (!s.done && frames < 600) { s = springStep(s, 0, 1 / 60); frames++; }
    expect(frames / 60).toBeGreaterThan(0.2);
    expect(frames / 60).toBeLessThan(0.7);
  });
});

describe('stackTops', () => {
  it('finds the top item on each side', () => {
    expect(stackTops([false, false, false])).toEqual({ left: -1, right: 0 });
    expect(stackTops([true, true, false])).toEqual({ left: 1, right: 2 });
    expect(stackTops([true, true, true])).toEqual({ left: 2, right: 3 });
  });
});

describe('zoomAbout', () => {
  it('keeps the point under the cursor still', () => {
    const pan = { x: 1, y: -1 };
    const ndc = { x: 0.5, y: -0.25 };
    const before = { x: 4, y: 2 };
    const after = { x: 2, y: 1 };
    const next = zoomAbout(pan, ndc, before, after);
    expect(next.x + ndc.x * after.x).toBeCloseTo(pan.x + ndc.x * before.x);
    expect(next.y + ndc.y * after.y).toBeCloseTo(pan.y + ndc.y * before.y);
  });
});

describe('reorder', () => {
  it('moves forward and backward, ignoring the ends', () => {
    expect(reorder(['a', 'b', 'c'], 0, 1)).toEqual(['b', 'a', 'c']);
    expect(reorder(['a', 'b', 'c'], 2, -1)).toEqual(['a', 'c', 'b']);
    expect(reorder(['a', 'b', 'c'], 2, 1)).toEqual(['a', 'b', 'c']);
  });
});
