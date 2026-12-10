// Procedural textures for the book itself: fuzzy cover, knit lining, the
// heart charm and page paper. Nothing here touches the DOM beyond creating a
// canvas, so the heavy ones (bookPixels) also run inside fur.worker.js.
import { rng, heartPath } from './draw.js';

const canvas = (w, h) => {
  const cv = typeof document === 'undefined' ? new OffscreenCanvas(w, h) : document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  return [cv, cv.getContext('2d', { willReadFrequently: true })];
};

/** Raw pixels in the bottom-up row order a GPU data texture expects. */
function pixels(data, width, height) {
  const out = new Uint8Array(data.length);
  const row = width * 4;
  for (let y = 0; y < height; y++) out.set(data.subarray(y * row, (y + 1) * row), (height - 1 - y) * row);
  return { data: out, width, height };
}

/** The X-shaped ribbon plus the strap that wraps round the opening edge. */
function ribbonMask(W, H) {
  const [cv, c] = canvas(W, H);
  c.filter = 'blur(7px)';
  c.strokeStyle = '#fff';
  c.lineCap = 'round';
  c.lineWidth = W * 0.15;
  c.beginPath();
  c.moveTo(W * 0.17, H * 0.21); c.lineTo(W * 0.83, H * 0.8);
  c.moveTo(W * 0.83, H * 0.21); c.lineTo(W * 0.17, H * 0.8);
  c.stroke();
  c.lineCap = 'butt';
  c.lineWidth = H * 0.13;
  c.beginPath(); c.moveTo(-20, H * 0.505); c.lineTo(W + 20, H * 0.505); c.stroke();
  return c.getImageData(0, 0, W, H).data;
}

/**
 * RGBA fur map. RGB is strand colour; alpha is strand height, which the
 * stacked "shell" planes threshold at rising levels so the pile gets thinner
 * towards the tips and the silhouette comes out fuzzy.
 */
export function furPixels(W = 800, H = 1040, margin = 34) {
  const r = rng(11);
  const mask = ribbonMask(W, H);
  const maskAt = (x, y) => mask[(Math.floor(y) * W + Math.floor(x)) * 4] / 255;

  const [cv, c] = canvas(W, H);
  c.fillStyle = '#e57ccd';
  c.fillRect(0, 0, W, H);
  c.lineCap = 'round';
  // Strands are laid in batches: a handful of pen styles, each stroked as one
  // long path. Same look as stroking them one by one, at a fraction of the cost.
  const strands = (count, styles, rounds, pick) => {
    const per = Math.ceil(count / (styles.length * rounds));
    for (let round = 0; round < rounds; round++) {
      for (const st of styles) {
        c.strokeStyle = st.col; c.lineWidth = st.lw; c.globalAlpha = st.alpha;
        c.beginPath();
        for (let i = 0; i < per; i++) {
          const s = pick();
          if (!s) continue;
          c.moveTo(s[0], s[1]);
          c.lineTo(s[0] + Math.cos(s[3]) * s[2], s[1] + Math.sin(s[3]) * s[2]);
        }
        c.stroke();
      }
    }
    c.globalAlpha = 1;
  };
  const pens = (n, make) => Array.from({ length: n }, make);
  // broad light and dark drifts, so the pile doesn't read as a flat fill
  for (let i = 0; i < 70; i++) {
    const x = r() * W; const y = r() * H; const rad = 60 + r() * 140;
    const g = c.createRadialGradient(x, y, 0, x, y, rad);
    const tone = r() > 0.5 ? '255,215,245' : '170,40,140';
    g.addColorStop(0, `rgba(${tone},${0.1 + r() * 0.1})`); g.addColorStop(1, `rgba(${tone},0)`);
    c.fillStyle = g; c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const seg = [0, 0, 0, 0];
  strands(60000, pens(40, () => ({ col: `hsl(${313 + r() * 7} 70% ${64 + r() * 15}%)`, lw: 0.7 + r() * 1.1, alpha: 0.55 + r() * 0.45 })), 5, () => {
    seg[0] = r() * W; seg[1] = r() * H; seg[2] = 7 + r() * 13;
    seg[3] = 1.1 + r() * 1.1 + Math.sin(seg[0] * 0.012 + seg[1] * 0.009) * 0.5;
    return seg;
  });
  // soft shadow where the ribbon presses into the pile
  const [sv, sc] = canvas(W, H);
  const sd = sc.createImageData(W, H);
  for (let i = 0; i < W * H; i++) { sd.data[i * 4] = 130; sd.data[i * 4 + 1] = 20; sd.data[i * 4 + 2] = 110; sd.data[i * 4 + 3] = mask[i * 4] * 0.4; }
  sc.putImageData(sd, 0, 0);
  c.save(); c.filter = 'blur(9px)'; c.drawImage(sv, 5, 9); c.restore();
  strands(90000, pens(40, () => ({ col: `hsl(${314 + r() * 8} 82% ${77 + r() * 10}%)`, lw: 0.7 + r() * 1.3, alpha: 0.6 + r() * 0.4 })), 5, () => {
    seg[0] = r() * W; seg[1] = r() * H;
    if (maskAt(seg[0], seg[1]) < 0.35 + r() * 0.3) return null; // only on the ribbon
    seg[2] = 7 + r() * 15; seg[3] = r() * 6.28;
    return seg;
  });
  // strand heights at a coarser grain, so tufts are a few pixels across
  const gw = Math.round(W / 2.6); const gh = Math.round(H / 2.6);
  const [nv, nc] = canvas(gw, gh);
  const nd = nc.createImageData(gw, gh);
  for (let i = 0; i < gw * gh; i++) { const v = Math.pow(r(), 0.75) * 255; nd.data[i * 4] = v; nd.data[i * 4 + 1] = v; nd.data[i * 4 + 2] = v; nd.data[i * 4 + 3] = 255; }
  nc.putImageData(nd, 0, 0);
  const [hv, hc] = canvas(W, H);
  hc.imageSmoothingEnabled = true;
  hc.drawImage(nv, 0, 0, W, H);
  const noise = hc.getImageData(0, 0, W, H).data;

  const img = c.getImageData(0, 0, W, H);
  const rad = 34;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      // signed distance to the rounded cover outline
      const qx = Math.abs(x - W / 2) - (W / 2 - margin - rad);
      const qy = Math.abs(y - H / 2) - (H / 2 - margin - rad);
      const d = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rad;
      const m = mask[i] / 255;
      let hgt = (noise[i] / 255) * (0.5 + 0.5 * m);
      if (d > 0) hgt *= Math.max(0, 1 - d / margin) ** 1.1; // fringe past the edge
      else hgt = Math.max(hgt, 0.08); // solid undercoat inside
      img.data[i + 3] = Math.round(hgt * 255);
    }
  }
  // handed over as raw pixels: a canvas would premultiply and coarsen the colour
  return pixels(img.data, W, H);
}

