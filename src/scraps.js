// The scrap library. Every entry is drawn procedurally so the project ships
// with no borrowed imagery. To use real pictures instead, drop files into
// src/art/ — see artwork.js.
import {
  rng, text, box, frame, line, circle, ellipse, grain, micro, barcode, perforate,
  tear, pink, punch, heartPath, starPath, gingham, dieCut, stitched, scribble,
  portrait, instant,
} from './draw.js';
import { BOOK_PARTS, NEW_SCRAP_WIDTH, categoryFor } from './artwork.js';

export const CATEGORIES = [
  ['all', 'all'], ['photos', 'photos'], ['stamps', 'stamps'], ['tapes', 'tapes'],
  ['tickets', 'tickets & receipts'], ['labels', 'labels & notes'],
  ['envelopes', 'envelopes'], ['stickers', 'stickers'], ['fabric', 'fabric'],
];

const PINK = '#f29bc9';
const HOT = '#e8479f';
const RED = '#d9262c';
const NEON = '#4dff3c';
const INK = '#161616';
const PAPER = '#f3f1ea';

const S = [];
const add = (id, cat, w, h, draw, o = {}) => S.push({ id, cat, w, h, draw, ...o });

/* ───────────── photos ───────────── */

add('ph_pink', 'photos', 1.5, 1.95, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f4f2ee');
  box(c, 6, 6, w - 12, h - 12, '#f6d7e6');
  for (let i = 0; i < 9; i++) box(c, 6, 18 + i * 20, w - 12, 5, 'rgba(255,255,255,.35)');
  portrait(c, w * 0.48, h * 0.42, 2.0, { hair: '#1c1518', top: '#f08cc4', buns: true, lens: '#7c3fd0' });
  // crossed legs in striped trousers
  c.save();
  c.beginPath(); c.ellipse(w * 0.48, h * 0.86, 62, 22, 0, 0, Math.PI * 2); c.clip();
  box(c, 0, h * 0.7, w, 60, '#f08cc4');
  for (let i = 0; i < 40; i++) box(c, i * 5, h * 0.7, 1.6, 60, '#fbe3f0');
  c.restore();
  ellipse(c, w * 0.2, h * 0.9, 13, 7, '#f5f5f5', -15);
  ellipse(c, w * 0.2, h * 0.9, 7, 3.5, '#2a5bd7', -15);
  grain(c, r, 0, 0, w, h, 0.05, 0.4);
});

add('ph_polaroid', 'photos', 1.0, 1.22, (c, r, w, h) => {
  instant(c, r, w, h, (x, y, pw, ph) => {
    box(c, x, y, pw, ph, '#f6dcec');
    portrait(c, x + pw / 2, y + ph * 0.5, 1.45, { hair: '#d8582a', top: '#f6c4de', braids: true, shades: '#fdfdfd', lens: '#2f9d52' });
  }, { foot: 16 });
});

add('ph_field', 'photos', 1.65, 1.3, (c, r, w, h) => {
  instant(c, r, w, h, (x, y, pw, ph) => {
    const sky = c.createLinearGradient(0, y, 0, y + ph);
    sky.addColorStop(0, '#3f8fe6'); sky.addColorStop(0.62, '#a9d6f7');
    c.fillStyle = sky; c.fillRect(x, y, pw, ph);
    box(c, x, y + ph * 0.62, pw, ph, '#6dbb45');
    box(c, x, y + ph * 0.6, pw, 4, '#2f6b33');
    for (let i = 0; i < 260; i++) box(c, x + r() * pw, y + ph * (0.64 + r() * 0.36), 0.7, 2.2, r() > 0.5 ? '#8fd35a' : '#4c9a3a');
    portrait(c, x + pw * 0.2, y + ph * 0.52, 1.5, { hair: '#1d1a1a', top: '#f6e45a', shades: null });
    portrait(c, x + pw * 0.74, y + ph * 0.56, 1.25, { hair: '#231c1a', top: '#8fe08a', shades: null });
    circle(c, x + pw * 0.5, y + ph * 0.68, 2.2, '#f4b9d6');
    box(c, x + pw * 0.488, y + ph * 0.7, 3, 7, '#f08cc4');
  }, { foot: 18 });
  text(c, '2024. 08. 17', 14, h - 6, 7, '#6b6b6b', { f: 'script' });
  text(c, 'summer run!  ♡', w * 0.5, h - 6, 8, '#6b6b6b', { f: 'script' });
});

add('ph_blossom', 'photos', 1.45, 1.15, (c, r, w, h) => {
  instant(c, r, w, h, (x, y, pw, ph) => {
    box(c, x, y, pw, ph, '#bfe3fb');
    box(c, x, y + ph * 0.78, pw, ph, '#8ccf6a');
    for (let i = 0; i < 9; i++) line(c, x + r() * pw, y + ph, x + r() * pw, y + ph * 0.3, '#6b4a3c', 1.2);
    for (let i = 0; i < 420; i++) {
      const col = ['#f8b6d4', '#fbd3e4', '#f392bd', '#ffffff'][Math.floor(r() * 4)];
      circle(c, x + r() * pw, y + ph * (0.12 + r() * 0.62), 1 + r() * 2.2, col);
    }
  }, { foot: 15 });
});

add('ph_car', 'photos', 1.0, 1.42, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#3f7d3a');
  for (let i = 0; i < 900; i++) circle(c, r() * w, r() * h * 0.72, 0.8 + r() * 1.6, ['#2f6b2f', '#5a9a45', '#234f26'][Math.floor(r() * 3)]);
  box(c, 0, h * 0.74, w, h, '#b7b2a8');
  box(c, -6, h * 0.5, w * 0.8, 30, '#ecdf5c', 6);
  box(c, 4, h * 0.42, w * 0.5, 18, '#dfd155', 5);
  box(c, 8, h * 0.44, w * 0.42, 10, '#9fc7d8', 3);
  circle(c, w * 0.52, h * 0.73, 10, '#222'); circle(c, w * 0.52, h * 0.73, 5, '#c9c9c9');
  // figure in pale pink
  box(c, w * 0.6, h * 0.3, 20, 36, '#f6c9c4', 7);
  box(c, w * 0.62, h * 0.52, 7, 42, '#f4f1ea'); box(c, w * 0.72, h * 0.52, 7, 42, '#f4f1ea');
  circle(c, w * 0.7, h * 0.25, 7, '#f0c8b0'); box(c, w * 0.63, h * 0.2, 14, 5, '#7db6e0', 2);
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
  tear(c, r, w, h, 'tblr', 2.4);
});

add('ph_sweater', 'photos', 1.25, 1.5, (c, r, w, h) => {
  instant(c, r, w, h, (x, y, pw, ph) => {
    box(c, x, y, pw, ph, '#8fd0f0');
    portrait(c, x + pw / 2, y + ph * 0.36, 1.7, { hair: '#6b4a2f', top: '#f7b6d2', shades: null });
    c.save();
    c.beginPath(); c.rect(x, y + ph * 0.6, pw, ph); c.clip();
    const cols = ['#f7b6d2', '#8fe3d0', '#fff2a8', '#c9a7f0', '#ffffff'];
    for (let j = 0; j < 12; j++) for (let i = 0; i < 20; i++) {
      c.fillStyle = cols[(i + j * 2) % cols.length];
      c.beginPath(); c.moveTo(x + i * 8, y + ph * 0.6 + j * 8); c.lineTo(x + i * 8 + 4, y + ph * 0.6 + j * 8 + 8); c.lineTo(x + i * 8 + 8, y + ph * 0.6 + j * 8); c.fill();
    }
    c.restore();
  }, { foot: 18 });
});

add('ph_beach', 'photos', 1.3, 0.92, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#efe9dc');
  box(c, 4, 4, w - 8, h - 8, '#7ec4ea');
  box(c, 4, h * 0.45, w - 8, h * 0.2, '#2f7fc4');
  box(c, 4, h * 0.62, w - 8, h * 0.34, '#f0d9a6');
  for (let i = 0; i < 14; i++) line(c, 8 + r() * (w - 20), h * (0.47 + r() * 0.14), 16 + r() * (w - 20), h * (0.47 + r() * 0.14), 'rgba(255,255,255,.7)', 0.6);
  circle(c, w * 0.78, h * 0.24, 8, '#fff3a8');
  box(c, w * 0.2, h * 0.66, 22, 12, '#e8479f', 2); line(c, w * 0.2 + 11, h * 0.66, w * 0.2 + 11, h * 0.5, '#555', 0.8);
  c.fillStyle = '#f26a4b'; c.beginPath(); c.arc(w * 0.2 + 11, h * 0.5, 14, Math.PI, 0); c.fill();
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
});

