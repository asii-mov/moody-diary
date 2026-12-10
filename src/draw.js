// Small 2D-canvas toolkit the scraps are drawn with. Coordinates are in
// "points": 100 points per world unit, so a 0.8-wide stamp is 80 points wide.

export const FONTS = {
  sans: '"Helvetica Neue", Helvetica, Arial, sans-serif',
  black: '"Archivo Black", "Arial Black", sans-serif',
  serif: '"Instrument Serif", Georgia, serif',
  mono: '"Space Mono", "Courier New", monospace',
  script: 'Caveat, "Segoe Script", cursive',
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function text(c, s, x, y, size, col = '#111', o = {}) {
  c.save();
  c.translate(x, y);
  if (o.rot) c.rotate((o.rot * Math.PI) / 180);
  if (o.sx) c.scale(o.sx, 1);
  c.font = `${o.w || 400} ${size}px ${FONTS[o.f || 'sans']}`;
  c.fillStyle = col;
  c.textAlign = o.a || 'left';
  c.textBaseline = o.b || 'alphabetic';
  if (o.ls != null) c.letterSpacing = `${o.ls}px`;
  if (o.stroke) {
    c.strokeStyle = o.stroke;
    c.lineWidth = o.sw || 1;
    c.lineJoin = 'round';
    c.strokeText(s, 0, 0);
  }
  c.fillText(s, 0, 0);
  c.restore();
}

export function box(c, x, y, w, h, col, r = 0) {
  c.fillStyle = col;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}

export function frame(c, x, y, w, h, col, lw = 0.6, r = 0, dash) {
  c.save();
  c.strokeStyle = col;
  c.lineWidth = lw;
  if (dash) c.setLineDash(dash);
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.stroke();
  c.restore();
}

export function line(c, x1, y1, x2, y2, col, lw = 0.6, dash) {
  c.save();
  c.strokeStyle = col;
  c.lineWidth = lw;
  if (dash) c.setLineDash(dash);
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.restore();
}

export function circle(c, x, y, r, col, stroke, lw = 1) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  if (col) { c.fillStyle = col; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}

export function ellipse(c, x, y, rx, ry, col, rot = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, (rot * Math.PI) / 180, 0, Math.PI * 2);
  c.fillStyle = col;
  c.fill();
}

/** Paper fibre / print noise over a region (only where something is drawn). */
let grainTile;
const GRAIN_PX = 256;
const GRAIN_PER_PX = 0.035; // speckles per device pixel at density 0.5

/** One reusable tile of speckle noise; stamping it beats drawing speckles one by one. */
function grainPattern(c) {
  if (!grainTile) {
    grainTile = document.createElement('canvas');
    grainTile.width = grainTile.height = GRAIN_PX;
    const g = grainTile.getContext('2d');
    const r = rng(99);
    for (let i = 0; i < GRAIN_PX * GRAIN_PX * GRAIN_PER_PX; i++) {
      g.fillStyle = r() > 0.5 ? `rgba(0,0,0,${r() / 1.6})` : `rgba(255,255,255,${r()})`;
      const s = 1.1 + r() * 3.4;
      const x = r() * GRAIN_PX; const y = r() * GRAIN_PX;
      // wrap, so the tile repeats without seams
      for (const ox of [0, -GRAIN_PX]) for (const oy of [0, -GRAIN_PX]) g.fillRect(x + ox, y + oy, s, s);
    }
  }
  return c.createPattern(grainTile, 'repeat');
}

export function grain(c, r, x, y, w, h, amt = 0.06, density = 0.5) {
  const pattern = grainPattern(c);
  const scale = 1 / c.getTransform().a; // keep speckles device-pixel sized
  pattern.setTransform(new DOMMatrix().translate(r() * 60, r() * 60).scale(scale));
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = Math.min(1, amt * 0.45 * 1.6 * Math.min(1.5, density / 0.5));
  c.fillStyle = pattern;
  c.fillRect(x, y, w, h);
  c.restore();
}

/** Rows of broken dashes that read as tiny printed text. */
export function micro(c, r, x, y, w, rows, lh = 2.6, col = '#333', th = 0.9, fill = 0.85) {
  c.fillStyle = col;
  for (let i = 0; i < rows; i++) {
    let cx = x;
    const end = x + w * (0.45 + r() * 0.55 * fill + (1 - fill) * 0.2);
    while (cx < end) {
      const len = 1.5 + r() * 6;
      c.fillRect(cx, y + i * lh, Math.min(len, end - cx), th);
      cx += len + 1 + r() * 1.4;
    }
  }
}