export function liningPixels(W = 512, H = 660) {
  const r = rng(5);
  const [cv, c] = canvas(W, H);
  c.fillStyle = '#e679cf';
  c.fillRect(0, 0, W, H);
  for (let y = 6; y < H; y += 26) {
    c.strokeStyle = 'rgba(255,200,242,.2)';
    c.lineWidth = 10;
    c.setLineDash([40 + r() * 30, 3]);
    c.beginPath(); c.moveTo(-r() * 20, y); c.lineTo(W, y + r() * 3); c.stroke();
  }
  c.setLineDash([]);
  for (let i = 0; i < 30000; i++) {
    c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.06)' : 'rgba(120,0,90,.05)';
    c.fillRect(r() * W, r() * H, 1.5, 1.5);
  }
  return pixels(c.getImageData(0, 0, W, H).data, W, H);
}

export function charmCanvas(W = 300, H = 500) {
  const [cv, c] = canvas(W, H);
  c.scale(2, 2);
  const gold = c.createLinearGradient(0, 0, 150, 250);
  gold.addColorStop(0, '#f6d98a'); gold.addColorStop(0.5, '#b98a3a'); gold.addColorStop(1, '#f3d27a');
  c.strokeStyle = gold;
  c.lineWidth = 7;
  c.beginPath(); c.arc(62, 62, 34, 0, Math.PI * 2); c.stroke();
  c.lineWidth = 6;
  c.beginPath(); c.arc(70, 106, 11, 0, Math.PI * 2); c.stroke();
  c.beginPath(); c.arc(54, 12, 7, 0, Math.PI * 2); c.stroke();
  c.save(); c.translate(84, 172); c.rotate(0.22);
  heartPath(c, 0, 0, 52);
  c.fillStyle = '#ee86d4'; c.fill();
  c.lineWidth = 7; c.strokeStyle = gold; c.stroke();
  c.restore();
  c.fillStyle = 'rgba(255,255,255,.35)';
  c.beginPath(); c.ellipse(64, 150, 14, 7, -0.6, 0, 7); c.fill();
  return cv;
}

export function paperPixels(W = 512, H = 668) {
  const r = rng(3);
  const [cv, c] = canvas(W, H);
  c.fillStyle = '#efeee9';
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 26000; i++) {
    c.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.35)' : 'rgba(90,90,80,.05)';
    c.fillRect(r() * W, r() * H, 1 + r() * 1.6, 1);
  }
  // the gutter: pages dip slightly towards the spine (left edge of the map)
  const g = c.createLinearGradient(0, 0, 60, 0);
  g.addColorStop(0, 'rgba(0,0,0,.13)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(0, 0, 60, H);
  return pixels(c.getImageData(0, 0, W, H).data, W, H);
}

/** The three big book textures in one go. */
export function bookPixels() {
  return { fur: furPixels(), lining: liningPixels(), paper: paperPixels() };
}