add('ph_mag', 'photos', 1.15, 1.9, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f1e7cf');
  for (let y = 62; y < h; y += 7) line(c, 0, y, w, y, 'rgba(120,150,200,.35)', 0.4);
  line(c, 12, 0, 12, h, 'rgba(220,90,90,.45)', 0.5);
  text(c, 'MOOD', w / 2, 46, 44, RED, { f: 'black', a: 'center', sx: 0.86 });
  portrait(c, w * 0.52, h * 0.5, 2.1, { hair: '#f48fc0', top: '#e23b3b', shades: null });
  box(c, w * 0.3, h * 0.32, 52, 16, '#2f66d0', 7); text(c, 'nono', w * 0.52, h * 0.39, 8, '#fff', { a: 'center', w: 700 });
  box(c, w * 0.18, h * 0.8, w * 0.68, h * 0.2, '#7fb2e6'); for (let i = 0; i < 60; i++) line(c, w * 0.18 + r() * w * 0.68, h * 0.8, w * 0.18 + r() * w * 0.68, h, 'rgba(255,255,255,.4)', 0.4);
  grain(c, r, 0, 0, w, h, 0.06, 0.4);
  tear(c, r, w, h, 'b', 2);
});

/* ───────────── stamps ───────────── */

const stampBase = (c, r, w, h, bg) => { box(c, 0, 0, w, h, bg); grain(c, r, 0, 0, w, h, 0.06, 0.5); };

add('st_handmade', 'stamps', 0.8, 0.8, (c, r, w, h) => {
  stampBase(c, r, w, h, '#f6dfe6');
  frame(c, 6, 6, w - 12, h - 12, RED, 1.6);
  circle(c, w / 2, h / 2, 27, null, RED, 2.2);
  c.save(); c.beginPath(); c.arc(w / 2, h / 2, 25, 0, 7); c.clip();
  for (let y = 16; y < h - 14; y += 3.2) line(c, 12, y, w - 12, y, RED, 0.8);
  box(c, 10, h / 2 - 9, w - 20, 18, '#f6dfe6'); c.restore();
  line(c, 13, h / 2 - 9, w - 13, h / 2 - 9, RED, 1.2); line(c, 13, h / 2 + 9, w - 13, h / 2 + 9, RED, 1.2);
  text(c, 'HANDMADE', w / 2, h / 2 + 0.5, 8.6, RED, { f: 'black', a: 'center' });
  text(c, 'BY', w / 2, h / 2 + 7.4, 5.4, RED, { f: 'black', a: 'center' });
  perforate(c, w, h);
});

add('st_cross', 'stamps', 0.62, 0.62, (c, r, w, h) => {
  stampBase(c, r, w, h, '#fbeef1');
  frame(c, 6, 6, w - 12, h - 12, '#e86a8e', 0.8, 0, [1.2, 1.4]);
  box(c, w / 2 - 4.5, 16, 9, h - 32, RED); box(c, 16, h / 2 - 4.5, w - 32, 9, RED);
  perforate(c, w, h);
});

add('st_temple', 'stamps', 0.78, 0.92, (c, r, w, h) => {
  stampBase(c, r, w, h, '#fbf4f1');
  frame(c, 6, 6, w - 12, h - 12, RED, 0.8, 0, [1.2, 1.4]);
  c.fillStyle = RED; c.beginPath(); c.moveTo(w / 2, 20); c.lineTo(w - 16, 34); c.lineTo(16, 34); c.fill();
  box(c, 17, 36, w - 34, 4, RED);
  for (let i = 0; i < 5; i++) box(c, 20 + i * 8.6, 43, 4.6, 26, RED);
  box(c, 16, 71, w - 32, 4, RED); box(c, 13, 77, w - 26, 3, RED);
  perforate(c, w, h);
});

add('st_grape', 'stamps', 0.72, 0.98, (c, r, w, h) => {
  stampBase(c, r, w, h, '#f4f1e8');
  box(c, 5, 5, w - 10, h - 10, '#2fd23a');
  const g = c.createRadialGradient(w * 0.42, 34, 3, w / 2, 40, 24);
  g.addColorStop(0, '#c9a0ff'); g.addColorStop(1, '#5a25b8');
  circle(c, w / 2, 40, 22, null); c.fillStyle = g; c.fill();
  line(c, w / 2, 20, w / 2 + 3, 12, '#3a2a14', 1.6);
  text(c, 'Grape Apple', w / 2, 76, 11, '#12300f', { f: 'script', a: 'center', w: 700 });
  text(c, 'SWEET & JUICY', w / 2, 84, 4.2, '#12300f', { a: 'center', w: 700, ls: 0.6 });
  text(c, 'No. 0427', w / 2, 90, 3.6, '#12300f', { a: 'center', f: 'mono' });
  perforate(c, w, h);
});

const bloom = (c, x, y, s, petal, core) => {
  for (let i = 0; i < 5; i++) {
    const a = (i * 72 - 90) * Math.PI / 180;
    ellipse(c, x + Math.cos(a) * s * 0.62, y + Math.sin(a) * s * 0.62, s * 0.55, s * 0.42, petal, i * 72);
  }
  circle(c, x, y, s * 0.3, core);
};

add('st_floral', 'stamps', 1.12, 1.34, (c, r, w, h) => {
  stampBase(c, r, w, h, '#fbeef0');
  gingham(c, 7, 7, w - 14, h - 14, 4, '#f6bfd0', '#ee93b1', '#fde4ec');
  box(c, 15, 15, w - 30, h - 30, '#fff6f4');
  text(c, 'FLORAL SERIES', w / 2, 27, 6, '#d2416d', { a: 'center', w: 700, ls: 0.8 });
  for (let i = 0; i < 9; i++) ellipse(c, 30 + r() * (w - 60), 52 + r() * 46, 9, 4, '#3d9a4a', r() * 180);
  [[40, 56, 12, '#e8314f'], [68, 62, 13, '#f6a5bf'], [52, 80, 11, '#fbd3df'], [76, 86, 10, '#e8314f'], [34, 88, 9, '#f6a5bf']].forEach(([x, y, s, col]) => bloom(c, x, y, s, col, '#f7d23c'));
  text(c, 'Camellia', w / 2, h - 20, 15, '#d2416d', { f: 'script', a: 'center', w: 700 });
  perforate(c, w, h);
});

add('st_emblem', 'stamps', 0.92, 1.12, (c, r, w, h) => {
  stampBase(c, r, w, h, '#f1f0e4');
  box(c, 4, 4, w - 8, h - 8, '#1fa02c');
  frame(c, 8, 8, w - 16, h - 16, '#f4e04a', 0.8);
  micro(c, r, 14, 13, w - 28, 2, 3.4, '#f4e04a', 1.4);
  circle(c, w / 2, 52, 26, '#157a22', '#f4e04a', 1.4);
  circle(c, w / 2, 52, 18, '#f4d93a');
  for (let i = 0; i < 4; i++) box(c, w / 2 - 11 + i * 6.2, 47, 3.6, 12, '#c9342c');
  c.fillStyle = '#c9342c'; c.beginPath(); c.moveTo(w / 2, 37); c.lineTo(w / 2 + 14, 46); c.lineTo(w / 2 - 14, 46); c.fill();
  for (let i = 0; i < 5; i++) { starPath(c, w / 2 - 12 + i * 6, 30, 2, 0.9); c.fillStyle = '#f4e04a'; c.fill(); }
  for (let i = 0; i < 8; i++) circle(c, w / 2 + Math.cos(i * 0.785) * 22, 52 + Math.sin(i * 0.785) * 22, 2.6, ['#e8314f', '#f29b2c', '#8b3fd0'][i % 3]);
  micro(c, r, 14, 86, w - 28, 4, 4.2, '#f4e04a', 1.6);
  perforate(c, w, h);
});

add('st_post', 'stamps', 0.6, 0.76, (c, r, w, h) => {
  stampBase(c, r, w, h, '#f6f3ea');
  box(c, 5, 5, w - 10, h - 10, '#2c62c8');
  box(c, 5, h * 0.62, w - 10, h * 0.38 - 5, '#1d3f8f');
  c.fillStyle = '#e9edf5'; c.beginPath(); c.moveTo(8, h * 0.62); c.lineTo(24, 26); c.lineTo(34, 42); c.lineTo(44, 20); c.lineTo(w - 8, h * 0.62); c.fill();
  circle(c, w - 16, 16, 5, '#f7d23c');
  text(c, '35', 9, h - 9, 9, '#fff', { f: 'black' });
  perforate(c, w, h);
});