export function barcode(c, r, x, y, w, h, col = '#111') {
  c.fillStyle = col;
  let cx = x;
  while (cx < x + w) {
    const bw = 0.35 + r() * 1.3;
    if (cx + bw <= x + w) c.fillRect(cx, y, bw, h);
    cx += bw + 0.35 + r() * 1.1;
  }
}

/** Stamp perforations: punches half-circles out of all four edges. */
export function perforate(c, w, h, rad = 1.7, step = 4.8) {
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  const nx = Math.round(w / step);
  const ny = Math.round(h / step);
  for (let i = 0; i <= nx; i++) {
    const px = (i * w) / nx;
    circle(c, px, 0, rad, '#000');
    circle(c, px, h, rad, '#000');
  }
  for (let j = 0; j <= ny; j++) {
    const py = (j * h) / ny;
    circle(c, 0, py, rad, '#000');
    circle(c, w, py, rad, '#000');
  }
  c.restore();
}

/** Eats a ragged strip off the chosen edges ('t', 'b', 'l', 'r'). */
export function tear(c, r, w, h, edges = 'tblr', amp = 1.6) {
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  const run = (len, plot) => {
    c.beginPath();
    plot(-2, -2);
    for (let t = 0; t <= len; t += 1.4 + r() * 1.6) plot(t, r() * amp);
    plot(len + 2, -2);
    c.closePath();
    c.fill();
  };
  if (edges.includes('t')) run(w, (t, d) => c.lineTo(t, d));
  if (edges.includes('b')) run(w, (t, d) => c.lineTo(t, h - d));
  if (edges.includes('l')) run(h, (t, d) => c.lineTo(d, t));
  if (edges.includes('r')) run(h, (t, d) => c.lineTo(w - d, t));
  c.restore();
}

/** Zig-zag ticket edge on top and bottom. */
export function pink(c, w, h, tooth = 3) {
  c.save();
  c.globalCompositeOperation = 'destination-out';
  c.fillStyle = '#000';
  for (let x = 0; x < w; x += tooth) {
    c.beginPath();
    c.moveTo(x, 0); c.lineTo(x + tooth / 2, tooth * 0.7); c.lineTo(x + tooth, 0);
    c.moveTo(x, h); c.lineTo(x + tooth / 2, h - tooth * 0.7); c.lineTo(x + tooth, h);
    c.fill();
  }
  c.restore();
}

export function punch(c, x, y, r) {
  c.save();
  c.globalCompositeOperation = 'destination-out';
  circle(c, x, y, r, '#000');
  c.restore();
}

export function heartPath(c, cx, cy, s) {
  c.beginPath();
  c.moveTo(cx, cy + s * 0.95);
  c.bezierCurveTo(cx - s * 1.5, cy - s * 0.1, cx - s * 0.8, cy - s * 1.15, cx, cy - s * 0.42);
  c.bezierCurveTo(cx + s * 0.8, cy - s * 1.15, cx + s * 1.5, cy - s * 0.1, cx, cy + s * 0.95);
  c.closePath();
}

export function starPath(c, cx, cy, ro, ri, n = 5, rot = -90) {
  c.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rad = i % 2 ? ri : ro;
    c[i ? 'lineTo' : 'moveTo'](cx + Math.cos(a) * rad, cy + Math.sin(a) * rad);
  }
  c.closePath();
}

export function gingham(c, x, y, w, h, cell, a, b, bg) {
  c.save();
  c.beginPath();
  c.rect(x, y, w, h);
  c.clip();
  c.fillStyle = bg;
  c.fillRect(x, y, w, h);
  for (let j = 0; j * cell < h; j++) {
    for (let i = 0; i * cell < w; i++) {
      const ei = i % 2 === 0;
      const ej = j % 2 === 0;
      if (ei && ej) continue;
      c.fillStyle = ei || ej ? a : b;
      c.fillRect(x + i * cell, y + j * cell, cell, cell);
    }
  }
  c.restore();
}