add('st_neon', 'stamps', 0.36, 0.82, (c, r, w, h) => {
  stampBase(c, r, w, h, '#f4f6ea');
  box(c, 4, 4, w - 8, h - 8, '#9be84a');
  box(c, 8, 8, w - 16, h - 16, '#e9ffd0');
  text(c, 'POST', w / 2, h / 2, 9, '#2c8a1f', { f: 'black', a: 'center', rot: -90, b: 'middle' });
  perforate(c, w, h, 1.4, 4.2);
});

add('st_hearts', 'stamps', 0.72, 1.02, (c, r, w, h) => {
  stampBase(c, r, w, h, '#1b1b1b');
  frame(c, 5, 5, w - 10, h - 10, '#e9e6dc', 0.7);
  text(c, 'SWEETHEART', w / 2, 18, 7.4, '#f2efe6', { f: 'serif', a: 'center', ls: 0.4 });
  text(c, 'CLUB', w / 2, 25.5, 4.4, '#f2efe6', { a: 'center', w: 700, ls: 1.4 });
  heartPath(c, w / 2, 54, 20); c.fillStyle = '#d9d6cc'; c.fill();
  c.save(); heartPath(c, w / 2, 54, 20); c.clip();
  for (let i = 0; i < 400; i++) circle(c, r() * w, 30 + r() * 46, 0.7, r() > 0.5 ? '#fff' : '#9c998f');
  c.restore();
  text(c, 'EST. 2004 · MADE FOR YOU', w / 2, h - 10, 3.4, '#f2efe6', { a: 'center', w: 700, ls: 0.3 });
  perforate(c, w, h);
});

add('st_rose', 'stamps', 0.52, 0.62, (c, r, w, h) => {
  stampBase(c, r, w, h, '#fde7ee');
  frame(c, 5, 5, w - 10, h - 10, '#e86a8e', 0.7);
  ellipse(c, w / 2 - 9, 40, 9, 4, '#3d9a4a', 30); ellipse(c, w / 2 + 9, 40, 9, 4, '#3d9a4a', -30);
  circle(c, w / 2, 28, 12, '#e8314f'); circle(c, w / 2, 28, 8, '#f0566f'); circle(c, w / 2 + 1, 27, 4, '#e8314f');
  text(c, 'ROSE GARDEN', w / 2, h - 8, 3.6, '#c2315a', { a: 'center', w: 700 });
  perforate(c, w, h, 1.4, 4.2);
});

/* ───────────── tapes (translucent) ───────────── */

const TAPE = { alpha: 0.86 };

add('tp_dots', 'tapes', 1.35, 0.22, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#fbc4dc');
  for (let x = 3; x < w; x += 5) for (let y = 3; y < h; y += 5) circle(c, x, y, 1, '#f7e3ec');
  line(c, 0, h / 2, w, h / 2, '#f08cc4', 0.8, [2, 2]);
  tear(c, r, w, h, 'lr', 2);
}, TAPE);

add('tp_pink', 'tapes', 0.95, 0.2, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f6a8cb');
  for (let x = 0; x < w; x += 3) line(c, x, 0, x, h, 'rgba(255,255,255,.25)', 0.6);
  tear(c, r, w, h, 'lr', 2);
}, TAPE);

add('tp_green', 'tapes', 0.14, 1.1, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#6fc24a');
  line(c, w / 2, 0, w / 2, h, '#a8e48a', 1.4);
  tear(c, r, w, h, 'tb', 2);
}, TAPE);

add('tp_gingham_g', 'tapes', 1.55, 0.42, (c, r, w, h) => {
  gingham(c, 0, 0, w, h, 5.2, '#a3e86a', '#57c92c', '#e9fbd6');
  tear(c, r, w, h, 'lr', 2.4);
}, TAPE);

add('tp_gingham_r', 'tapes', 1.75, 0.27, (c, r, w, h) => {
  gingham(c, 0, 0, w, h, 3.4, '#f08c96', '#d9262c', '#fdf3f1');
  tear(c, r, w, h, 'lr', 2.6);
}, { alpha: 0.95 });

add('tp_lace', 'tapes', 1.75, 0.34, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#fbd0e2');
  gingham(c, 0, h * 0.5, w, h * 0.5, 2.6, '#f5a3c5', '#ee7fae', '#fde6ef');
  for (let x = 2; x < w; x += 5) { circle(c, x, 6, 1.8, null, '#ee7fae', 0.5); circle(c, x + 2.5, 12, 0.9, '#ee7fae'); }
  tear(c, r, w, h, 'lr', 2.2);
}, TAPE);

/* ───────────── tickets & receipts ───────────── */

add('tk_ticket', 'tickets', 0.95, 0.42, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#fbd3df', 3);
  frame(c, 4, 4, w - 8, h - 8, RED, 1.1, 2);
  box(c, 10, 10, w - 20, h - 20, RED, 1.5);
  text(c, 'TICKET', w / 2, h / 2 + 0.5, 14, '#fff', { f: 'black', a: 'center', b: 'middle' });
  punch(c, 0, h / 2, 4); punch(c, w, h / 2, 4);
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
});

add('tk_fare', 'tickets', 0.62, 0.9, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f9a9cc');
  frame(c, 4, 4, w - 8, h - 8, '#b8336f', 0.7);
  text(c, 'SERIES  Y-864', 10, h - 9, 4, '#b8336f', { rot: -90, w: 700 });
  text(c, 'ADMIT ONE', 19, h - 9, 5.4, '#b8336f', { rot: -90, w: 700 });
  text(c, 'CITY TRANSIT · SINGLE RIDE', 27, h - 9, 3.6, '#b8336f', { rot: -90, w: 700 });
  text(c, 'FARE TICKET', 44, h - 9, 11.5, '#3b0f25', { f: 'black', rot: -90, sx: 0.8 });
  text(c, 'No. 037197', 55, h - 9, 5.4, '#3b0f25', { rot: -90, f: 'mono', w: 700 });
  grain(c, r, 0, 0, w, h, 0.08, 0.5);
  pink(c, w, h, 2.6);
});

add('tk_neon', 'tickets', 0.78, 0.82, (c, r, w, h) => {
  box(c, 0, 0, w, h, NEON);
  ['ALSO', 'ONE', 'EVENT TICKET', 'RIVERDALE CINEMA', 'SAT  APR 27  ’25', 'GEN ADMISSION'].forEach((s, i) => text(c, s, 7, 14 + i * 8.2, 6.4, '#0c2a08', { f: 'mono', w: 700 }));
  text(c, '$3.50     N° 830117', 7, h - 12, 6.4, '#0c2a08', { f: 'mono', w: 700 });
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
  pink(c, w, h, 3.2);
});

add('tk_barcode', 'tickets', 0.56, 0.74, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#fafaf7');
  barcode(c, r, 5, 5, w - 10, 26, INK);
  text(c, 'NONO', w / 2, 44, 11, INK, { f: 'black', a: 'center' });
  barcode(c, r, 5, 49, w - 10, 20, INK);
});

add('tk_boarding', 'tickets', 1.05, 0.42, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f5efe2', 2);
  text(c, 'SKYLINE AIR', 6, 9, 5.4, '#1f55b5', { f: 'black' });
  c.fillStyle = RED; c.beginPath(); c.moveTo(10, 26); c.quadraticCurveTo(26, 10, 44, 22); c.quadraticCurveTo(28, 22, 22, 34); c.fill();
  micro(c, r, 50, 8, 28, 9, 3.2, '#555', 0.9);
  line(c, 82, 3, 82, h - 3, '#999', 0.5, [1.5, 1.5]);
  micro(c, r, 86, 8, 15, 6, 3.4, '#555', 0.9);
  barcode(c, r, 86, 30, 15, 8, INK);
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
});

add('tk_receipt', 'tickets', 1.25, 1.9, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#e8e8e8');
  for (let i = 0; i < 26; i++) { c.fillStyle = `rgba(${r() > 0.5 ? '255,255,255' : '120,120,125'},${0.1 + r() * 0.16})`; c.beginPath(); c.moveTo(r() * w, r() * h); c.lineTo(r() * w, r() * h); c.lineTo(r() * w, r() * h); c.fill(); }
  text(c, 'CORNER STORE', 22, 18, 17, INK, { f: 'serif', rot: 90 });
  text(c, 'LIFESTYLE SHOP · SINCE 2017', 12, 20, 4, '#333', { rot: 90, w: 700 });
  text(c, 'ORDER NO.', 62, 20, 4.4, '#333', { rot: 90, f: 'mono' });
  text(c, 'CT-0144732', 54, 20, 7, INK, { rot: 90, f: 'mono', w: 700 });
  c.save(); c.translate(100, 20); c.rotate(Math.PI / 2); micro(c, r, 0, 0, 44, 6, 3.4, '#444', 0.9); c.restore();
  c.save(); c.translate(112, 120); c.rotate(Math.PI / 2); micro(c, r, 0, 0, 56, 14, 3.6, '#444', 0.9); c.restore();
  c.save(); c.translate(34, 110); c.rotate(Math.PI / 2); barcode(c, r, 0, 0, 44, 16, INK); c.restore();
  text(c, '8 809182 570417', 12, 110, 4, INK, { rot: 90, f: 'mono' });
  scribble(c, r, 40, 70, 60, 90, '#1b1b1b', 1.1, 9);
  text(c, 'THANK YOU FOR SHOPPING!', 8, 150, 3.4, '#444', { rot: 90, w: 700 });
  grain(c, r, 0, 0, w, h, 0.08, 0.5);
  tear(c, r, w, h, 'tb', 2.2);
});

add('tk_pinkreceipt', 'tickets', 0.82, 1.6, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f9d5e3');
  text(c, 'ROSEVALE GENERAL STORE', w / 2, 12, 4.2, '#8a3d5c', { a: 'center', f: 'mono', w: 700 });
  micro(c, r, 14, 17, w - 28, 3, 3.2, '#8a3d5c', 0.8);
  micro(c, r, 8, 34, w - 16, 6, 4, '#8a3d5c', 0.9);
  line(c, 8, 62, w - 8, 62, '#8a3d5c', 0.4, [1.5, 1.5]);
  micro(c, r, 8, 68, w - 16, 7, 4, '#8a3d5c', 0.9);
  text(c, 'TOTAL            $20.93', 8, 106, 4.6, '#6a1f3f', { f: 'mono', w: 700 });
  micro(c, r, 8, 114, w - 16, 6, 3.8, '#8a3d5c', 0.8, 0.6);
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
  tear(c, r, w, h, 'b', 2);
});

add('tk_long', 'tickets', 0.56, 1.3, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f1e3cc');
  frame(c, 5, 5, w - 10, h - 34, '#7a5a3a', 0.5);
  for (let i = 0; i < 4; i++) line(c, 5 + (i + 1) * (w - 10) / 5, 5, 5 + (i + 1) * (w - 10) / 5, h - 29, '#7a5a3a', 0.35);
  for (let j = 0; j < 18; j++) micro(c, r, 7, 10 + j * 5, w - 14, 1, 3, '#5a3f28', 1.1);
  barcode(c, r, 8, h - 22, w - 16, 12, '#3a2a1c');
  text(c, '54782', w / 2, h - 4, 4.6, '#3a2a1c', { a: 'center', f: 'mono', w: 700 });
  grain(c, r, 0, 0, w, h, 0.08, 0.5);
});

add('tk_register', 'tickets', 0.6, 1.25, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f6f5f0');
  barcode(c, r, 8, 8, 24, 10, INK); barcode(c, r, 36, 8, 16, 10, INK);
  micro(c, r, 6, 26, w - 12, 9, 3.6, '#333', 0.9);
  line(c, 6, 62, w - 6, 62, '#333', 0.4, [1.5, 1.5]);
  micro(c, r, 6, 68, w - 12, 8, 3.6, '#333', 0.9);
  barcode(c, r, 8, 100, w - 16, 12, INK);
  text(c, '0865  23-56009', w / 2, 119, 3.6, INK, { a: 'center', f: 'mono' });
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
  tear(c, r, w, h, 'tb', 1.6);
});

add('tk_blue', 'tickets', 1.25, 0.42, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#bfe0f7');
  frame(c, 4, 4, w - 8, h - 8, '#3f7fc0', 0.6);
  box(c, 6, 6, w - 12, 8, '#8cc3ec');
  text(c, 'PUBLIC PROGRAM  /  EXHIBITION NOTICE', 9, 12, 3.8, '#1f4f86', { w: 700 });
  micro(c, r, 9, 20, w - 18, 5, 3.6, '#2f5f96', 0.9);
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
  pink(c, w, h, 2.4);
});

add('tk_pinkyellow', 'tickets', 1.05, 0.34, (c, r, w, h) => {
  box(c, 0, 0, w * 0.72, h, '#f9a9cc'); box(c, w * 0.72, 0, w * 0.28, h, '#f7dc3f');
  micro(c, r, 6, 8, w * 0.6, 5, 4, '#8a2a5c', 1.1);
  text(c, 'Air Mail', w * 0.86, h / 2 + 3, 9, RED, { f: 'script', a: 'center', w: 700 });
  line(c, w * 0.72, 2, w * 0.72, h - 2, '#8a2a5c', 0.4, [1.5, 1.5]);
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
});

add('tk_admit', 'tickets', 0.58, 0.5, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#fafaf7');
  box(c, 4, 4, w - 8, 15, '#2f66d0', 1.5);
  text(c, '54782', w / 2, 15.5, 11, '#fff', { f: 'black', a: 'center' });
  barcode(c, r, 5, 24, w - 10, 21, RED);
});

/* ───────────── labels & notes ───────────── */

add('lb_pink', 'labels', 0.98, 0.62, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f7c6d6', 2);
  c.save(); c.translate(32, 16); c.rotate(-0.08); c.beginPath(); c.ellipse(0, 0, 20, 9, 0, 0, 7); c.strokeStyle = '#a3516f'; c.lineWidth = 0.6; c.stroke();
  text(c, 'PAR AVION', 0, 1.5, 4, '#a3516f', { a: 'center', w: 700 }); c.restore();
  barcode(c, r, 60, 7, 32, 16, INK);
  micro(c, r, 7, 34, 50, 5, 3.6, '#4a2533', 0.9);
  micro(c, r, 62, 30, 30, 3, 3.6, '#4a2533', 0.9);
  barcode(c, r, 62, 46, 30, 6, INK);
  line(c, 6, 28, w - 6, 28, '#a3516f', 0.4);
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
});

add('lb_tag', 'labels', 0.82, 1.5, (c, r, w, h) => {
  // ball chain
  c.save(); c.strokeStyle = '#b9b9b9'; c.lineWidth = 1.5; c.setLineDash([0.1, 2.6]); c.lineCap = 'round';
  c.beginPath(); c.moveTo(w / 2, 34); c.bezierCurveTo(w / 2 - 22, 16, w / 2 - 6, -4, w / 2 + 10, 8); c.bezierCurveTo(w / 2 + 18, 16, w / 2 + 6, 26, w / 2, 34); c.stroke(); c.restore();
  c.fillStyle = '#eef0f1'; c.beginPath(); c.moveTo(14, 30); c.lineTo(w - 14, 30); c.lineTo(w - 2, 44); c.lineTo(w - 2, h - 2); c.lineTo(2, h - 2); c.lineTo(2, 44); c.closePath(); c.fill();
  punch(c, w / 2, 40, 3.2); circle(c, w / 2, 40, 4.4, null, '#c9c9c9', 0.8);
  text(c, 'nono', w / 2, 76, 22, INK, { a: 'center', w: 700, ls: -1 });
  frame(c, 10, 86, w - 20, 40, '#5aa0c8', 0.5);
  micro(c, r, 13, 91, w - 26, 6, 3.3, '#5aa0c8', 0.9);
  for (let i = 0; i < 6; i++) frame(c, 14 + i * 9.5, 113, 6, 6, '#5aa0c8', 0.5, 1);
  barcode(c, r, 12, 132, w - 24, 10, INK);
  grain(c, r, 0, 28, w, h, 0.06, 0.4);
});

add('lb_kraft', 'labels', 0.26, 0.84, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#e9b9a3', 1.5);
  line(c, w / 2, 6, w / 2, h - 6, '#b07a62', 0.5);
  micro(c, r, 5, 10, w - 10, 14, 4.6, '#8a5a44', 1);
  grain(c, r, 0, 0, w, h, 0.09, 0.6);
});