/** White die-cut border behind whatever path `outline` builds. */
export function dieCut(c, outline, border = 3, col = '#fbfbf8') {
  c.save();
  outline(c);
  c.lineJoin = 'round';
  c.lineCap = 'round';
  c.strokeStyle = col;
  c.lineWidth = border * 2;
  c.stroke();
  c.fillStyle = col;
  c.fill();
  c.restore();
}

/** Embroidery: fills the current path, then lays short satin stitches over it. */
export function stitched(c, r, col, light, dark, bounds, angle = 90, outline = true) {
  const [x, y, w, h] = bounds;
  c.save();
  c.fillStyle = col;
  c.fill();
  if (outline) { c.strokeStyle = dark; c.lineWidth = 0.9; c.lineJoin = 'round'; c.stroke(); }
  c.clip();
  const a = (angle * Math.PI) / 180;
  const dx = Math.cos(a);
  const dy = Math.sin(a);
  c.lineWidth = 0.45;
  for (let i = 0; i < w * h * 0.55; i++) {
    const px = x + r() * w;
    const py = y + r() * h;
    const len = 1.5 + r() * 3;
    c.strokeStyle = r() > 0.5 ? light : dark;
    c.globalAlpha = 0.35 + r() * 0.3;
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(px + dx * len, py + dy * len);
    c.stroke();
  }
  c.restore();
}

/** A loose, looping pen scribble standing in for handwriting or a signature. */
export function scribble(c, r, x, y, w, h, col = '#222', lw = 0.7, loops = 7) {
  c.save();
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.lineCap = 'round';
  c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(x, y + h * 0.6);
  for (let i = 1; i <= loops; i++) {
    const px = x + (w * i) / loops;
    c.bezierCurveTo(
      px - w / loops + r() * 4, y + r() * h,
      px - r() * 6, y + r() * h,
      px, y + h * (0.3 + r() * 0.5),
    );
  }
  c.stroke();
  c.restore();
}

/** Flat little portrait: enough to read as "a photo of someone". */
export function portrait(c, cx, cy, s, o = {}) {
  const { skin = '#f3cdb6', hair = '#2a1d1a', top = '#f29bc9', shades = '#fff', lens = '#7a3fb0', buns = false, braids = false } = o;
  c.save();
  c.translate(cx, cy);
  c.scale(s, s);
  // shoulders
  c.fillStyle = top;
  c.beginPath();
  c.moveTo(-34, 60); c.quadraticCurveTo(-30, 22, -8, 18); c.lineTo(8, 18);
  c.quadraticCurveTo(30, 22, 34, 60); c.closePath(); c.fill();
  box(c, -5, 8, 10, 14, skin);
  if (buns) { circle(c, -17, -22, 8, hair); circle(c, 17, -22, 8, hair); }
  if (braids) { ellipse(c, -19, 14, 4.5, 14, hair, 8); ellipse(c, 19, 14, 4.5, 14, hair, -8); }
  ellipse(c, 0, -6, 16, 19, hair);
  ellipse(c, 0, -2, 13, 16, skin);
  c.fillStyle = hair;
  c.beginPath();
  c.moveTo(-14, -6); c.quadraticCurveTo(-10, -22, 0, -18); c.quadraticCurveTo(10, -22, 14, -6);
  c.quadraticCurveTo(4, -13, -14, -6); c.fill();
  if (shades) {
    ellipse(c, -6, -2, 5.6, 3.8, shades);
    ellipse(c, 6, -2, 5.6, 3.8, shades);
    ellipse(c, -6, -2, 4, 2.5, lens);
    ellipse(c, 6, -2, 4, 2.5, lens);
  }
  c.fillStyle = '#c9433f';
  c.beginPath(); c.ellipse(0, 7, 3, 1.3, 0, 0, Math.PI * 2); c.fill();
  c.restore();
}

/** White instant-photo frame; `paint` draws the picture inside a clip. */
export function instant(c, r, w, h, paint, o = {}) {
  const m = o.m ?? 5;
  const foot = o.foot ?? 14;
  box(c, 0, 0, w, h, '#f7f6f1', 1.2);
  c.save();
  c.beginPath();
  c.rect(m, m, w - m * 2, h - m - foot);
  c.clip();
  paint(m, m, w - m * 2, h - m - foot);
  c.restore();
  grain(c, r, 0, 0, w, h, 0.05, 0.4);
  frame(c, 0.2, 0.2, w - 0.4, h - 0.4, 'rgba(0,0,0,.12)', 0.4, 1.2);
}