add('lb_grid', 'labels', 0.98, 1.16, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#d9ecf3');
  for (let x = 0; x < w; x += 2.6) line(c, x, 0, x, h, 'rgba(90,150,180,.35)', 0.3);
  for (let y = 0; y < h; y += 2.6) line(c, 0, y, w, y, 'rgba(90,150,180,.35)', 0.3);
  text(c, 'NO. 4037-6', w - 6, 10, 4.6, '#1f55b5', { a: 'right', f: 'mono', w: 700 });
  ['LOT No. 734-17-A', '', 'P/S  A4402-17', 'INV. 2141-63', 'QTY.  12 EA', 'WT.   3.84 KG', 'DIM.  23 × 78 × 3 CM', '', 'A/C  1120', 'S/N  4732-74'].forEach((s, i) => text(c, s, 10, 34 + i * 7.4, 5.2, '#1f55b5', { f: 'mono', w: 700 }));
  grain(c, r, 0, 0, w, h, 0.06, 0.4);
  tear(c, r, w, h, 't', 1.6);
});

add('lb_parcel', 'labels', 0.5, 1.25, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#dff3c4');
  text(c, 'S86  PARCEL No. C-41871', 13, h - 8, 7.4, '#2f9a2f', { rot: -90, f: 'black', sx: 0.72 });
  text(c, '725', 24, h - 8, 9, '#2f9a2f', { rot: -90, f: 'black' });
  text(c, 'RECEIVED  JUN.28.18', 38, h - 12, 9, '#35b535', { rot: -90, f: 'black', sx: 0.7 });
  c.save(); c.translate(42, h - 10); c.rotate(-Math.PI / 2); micro(c, r, 0, 0, 100, 2, 3.4, '#2f9a2f', 1); c.restore();
  frame(c, 3, 3, w - 6, h - 6, '#2f9a2f', 0.5);
  grain(c, r, 0, 0, w, h, 0.1, 0.6);
});

add('lb_blue', 'labels', 0.92, 0.92, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#2f80e0');
  barcode(c, r, 10, 8, 24, 22, '#0f2f6a');
  text(c, 'LBL-4134', 10, 36, 3.6, '#0f2f6a', { f: 'mono', w: 700 });
  grain(c, r, 0, 0, w, h, 0.09, 0.6);
});

add('lb_post', 'labels', 0.6, 0.5, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#eef2f6', 2);
  box(c, 0, 0, w, 14, '#1f55b5', 2);
  c.fillStyle = '#fff'; c.beginPath(); c.moveTo(8, 11); c.lineTo(30, 4); c.lineTo(22, 11); c.fill();
  micro(c, r, 6, 20, w - 12, 5, 4, '#1f55b5', 1.1);
  line(c, 0, h - 5, w, h - 5, RED, 2);
});

add('lb_lined', 'labels', 0.7, 0.98, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#fde4ef');
  frame(c, 5, 5, w - 10, h - 10, '#e0569a', 0.7);
  for (let y = 16; y < h - 8; y += 7.4) line(c, 5, y, w - 5, y, '#e0569a', 0.5);
  line(c, 18, 5, 18, h - 5, '#e0569a', 0.5); line(c, w - 16, 5, w - 16, h - 5, '#e0569a', 0.5);
  grain(c, r, 0, 0, w, h, 0.06, 0.4);
  perforate(c, w, h, 1.2, 4.4);
});

add('lb_pop', 'labels', 1.05, 0.56, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#d42a2a', 7);
  frame(c, 3, 3, w - 6, h - 6, '#f6efe2', 0.8, 5);
  text(c, 'Cherry Pop', w / 2, h / 2 + 6, 24, '#fff', { f: 'script', a: 'center', w: 700 });
  box(c, 6, h - 12, w - 12, 3, '#2f9a4a'); box(c, 6, h - 8, w - 12, 1.6, '#f6efe2');
  grain(c, r, 0, 0, w, h, 0.08, 0.5);
});

add('lb_love', 'labels', 0.82, 0.46, (c, r, w, h) => {
  c.save(); c.translate(w / 2, h / 2); c.rotate(-0.1);
  box(c, -36, -15, 72, 30, '#f4a3c8', 3);
  frame(c, -33, -12, 66, 24, '#c2317a', 0.7, 2);
  text(c, 'LOVE', 0, 3, 16, '#f7dc3f', { f: 'black', a: 'center', stroke: '#c2317a', sw: 2 });
  text(c, 'SWEET DAYS', 0, 10.5, 3.6, '#c2317a', { a: 'center', w: 700, ls: 0.6 });
  c.restore();
});

add('lb_green', 'labels', 0.3, 0.84, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f1e9d8', 1.5);
  box(c, 3, 3, w - 6, h - 6, '#2f9a4a');
  box(c, 6, 8, w - 12, 22, '#f6c1d4'); box(c, 6, 34, w - 12, 22, '#f7dc3f');
  micro(c, r, 6, 62, w - 12, 4, 4.4, '#e9ffd0', 1.2);
});

add('lb_sport', 'labels', 1.0, 1.3, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f6f5f0');
  box(c, 5, 5, w - 10, 6, RED); box(c, 5, 13, w - 10, 3, '#f29b9b');
  box(c, 5, 20, w - 10, 52, '#2a8fd8');
  text(c, 'NONO', w / 2, 52, 28, '#fff', { f: 'black', a: 'center', rot: -6, sx: 0.9 });
  c.strokeStyle = '#fff'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(20, 62); c.lineTo(w - 20, 56); c.stroke();
  box(c, 5, 76, w - 10, 3, '#2a8fd8'); box(c, 5, 81, w - 10, 6, RED);
  micro(c, r, 8, 94, w - 16, 7, 3.6, '#2a4a7a', 0.9);
  grain(c, r, 0, 0, w, h, 0.06, 0.4);
});

add('lb_poem', 'labels', 1.2, 1.35, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#eeebe1');
  for (let i = 0; i < 4; i++) scribble(c, r, 20 + i * 6, 22 + i * 24, w - 50 - i * 8, 22, '#3a3a3a', 0.9, 6);
  line(c, w - 34, h - 26, w - 12, h - 30, '#3a3a3a', 0.6);
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
  perforate(c, w, h, 1.4, 5);
});

add('lb_zip', 'labels', 1.3, 0.72, (c, r, w, h) => {
  text(c, 'Zippy', w / 2 - 2, h * 0.62, 50, RED, { f: 'script', a: 'center', w: 700, rot: -10 });
  c.strokeStyle = RED; c.lineWidth = 2.2; c.lineCap = 'round';
  c.beginPath(); c.moveTo(14, h - 10); c.quadraticCurveTo(w / 2, h - 2, w - 10, h * 0.42); c.stroke();
});

add('lb_cards', 'labels', 1.15, 1.3, (c, r, w, h) => {
  c.strokeStyle = RED; c.lineWidth = 0.8; c.beginPath(); c.moveTo(60, 30); c.bezierCurveTo(40, 0, 80, -6, 64, 30); c.stroke();
  box(c, 4, 30, 56, 96, '#eceae4', 2); frame(c, 4, 30, 56, 96, '#cfcdc6', 0.4, 2);
  text(c, 'Package', 9, 42, 7.4, '#555'); text(c, 'Design Notes', 9, 50, 7.4, '#555');
  text(c, '(all-in-one)', 9, 56, 3.8, '#777');
  [['#f29bc9', 64], ['#57d6c2', 70], ['#57d6c2', 78], ['#f29bc9', 84], ['#57d6c2', 92]].forEach(([col, y], i) => box(c, 8, y, 36 + (i % 2) * 8, 4, col));
  box(c, 56, 34, 56, 38, '#f1efe9', 2);
  gingham(c, 60, 38, 48, 14, 3.4, '#f6a5bf', '#e8314f', '#fde4ec');
  for (let i = 0; i < 4; i++) box(c, 60 + i * 12.4, 55, 10.6, 13, ['#57d6c2', '#f29bc9', '#f7dc3f', '#8ec5ff'][i]);
  box(c, 30, 76, 48, 46, '#f4f2ec', 1.5); frame(c, 30, 76, 48, 46, '#cfcdc6', 0.4, 1.5);
  text(c, 'DESIGN INSIGHT', 34, 86, 4.2, '#555', { w: 700 });
  box(c, 34, 92, 32, 3.4, '#f29bc9'); box(c, 34, 98, 24, 3.4, '#57d6c2');
  micro(c, r, 34, 106, 38, 4, 3.2, '#777', 0.8);
  box(c, 76, 76, 36, 46, '#eceae4', 1.5);
  for (let i = 5; i > 0; i--) circle(c, 94, 96, i * 3.2, i % 2 ? '#57d6c2' : '#f29bc9');
});

add('lb_emboss', 'labels', 1.6, 0.3, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#e6e3db', h / 2);
  frame(c, 0.5, 0.5, w - 1, h - 1, 'rgba(0,0,0,.14)', 0.6, h / 2);
  text(c, '@nono_archive', w / 2, h / 2 + 1.2, 20, 'rgba(0,0,0,.16)', { a: 'center', b: 'middle', f: 'mono', w: 700, ls: -0.6 });
  text(c, '@nono_archive', w / 2, h / 2 - 0.6, 20, '#efede6', { a: 'center', b: 'middle', f: 'mono', w: 700, ls: -0.6 });
});

add('lb_index', 'labels', 1.0, 2.62, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#45f535');
  box(c, 0, 0, w, 16, 'rgba(255,255,255,.18)');
  ['ARCHIVE / 01', 'PROJECT / 02', 'STUDIO / / 03', 'DESIGN / / 04', 'INDEX / 05'].forEach((s, i) => text(c, s, 14, 82 + i * 18.4, 10.4, '#134a12', { f: 'black', ls: 0.4 }));
  text(c, 'LIMITED EDITION PRINT / 2026', 12, h - 26, 4.2, '#134a12', { w: 700, ls: 0.5 });
}, { alpha: 0.88 });

add('card_greet', 'labels', 1.75, 2.35, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#e9e8e3');
  text(c, 'Season’s', w - 16, 16, 15, INK, { rot: 90, w: 700, ls: -0.5 });
  text(c, 'Greetings', w - 30, 16, 15, INK, { rot: 90, w: 700, ls: -0.5 });
  text(c, '12.25 / 2026', w - 44, 16, 15, INK, { rot: 90, w: 700, ls: -0.5 });
  box(c, 22, 118, 120, 96, '#d7e1ee');
  const tri = (x, y, s, col) => { c.fillStyle = col; c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 1.5, y); c.lineTo(x, y + s); c.fill(); };
  for (let i = 0; i < 4; i++) tri(22 + i * 22, 160 - i * 2, 34 - i * 6, '#e78be0');
  for (let i = 0; i < 4; i++) tri(22 + i * 22, 190 - i * 9, 30 - i * 6, '#f2d92f');
  starPath(c, 128, 166, 6, 2.6); c.fillStyle = '#263a3a'; c.fill();
  grain(c, r, 0, 0, w, h, 0.05, 0.4);
});

/* ───────────── envelopes ───────────── */

add('ev_pink', 'envelopes', 1.55, 2.7, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f6c5d1');
  c.strokeStyle = 'rgba(190,110,135,.5)'; c.lineWidth = 0.7;
  c.beginPath(); c.moveTo(w, 2); c.lineTo(w * 0.52, h * 0.5); c.lineTo(w, h - 2); c.stroke();
  c.fillStyle = 'rgba(255,255,255,.14)'; c.beginPath(); c.moveTo(w, 2); c.lineTo(w * 0.52, h * 0.5); c.lineTo(w, h - 2); c.fill();
  box(c, w * 0.5, h * 0.62, 34, 50, '#f2dc3a');
  c.save(); c.translate(w * 0.5 + 6, h * 0.62 + 4); micro(c, r, 0, 0, 22, 10, 4.2, '#5a4a10', 1.1); c.restore();
  box(c, w * 0.28, h * 0.66, 14, 36, '#f4efe6');
  c.save(); c.translate(w * 0.28 + 3, h * 0.66 + 4); micro(c, r, 0, 0, 8, 7, 4, '#555', 0.9); c.restore();
  grain(c, r, 0, 0, w, h, 0.07, 0.5);
});

add('ev_red', 'envelopes', 1.6, 2.4, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#d92a22', 3);
  for (let i = 0; i < 40; i++) { c.fillStyle = `rgba(255,${120 + r() * 80},${100 + r() * 60},${0.05 + r() * 0.13})`; c.beginPath(); c.moveTo(r() * w, r() * h); c.lineTo(r() * w, r() * h); c.lineTo(r() * w, r() * h); c.fill(); }
  box(c, 26, 20, 34, 112, '#f4f1ea');
  c.save(); c.translate(52, 28); c.rotate(Math.PI / 2); barcode(c, r, 0, 0, 96, 20, INK); c.restore();
  c.save(); c.translate(72, 30); c.rotate(Math.PI / 2); micro(c, r, 0, 0, 64, 3, 3.6, '#f4c9c4', 0.9); c.restore();
  text(c, '▲▲', 84, 44, 8, '#f4f1ea', { rot: 90 });
  c.save(); c.translate(100, 60); c.rotate(Math.PI / 2); micro(c, r, 0, 0, 70, 4, 3.6, '#f4c9c4', 0.9); c.restore();
  grain(c, r, 0, 0, w, h, 0.06, 0.4);
});

add('ev_air', 'envelopes', 1.6, 1.0, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#fbd3df');
  c.save(); c.beginPath(); c.rect(0, 0, w, h); c.rect(5, 5, w - 10, h - 10); c.clip('evenodd');
  for (let i = -20; i < w + 20; i += 12) { c.fillStyle = (i / 12) % 2 ? RED : '#2f9a4a'; c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 6, 0); c.lineTo(i + 6 - h, h); c.lineTo(i - h, h); c.fill(); }
  c.restore();
  box(c, 12, 30, w * 0.6, 12, '#f7a9c5'); box(c, 12, 48, w * 0.72, 12, '#57e04a'); box(c, 12, 66, w * 0.66, 10, '#f7a9c5');
  text(c, 'PRIMA', 50, 60, 27, '#1f7a2f', { f: 'serif', a: 'center', rot: -8, stroke: '#f6fbe9', sw: 2.4 });
  box(c, w - 40, 12, 28, 34, '#fbeef0'); circle(c, w - 26, 26, 8, '#e8314f'); ellipse(c, w - 26, 38, 9, 3, '#3d9a4a');
  scribble(c, r, 20, 12, 90, 20, 'rgba(60,60,60,.6)', 0.6, 8);
  for (let i = 0; i < 5; i++) c.beginPath(), c.arc(w - 54, 30, 6 + i * 3, -0.6, 0.9), c.strokeStyle = 'rgba(40,40,40,.5)', c.lineWidth = 0.5, c.stroke();
  grain(c, r, 0, 0, w, h, 0.08, 0.5);
  tear(c, r, w, h, 'tblr', 1.8);
});

add('ev_kraft', 'envelopes', 1.25, 0.82, (c, r, w, h) => {
  box(c, 0, 0, w, h, '#f1c94a', 2);
  c.strokeStyle = 'rgba(120,90,20,.45)'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(1, 1); c.lineTo(w / 2, h * 0.56); c.lineTo(w - 1, 1); c.stroke();
  box(c, w - 30, 8, 20, 24, RED); frame(c, w - 28, 10, 16, 20, '#fff', 0.6);
  micro(c, r, 14, h - 26, 50, 4, 4.6, '#6a4f10', 1.1);
  grain(c, r, 0, 0, w, h, 0.09, 0.6);
});

/* ───────────── stickers (die-cut) ───────────── */

const berry = (c, cx, cy, s, body, seed) => {
  c.beginPath(); c.moveTo(cx, cy + s * 1.15);
  c.bezierCurveTo(cx - s * 1.3, cy + s * 0.2, cx - s * 1.05, cy - s * 0.85, cx, cy - s * 0.7);
  c.bezierCurveTo(cx + s * 1.05, cy - s * 0.85, cx + s * 1.3, cy + s * 0.2, cx, cy + s * 1.15);
  c.closePath();
  if (body) {
    c.fillStyle = body; c.fill();
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - (j > 2); i++) ellipse(c, cx - s * 0.6 + i * s * 0.4 + (j % 2) * s * 0.2, cy - s * 0.3 + j * s * 0.32, s * 0.05, s * 0.09, seed);
    for (let i = 0; i < 5; i++) ellipse(c, cx + Math.cos((i * 45 + 180) * Math.PI / 180) * s * 0.4, cy - s * 0.78 + Math.abs(i - 2) * s * 0.07, s * 0.32, s * 0.13, '#3d9a4a', i * 45);
  }
};

const sticker = (id, w, h, outline, paint, cat = 'stickers') => add(id, cat, w, h, (c, r, cw, ch) => {
  dieCut(c, (cc) => outline(cc, cw, ch), 3.2);
  paint(c, r, cw, ch);
});

sticker('sk_orange', 0.6, 0.64, (c, w, h) => { c.beginPath(); c.arc(w / 2, h / 2 + 3, 21, 0, 7); }, (c, r, w, h) => {
  const g = c.createRadialGradient(w * 0.4, h * 0.42, 2, w / 2, h / 2 + 3, 22); g.addColorStop(0, '#ffc05a'); g.addColorStop(1, '#f07c12');
  circle(c, w / 2, h / 2 + 3, 21, null); c.fillStyle = g; c.fill();
  ellipse(c, w / 2 + 5, 11, 8, 3.4, '#3d9a4a', -25); circle(c, w / 2, 14, 1.6, '#5a3a14');
});

sticker('sk_strawberry', 0.58, 0.7, (c, w, h) => berry(c, w / 2, h / 2, 21), (c, r, w, h) => berry(c, w / 2, h / 2, 21, '#e0262e', '#f8e08a'));
sticker('sk_pinkberry', 0.58, 0.7, (c, w, h) => berry(c, w / 2, h / 2, 21), (c, r, w, h) => {
  berry(c, w / 2, h / 2, 21, '#f47fb0', '#c2316f');
  circle(c, w / 2 - 6, h / 2 + 6, 1.5, '#5a2038'); circle(c, w / 2 + 6, h / 2 + 6, 1.5, '#5a2038');
});

sticker('sk_pear', 0.6, 0.7, (c, w, h) => { c.beginPath(); c.ellipse(w / 2, h * 0.62, 21, 20, 0, 0, 7); c.ellipse(w / 2, h * 0.34, 13, 14, 0, 0, 7); }, (c, r, w, h) => {
  ellipse(c, w / 2, h * 0.62, 21, 20, '#9bd43a'); ellipse(c, w / 2, h * 0.34, 13, 14, '#9bd43a');
  ellipse(c, w / 2 - 6, h * 0.52, 6, 9, 'rgba(255,255,255,.3)');
  line(c, w / 2, h * 0.16, w / 2 + 2, h * 0.06, '#5a3a14', 1.6);
  circle(c, w / 2 - 7, h * 0.6, 1.8, '#274a10'); circle(c, w / 2 + 7, h * 0.6, 1.8, '#274a10');
  c.strokeStyle = '#274a10'; c.lineWidth = 1; c.beginPath(); c.arc(w / 2, h * 0.64, 4, 0.2, Math.PI - 0.2); c.stroke();
});

sticker('sk_star', 0.66, 0.66, (c, w, h) => starPath(c, w / 2, h / 2 + 2, 27, 12.5), (c, r, w, h) => {
  starPath(c, w / 2, h / 2 + 2, 27, 12.5); c.fillStyle = '#f7d92c'; c.fill(); c.strokeStyle = '#d24a2a'; c.lineWidth = 1.6; c.lineJoin = 'round'; c.stroke();
});

sticker('sk_duck', 0.78, 0.9, (c, w, h) => { c.beginPath(); c.ellipse(w * 0.5, h * 0.68, 28, 20, 0, 0, 7); c.ellipse(w * 0.36, h * 0.28, 11, 12, 0, 0, 7); c.rect(w * 0.3, h * 0.3, 14, 30); c.rect(w * 0.1, h * 0.26, 14, 8); }, (c, r, w, h) => {
  ellipse(c, w * 0.5, h * 0.68, 28, 20, '#f7f4ea'); box(c, w * 0.3, h * 0.3, 14, 30, '#f7f4ea'); ellipse(c, w * 0.36, h * 0.28, 11, 12, '#f7f4ea');
  c.fillStyle = '#f2c62c'; c.beginPath(); c.moveTo(w * 0.28, h * 0.27); c.lineTo(w * 0.09, h * 0.31); c.lineTo(w * 0.28, h * 0.35); c.fill();
  circle(c, w * 0.37, h * 0.25, 1.6, '#222'); circle(c, w * 0.44, h * 0.33, 3.4, 'rgba(244,150,170,.6)');
  c.strokeStyle = '#c9b89a'; c.lineWidth = 0.9; c.beginPath(); c.arc(w * 0.56, h * 0.66, 14, 0.2, 2.6); c.stroke();
  c.beginPath(); c.ellipse(w * 0.5, h * 0.68, 28, 20, 0, 0, 7); c.strokeStyle = '#d9a08c'; c.lineWidth = 0.8; c.stroke();
});

sticker('sk_flowers', 1.0, 0.7, (c, w, h) => { c.beginPath(); c.roundRect(4, 6, w - 8, h - 10, 14); }, (c, r, w, h) => {
  for (let i = 0; i < 7; i++) ellipse(c, 16 + i * 12, h - 14 - (i % 2) * 4, 12, 5, i % 2 ? '#3d9a4a' : '#57b85a', i * 40 - 60);
  line(c, 30, h - 20, 30, 30, '#3d9a4a', 1.4); line(c, 68, h - 20, 66, 26, '#3d9a4a', 1.4);
  bloom(c, 30, 24, 12, '#f6a5cf', '#f7d23c'); bloom(c, 68, 22, 13, '#f8bfdc', '#f7d23c');
});

sticker('sk_heartface', 0.82, 0.8, (c, w, h) => heartPath(c, w / 2, h / 2, 30), (c, r, w, h) => {
  heartPath(c, w / 2, h / 2, 30); c.fillStyle = '#ef6fc4'; c.fill(); c.strokeStyle = '#33290f'; c.lineWidth = 2.6; c.lineJoin = 'round'; c.stroke();
  c.save(); heartPath(c, w / 2, h / 2, 30); c.clip(); grain(c, r, 0, 0, w, h, 0.2, 0.8); c.restore();
  ellipse(c, w / 2 - 10, h / 2 - 6, 2.2, 4, '#33290f'); ellipse(c, w / 2 + 8, h / 2 - 8, 2.2, 4, '#33290f');
  c.strokeStyle = '#33290f'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(w / 2 - 14, h / 2 + 12); c.quadraticCurveTo(w / 2, h / 2 + 4, w / 2 + 16, h / 2 + 4); c.stroke();
});

sticker('sk_word', 1.25, 0.9, (c, w, h) => { c.beginPath(); c.roundRect(6, 8, w - 12, h - 16, 18); }, (c, r, w, h) => {
  text(c, 'My', 20, 38, 30, '#e8479f', { f: 'script', w: 700, rot: -8, stroke: '#fff', sw: 3 });
  text(c, 'Darling', w / 2 + 4, 66, 31, '#3f7fe0', { f: 'serif', a: 'center', rot: -5, stroke: '#16306a', sw: 1.6 });
  heartPath(c, 78, 28, 5); c.fillStyle = RED; c.fill();
  starPath(c, 98, 24, 4, 1.8); c.fillStyle = '#f7d92c'; c.fill();
});

sticker('sk_frog', 0.7, 0.86, (c, w, h) => { c.beginPath(); c.ellipse(w / 2, h * 0.58, 26, 28, 0, 0, 7); c.arc(w * 0.3, h * 0.22, 10, 0, 7); c.arc(w * 0.7, h * 0.22, 10, 0, 7); }, (c, r, w, h) => {
  ellipse(c, w / 2, h * 0.58, 26, 28, '#57c84a'); circle(c, w * 0.3, h * 0.22, 10, '#57c84a'); circle(c, w * 0.7, h * 0.22, 10, '#57c84a');
  circle(c, w * 0.3, h * 0.22, 6, '#fff'); circle(c, w * 0.7, h * 0.22, 6, '#fff'); circle(c, w * 0.3, h * 0.22, 3, '#1c1c1c'); circle(c, w * 0.7, h * 0.22, 3, '#1c1c1c');
  c.strokeStyle = '#1c3a14'; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath(); c.arc(w / 2, h * 0.52, 15, 0.3, Math.PI - 0.3); c.stroke();
  ellipse(c, w / 2, h * 0.86, 16, 6, '#3fae36');
});

/* ───────────── fabric (embroidered patches) ───────────── */

add('fb_heart', 'fabric', 0.62, 0.62, (c, r, w, h) => {
  heartPath(c, w / 2, h / 2, 24); c.fillStyle = '#c9202c'; c.fill();
  c.save(); heartPath(c, w / 2, h / 2, 24); c.clip();
  for (let y = 0; y < h; y += 3) for (let x = (y / 3) % 2 * 1.5; x < w; x += 3) circle(c, x, y, 0.75, '#f4c6c9');
  c.restore();
  c.save(); c.globalCompositeOperation = 'destination-out';
  for (let i = 0; i < 34; i++) { const a = i / 34 * Math.PI * 2; circle(c, w / 2 + Math.cos(a) * 28, h / 2 - 2 + Math.sin(a) * 27, 2.2, '#000'); }
  c.restore();
});

add('fb_patch', 'fabric', 0.42, 0.52, (c, r, w, h) => {
  c.beginPath(); c.roundRect(1, 1, w - 2, h - 2, 3); stitched(c, r, '#1c1c1c', '#3a3a3a', '#000', [0, 0, w, h], 0);
  heartPath(c, w / 2, h / 2, 13); stitched(c, r, '#e9e6dc', '#fff', '#bdb9ad', [0, 0, w, h], 60);
});

add('fb_purple', 'fabric', 0.56, 0.62, (c, r, w, h) => {
  c.beginPath(); c.rect(1, 1, w - 2, h - 2); stitched(c, r, '#8f7fd0', '#b0a3ea', '#6a5ab0', [0, 0, w, h], 90, false);
  tear(c, r, w, h, 'tblr', 1.4);
});

add('fb_mint', 'fabric', 0.6, 0.6, (c, r, w, h) => {
  c.beginPath(); c.arc(w / 2, h / 2, 26, 0, 7); stitched(c, r, '#f6f1ee', '#fff', '#d9d0cc', [0, 0, w, h], 30);
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(w / 2, h / 2); c.arc(w / 2, h / 2, 24, i * 1.047, i * 1.047 + 0.5); c.closePath(); stitched(c, r, '#d9262c', '#f0565a', '#a8161c', [0, 0, w, h], i * 60, false); }
  circle(c, w / 2, h / 2, 6, '#f6f1ee');
});

add('fb_cane', 'fabric', 0.42, 0.78, (c, r, w, h) => {
  c.save(); c.lineCap = 'round'; c.lineWidth = 9; c.strokeStyle = '#f6f1ee';
  const path = () => { c.beginPath(); c.moveTo(12, h - 8); c.lineTo(22, 26); c.arc(30, 20, 9, Math.PI * 0.95, Math.PI * 2.05); };
  path(); c.stroke();
  c.lineWidth = 9; c.strokeStyle = '#d9262c'; c.setLineDash([5, 7]); c.lineCap = 'butt'; path(); c.stroke();
  c.restore();
});

add('fb_snow', 'fabric', 0.62, 0.62, (c, r, w, h) => {
  c.save(); c.translate(w / 2, h / 2); c.strokeStyle = '#2f8fe0'; c.lineCap = 'round';
  for (let i = 0; i < 6; i++) { c.rotate(Math.PI / 3); c.lineWidth = 4.6; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -25); c.stroke(); c.lineWidth = 3.4; c.beginPath(); c.moveTo(0, -14); c.lineTo(7, -21); c.moveTo(0, -14); c.lineTo(-7, -21); c.stroke(); }
  c.restore(); circle(c, w / 2, h / 2, 4.6, '#8cc8f6');
});

add('fb_gift', 'fabric', 0.82, 0.8, (c, r, w, h) => {
  c.beginPath(); c.ellipse(w * 0.3, h * 0.36, 20, 18, -0.3, 0, 7); c.ellipse(w * 0.7, h * 0.36, 20, 18, 0.3, 0, 7); c.roundRect(12, h * 0.4, w - 24, h * 0.52, 7);
  stitched(c, r, '#d92630', '#f0565e', '#a01620', [0, 0, w, h], 90);
  c.beginPath(); c.rect(w / 2 - 4, h * 0.36, 8, h * 0.56); stitched(c, r, '#f2cf3a', '#fbe88a', '#c9a31c', [0, 0, w, h], 0, false);
  for (let i = 0; i < 8; i++) { c.beginPath(); c.ellipse(w / 2 + Math.cos(i * 0.785) * 7, h * 0.33 + Math.sin(i * 0.785) * 6, 7, 3.2, i * 0.785, 0, 7); stitched(c, r, '#35a544', '#6fd07a', '#1f7a2f', [0, 0, w, h], i * 45, false); }
  circle(c, w / 2, h * 0.33, 3, '#f2cf3a');
});

const starPatch = (id, col, light, dark) => add(id, 'fabric', 0.64, 0.64, (c, r, w, h) => { starPath(c, w / 2, h / 2 + 2, 29, 12.5); stitched(c, r, col, light, dark, [0, 0, w, h], 70); });
starPatch('fb_star_pink', '#f29bc9', '#fbd0e4', '#d2669f');
starPatch('fb_star_red', '#e03a34', '#f47a70', '#a81c1c');

add('fb_hat', 'fabric', 0.66, 0.6, (c, r, w, h) => {
  c.beginPath(); c.moveTo(8, h - 14); c.quadraticCurveTo(w / 2, -16, w - 8, h - 14); c.closePath(); stitched(c, r, '#e03a34', '#f47a70', '#a81c1c', [0, 0, w, h], 80);
  c.beginPath(); c.roundRect(4, h - 18, w - 8, 13, 6); stitched(c, r, '#f7f4ee', '#fff', '#d0cbc2', [0, 0, w, h], 0);
  c.beginPath(); c.arc(w / 2 + 2, 9, 6, 0, 7); stitched(c, r, '#f7f4ee', '#fff', '#d0cbc2', [0, 0, w, h], 0);
});

add('fb_tree', 'fabric', 0.9, 1.35, (c, r, w, h) => {
  c.beginPath(); c.rect(w / 2 - 7, h - 26, 14, 22); stitched(c, r, '#4fc0d8', '#9be0ee', '#2f8fa8', [0, 0, w, h], 0);
  c.beginPath();
  [[30, 22, 16], [58, 44, 27], [88, 72, 37]].forEach(([base, top, half]) => { c.moveTo(w / 2, top - 14); c.lineTo(w / 2 + half, base + 22); c.lineTo(w / 2 - half, base + 22); c.closePath(); });
  stitched(c, r, '#2fae4a', '#6fd47a', '#1c7a30', [0, 0, w, h], 75);
  starPath(c, w / 2, 14, 11, 5); stitched(c, r, '#f4d32c', '#fbec8a', '#c9a31c', [0, 0, w, h], 30);
  [[w / 2 + 8, 52, '#e0262e'], [w / 2 - 10, 62, '#f4d32c'], [w / 2 - 4, 84, '#f4d32c'], [w / 2 + 14, 80, '#2f8fe0'], [w / 2 - 18, 100, '#e0262e'], [w / 2 + 4, 104, '#f29bc9'], [w / 2 + 24, 102, '#f4d32c']].forEach(([x, y, col]) => circle(c, x, y, 4.2, col));
});

add('fb_gingham', 'fabric', 1.75, 2.1, (c, r, w, h) => {
  gingham(c, 0, 0, w, h, 8.8, '#f4b3d6', '#d92a2a', '#2f86d8');
  grain(c, r, 0, 0, w, h, 0.12, 0.7);
  tear(c, r, w, h, 'tblr', 1.4);
});

add('fb_fuzzy', 'fabric', 0.95, 0.7, (c, r, w, h) => {
  box(c, 3, 3, w - 6, h - 6, '#f39cc8', 5);
  c.lineCap = 'round';
  for (let i = 0; i < 2600; i++) {
    const x = r() * w; const y = r() * h; const a = r() * 6.28;
    c.strokeStyle = ['#f7b6d8', '#ee82b8', '#fbd0e6'][Math.floor(r() * 3)]; c.lineWidth = 0.5;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * 3, y + Math.sin(a) * 3); c.stroke();
  }
});

export const SCRAPS = S;
export const SCRAP = Object.fromEntries(S.map((s) => [s.id, s]));
export const PPU = 380; // texture pixels per world unit

const cache = new Map();

/** Renders (once) and returns the canvas for a scrap. */
export function scrapCanvas(def) {
  if (cache.has(def.id)) return cache.get(def.id);
  const cv = document.createElement('canvas');
  cv.width = Math.max(8, Math.round(def.w * PPU));
  cv.height = Math.max(8, Math.round(def.h * PPU));
  const c = cv.getContext('2d', { willReadFrequently: true });
  c.scale(PPU / 100, PPU / 100);
  let seed = 7;
  for (const ch of def.id) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  def.draw(c, rng(seed), def.w * 100, def.h * 100);
  cache.set(def.id, cv);
  return cv;
}

/**
 * Applies the images from loadArt(): a name matching a scrap id replaces its
 * drawing, any other name (bar the book parts) is added as a new scrap. Call
 * before anything is drawn.
 */
export function applyArt(images) {
  for (const [name, img] of Object.entries(images)) {
    if (BOOK_PARTS.includes(name)) continue;
    const ratio = img.naturalHeight / img.naturalWidth;
    const draw = (c, r, w, h) => c.drawImage(img, 0, 0, w, h);
    const def = SCRAP[name];
    if (def) {
      def.draw = draw;
      def.h = def.w * ratio;
    } else {
      const added = { id: name, cat: categoryFor(name), w: NEW_SCRAP_WIDTH, h: NEW_SCRAP_WIDTH * ratio, draw };
      S.push(added);
      SCRAP[name] = added;
    }
  }
}
