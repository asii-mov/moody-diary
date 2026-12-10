import * as THREE from 'three';
import '@fontsource/instrument-serif/latin-400.css';
import '@fontsource/archivo-black/latin-400.css';
import '@fontsource/caveat/latin-700.css';
import '@fontsource/space-mono/latin-400.css';
import '@fontsource/space-mono/latin-700.css';
import './style.css';
import {
  clamp, lerp, grabRadius, angleFromPointer, settleTarget, hingeZ, springStep,
  stackTops, zoomAbout, reorder,
} from './math.js';
import { SCRAPS, SCRAP, CATEGORIES, scrapCanvas, applyArt } from './scraps.js';
import { loadArt, hasArt } from './artwork.js';
import { PAGES, LEAVES } from './pages.js';
import { bookPixels, charmCanvas } from './fur.js';

/* ───────────── dimensions (world units) ───────────── */
const PW = 2.3; // page
const PH = 3.0;
const CW = 2.44; // cover board
const CH = 3.16;
const CT = 0.07; // cover thickness
const GAP = 0.04; // spacing between stacked leaves
const EPS = 0.0015; // spacing between stacked scraps
const LAYER_ROOM = 0.0175; // scraps on one face must fit in under half a GAP
const PI = Math.PI;
const N = LEAVES;
const STICK_LIFT = 0.42; // stick mode nudges the book up to clear the palette
const LIGHT = { x: -0.75, y: -0.3 }; // how far a shadow slides per unit of height

/* ───────────── renderer ───────────── */
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, stencil: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color('#fdfdfb');
const camera = new THREE.PerspectiveCamera(26, 1, 0.5, 80);
const rig = new THREE.Group(); // orbit rotation
const book = new THREE.Group(); // slides sideways as the cover opens
rig.add(book);
scene.add(rig);

// Everything that belongs to the book marks the stencil, so the page-turn
// shadow can be confined to the book and never lands on the empty backdrop.
const MARK = { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp };
const basic = (o) => new THREE.MeshBasicMaterial({ ...MARK, ...o });
const maxAniso = renderer.capabilities.getMaxAnisotropy();
const toTexture = (cv) => {
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = Math.min(8, maxAniso);
  return t;
};

/** Raw RGBA pixels (from fur.js) as a mip-mapped texture. */
const toDataTexture = (px) => {
  const t = new THREE.DataTexture(px.data, px.width, px.height, THREE.RGBAFormat);
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = Math.min(8, maxAniso);
  t.needsUpdate = true;
  return t;
};

/** Cover, lining and paper pixels, made in a worker where the browser allows it. */
function generateBookTextures() {
  return new Promise((resolve) => {
    const onMainThread = () => resolve(bookPixels());
    if (typeof OffscreenCanvas === 'undefined' || typeof Worker === 'undefined') { onMainThread(); return; }
    try {
      const worker = new Worker(new URL('./fur.worker.js', import.meta.url), { type: 'module' });
      worker.onmessage = (e) => { worker.terminate(); resolve(e.data); };
      worker.onerror = () => { worker.terminate(); onMainThread(); };
    } catch {
      onMainThread();
    }
  });
}
// kicked off straight away, in parallel with fonts and scrap drawing
const bookTextures = ['cover', 'lining', 'paper'].every(hasArt) ? Promise.resolve(null) : generateBookTextures();
let px = null;

const idle = window.requestIdleCallback?.bind(window) ?? ((fn) => setTimeout(() => fn({ timeRemaining: () => 8 }), 16));

/* ───────────── state ───────────── */
const items = []; // [cover, leaf0 … leafN-1]
let backFace; // inside of the back cover
let mode = 'turn';
let selected = null;
const view = { yaw: 0, pitch: 0, panX: 0, panY: 0, zoom: 1, lift: 0 };
const goal = { ...view };
const VIEW_KEYS = Object.keys(view);
const half = { x: 1, y: 1 }; // half-extent of the view at the book plane
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const textures = new Map();
let art = {}; // swap images from src/art/, by name

/* ───────────── building the book ───────────── */
function makeFace(group, owner, front) {
  return { group, owner, front, scraps: [] };
}

function buildBook() {
  const pink = basic({ color: '#e274c9' });
  const lining = basic({ map: art.lining ? toTexture(art.lining) : toDataTexture(px.lining) });
  const paper = art.paper ? toTexture(art.paper) : toDataTexture(px.paper);

  // back cover: fixed, on the right
  const back = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, CT), [pink, pink, pink, pink, lining, pink]);
  back.position.set(CW / 2, 0, -CT / 2);
  book.add(back);
  const backGroup = new THREE.Group();
  backGroup.position.z = 0.001;
  book.add(backGroup);
  backFace = makeFace(backGroup, { tint: new Set() }, true);

  // spine, which flattens away as the cover swings open
  const stackH = (N + 1) * GAP + CT * 2;
  const spine = new THREE.Mesh(new THREE.BoxGeometry(CT, CH, stackH), pink);
  book.add(spine);
  book.userData.spine = { mesh: spine, stackH };

  // front cover
  const cover = { index: -1, theta: 0, vel: 0, target: 0, width: CW, hinge: new THREE.Group(), tint: new Set(), lastTint: 1 };
  const coverPink = pink.clone(); // own materials: the cover dims on its own as it swings
  const coverLining = lining.clone();
  const board = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, CT), [coverPink, coverPink, coverPink, coverPink, coverPink, coverLining]);
  board.position.x = CW / 2;
  cover.hinge.add(board);
  cover.tint.add(coverPink).add(coverLining);
  if (art.cover) {
    // a flat picture cover from src/art/cover.*
    const mat = basic({ map: toTexture(art.cover) });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(CW, CH), mat);
    face.position.set(CW / 2, 0, CT / 2 + 0.002);
    cover.hinge.add(face);
    cover.tint.add(mat);
  } else {
    const fur = toDataTexture(px.fur);
    const SHELLS = 14;
    const furGeo = new THREE.PlaneGeometry(CW + 0.22, CH + 0.22);
    for (let k = 0; k < SHELLS; k++) {
      const f = k / (SHELLS - 1);
      const shade = 0.84 + 0.2 * f;
      const mat = basic({ map: fur, alphaTest: 0.03 + 0.72 * f, color: new THREE.Color(shade, shade, shade) });
      const shell = new THREE.Mesh(furGeo, mat);
      shell.position.set(CW / 2, 0, CT / 2 + 0.002 + k * 0.0052);
      cover.hinge.add(shell);
      cover.tint.add(mat);
    }
  }
  const charmMat = basic({ map: toTexture(art.charm ?? charmCanvas()), transparent: true, depthWrite: false });
  const charm = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.6), charmMat);
  charm.position.set(CW * 0.555, -CH * 0.12, CT / 2 + 0.09);
  charm.rotation.z = -0.08;
  cover.hinge.add(charm);
  cover.tint.add(charmMat);
  const inner = new THREE.Group();
  inner.rotation.y = PI;
  inner.position.z = -CT / 2 - 0.001;
  cover.hinge.add(inner);
  cover.faces = { front: null, back: makeFace(inner, cover, false) };
  book.add(cover.hinge);
  items.push(cover);

  // leaves
  const frontGeo = new THREE.PlaneGeometry(PW, PH);
  const backGeo = frontGeo.clone();
  const uv = backGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, 1 - uv.getX(i)); // keep the gutter at the spine
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x1a0a22, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc,
  });
  for (let i = 0; i < N; i++) {
    const leaf = { index: i, theta: 0, vel: 0, target: 0, width: PW, hinge: new THREE.Group(), tint: new Set(), lastTint: 1 };
    const fg = new THREE.Group();
    fg.position.z = 0.0008;
    const bg = new THREE.Group();
    bg.rotation.y = PI;
    bg.position.z = -0.0008;
    const fm = basic({ map: paper });
    const bm = basic({ map: paper });
    const fp = new THREE.Mesh(frontGeo, fm);
    fp.position.x = PW / 2;
    const bp = new THREE.Mesh(backGeo, bm);
    bp.position.x = -PW / 2;
    fg.add(fp);
    bg.add(bp);
    leaf.hinge.add(fg, bg);
    leaf.tint.add(fm).add(bm);
    leaf.faces = { front: makeFace(fg, leaf, true), back: makeFace(bg, leaf, false) };
    // shadow this leaf throws on the spread below while it is in the air
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(12), 3));
    geo.setIndex([0, 1, 2, 0, 2, 3]);
    leaf.shadow = new THREE.Mesh(geo, shadowMat.clone());
    leaf.shadow.renderOrder = 900;
    leaf.shadow.frustumCulled = false;
    leaf.shadow.visible = false;
    book.add(leaf.hinge, leaf.shadow);
    items.push(leaf);
  }

  PAGES.forEach((list, p) => {
    const leaf = items[1 + Math.floor(p / 2)];
    const face = p % 2 === 0 ? leaf.faces.front : leaf.faces.back;
    list.forEach(([id, x, y, rot = 0, scale = 1]) => {
      const def = SCRAP[id];
      if (!def) { console.warn('unknown scrap', id); return; }
      const s = addScrap(def, face, face.front ? x * PW : (x - 1) * PW, (y - 0.5) * PH, rot, scale);
      // Scraps wholly inside their page are hidden by the closed cover, so
      // they wait: shown (and their textures uploaded) once the book is up.
      const reach = 0.5 * Math.hypot(def.w, def.h) * scale;
      const cx = Math.abs(s.x); // distance from the spine
      if (cx - reach > 0 && cx + reach < PW && Math.abs(s.y) + reach < PH / 2) {
        s.group.visible = false;
        cold.push(s);
      }
    });
  });
}

/* ───────────── deferred warm-up ───────────── */
const cold = []; // scraps not needed for the first frame

function warmWhenIdle(deadline) {
  while (cold.length && deadline.timeRemaining() > 3) {
    const s = cold.pop();
    renderer.initTexture(s.mat.map);
    s.group.visible = true;
  }
  if (cold.length) idle(warmWhenIdle);
}

/** The user is about to do something: everything must be there. */
function warmNow() {
  for (const s of cold) s.group.visible = true;
  cold.length = 0;
}

/* ───────────── scraps ───────────── */
function textureFor(def) {
  if (!textures.has(def.id)) textures.set(def.id, toTexture(scrapCanvas(def)));
  return textures.get(def.id);
}

function addScrap(def, face, x, y, rot = 0, scale = 1) {
  const map = textureFor(def);
  const geo = new THREE.PlaneGeometry(def.w, def.h);
  const mat = def.alpha
    ? basic({ map, transparent: true, opacity: def.alpha, depthWrite: false, side: THREE.DoubleSide })
    : basic({ map, alphaTest: 0.5, alphaToCoverage: true, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(geo, mat);
  const shade = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map, color: 0x000000, transparent: true, opacity: def.alpha ? 0.1 : 0.2, depthWrite: false }));
  shade.position.z = -EPS * 0.45;
  const group = new THREE.Group();
  group.add(shade, mesh);
  const scrap = { def, face, group, mesh, shade, mat, x, y, rot, scale };
  mesh.userData.scrap = scrap;
  face.group.add(group);
  face.scraps.push(scrap);
  face.owner.tint.add(mat);
  place(scrap);
  relayer(face);
  return scrap;
}

function place(s) {
  s.group.position.x = s.x;
  s.group.position.y = s.y;
  s.group.rotation.z = THREE.MathUtils.degToRad(s.rot);
  s.group.scale.setScalar(s.scale);
  // the little drop shadow always falls the same way on the page
  const a = -s.group.rotation.z;
  const ox = 0.012; const oy = -0.017;
  s.shade.position.x = (ox * Math.cos(a) - oy * Math.sin(a)) / s.scale;
  s.shade.position.y = (ox * Math.sin(a) + oy * Math.cos(a)) / s.scale;
}

function relayer(face) {
  const step = Math.min(EPS, LAYER_ROOM / Math.max(1, face.scraps.length));
  face.scraps.forEach((s, i) => {
    s.group.position.z = (i + 1) * step;
    s.shade.position.z = -step * 0.45;
    s.shade.renderOrder = i + 0.5;
    s.mesh.renderOrder = s.def.alpha ? i + 1 : 0;
  });
}

function removeScrap(s) {
  s.face.group.remove(s.group);
  s.face.scraps = s.face.scraps.filter((o) => o !== s);
  s.face.owner.tint.delete(s.mat);
  s.mesh.geometry.dispose();
  s.mat.dispose();
  s.shade.material.dispose();
  relayer(s.face);
}

/* ───────────── per-frame book pose ───────────── */
const bookShift = (theta) => (-CW / 2) * (1 - theta / PI);

function poseItem(it) {
  it.hinge.rotation.y = -it.theta;
  it.hinge.position.z = it.index < 0
    ? lerp((N + 1) * GAP + CT / 2, -CT / 2, it.theta / PI)
    : hingeZ(it.index, N, it.theta, GAP);
  // a page in the air catches less light
  const tint = 1 - 0.36 * Math.sin(it.theta);
  if (Math.abs(tint - it.lastTint) > 0.002) {
    it.lastTint = tint;
    it.tint.forEach((m) => {
      m.userData.lit ??= m.color.clone(); // remember the material's own colour
      m.color.copy(m.userData.lit).multiplyScalar(tint);
    });
  }
  if (it.shadow) poseShadow(it);
}

function poseShadow(leaf) {
  const s = Math.sin(leaf.theta);
  const lifted = s > 0.03;
  leaf.shadow.visible = lifted;
  if (!lifted) return;
  const hz = leaf.hinge.position.z;
  const edge = { x: PW * Math.cos(leaf.theta), z: hz + PW * s };
  const leftZ = leaf.index * GAP + GAP * 0.47;
  const rightZ = (N - leaf.index - 1) * GAP + GAP * 0.47;
  const zs = edge.x + LIGHT.x * (edge.z - leftZ) < 0 ? leftZ : rightZ;
  const pos = leaf.shadow.geometry.attributes.position;
  const put = (i, x, y, z) => pos.setXYZ(i, x + LIGHT.x * (z - zs), y + LIGHT.y * (z - zs), zs);
  put(0, 0, -PH / 2, hz);
  put(1, 0, PH / 2, hz);
  put(2, edge.x, PH / 2, edge.z);
  put(3, edge.x, -PH / 2, edge.z);
  pos.needsUpdate = true;
  leaf.shadow.material.opacity = 0.3 * Math.sqrt(s);
}

function stepBook(dt) {
  let moving = false;
  items.forEach((it, i) => {
    if (!it.dragging && (it.theta !== it.target || it.vel !== 0)) {
      const next = springStep(it, it.target, dt);
      it.theta = next.theta;
      it.vel = next.vel;
      moving = true;
    }
    // a leaf can never be further over than the one lying on top of it
    if (i > 0 && it.theta > items[i - 1].theta) it.theta = items[i - 1].theta;
    poseItem(it);
  });
  const cover = items[0];
  book.position.x = bookShift(cover.theta);
  const { mesh, stackH } = book.userData.spine;
  const closed = Math.max(0.001, 1 - cover.theta / PI);
  mesh.scale.z = closed;
  mesh.position.set(-CT / 2, 0, -CT + (stackH * closed) / 2);
  return moving;
}

/* ───────────── camera ───────────── */
function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}

function baseDistance() {
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const fit = Math.max(5.25 / (2 * t), 7.2 / (2 * t * camera.aspect));
  return fit * (1 + 0.1 * (view.lift / STICK_LIFT)); // and pulls back a touch
}

function halfExtent(zoom, out = {}) {
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  out.y = (baseDistance() / zoom) * t;
  out.x = out.y * camera.aspect;
  return out;
}

function stepView(dt) {
  const k = 1 - Math.exp(-dt * 11); // ≈0.3s to settle, as in the reference
  let moving = false;
  for (const key of VIEW_KEYS) {
    if (Math.abs(goal[key] - view[key]) < 1e-4) view[key] = goal[key];
    else { view[key] = lerp(view[key], goal[key], k); moving = true; }
  }
  const open = items[0].theta / PI;
  rig.rotation.set(lerp(-0.02, -0.055, open) + view.pitch, lerp(-0.05, 0.04, open) + view.yaw, lerp(0.012, -0.018, open));
  const dist = baseDistance() / view.zoom;
  camera.position.set(view.panX, view.panY - view.lift, dist);
  camera.lookAt(view.panX, view.panY - view.lift, 0);
  halfExtent(view.zoom, half);
  return moving;
}

/* ───────────── picking ───────────── */
function setRay(e) {
  ndc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
}

const plane = new THREE.Plane();
const tmpV = new THREE.Vector3();
const tmpN = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpHit = new THREE.Vector3();

/** Where the pointer meets a group's local z = 0 plane, in that group's coordinates. */
function pointOn(group, e) {
  setRay(e);
  group.getWorldPosition(tmpV);
  tmpN.set(0, 0, 1).applyQuaternion(group.getWorldQuaternion(tmpQ));
  plane.setFromNormalAndCoplanarPoint(tmpN, tmpV);
  const hit = raycaster.ray.intersectPlane(plane, tmpHit);
  return hit ? group.worldToLocal(hit) : null; // note: one shared vector, read it before the next call
}

function visibleFaces() {
  const tops = stackTops(items.map((it) => it.target === PI));
  return {
    left: tops.left >= 0 ? items[tops.left].faces.back : null,
    right: tops.right >= items.length ? backFace : items[tops.right].faces.front,
    tops,
  };
}

function pickScrap(e) {
  setRay(e);
  const { left, right } = visibleFaces();
  const meshes = [left, right].filter(Boolean).flatMap((f) => f.scraps.map((s) => s.mesh));
  for (const hit of raycaster.intersectObjects(meshes, false)) {
    const s = hit.object.userData.scrap;
    const cv = scrapCanvas(s.def);
    const px = cv.getContext('2d').getImageData(
      clamp(Math.floor(hit.uv.x * cv.width), 0, cv.width - 1),
      clamp(Math.floor((1 - hit.uv.y) * cv.height), 0, cv.height - 1), 1, 1,
    ).data;
    if (px[3] > 40) return s;
  }
  return null;
}

/* ───────────── pointer interaction ───────────── */
const pointers = new Map();
let drag = null;
let pinch = null;

function onDown(e) {
  pointers.set(e.pointerId, e);
  canvas.setPointerCapture(e.pointerId);
  if (pointers.size === 2) {
    endDrag(null);
    const [a, b] = [...pointers.values()];
    pinch = { dist: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY), zoom: goal.zoom };
    return;
  }
  const start = { x: e.clientX, y: e.clientY, moved: false };
  if (mode === 'orbit') {
    drag = { kind: 'orbit', ...start };
  } else if (mode === 'stick') {
    const s = pickScrap(e);
    if (s) {
      select(s);
      const p = pointOn(s.face.group, e);
      drag = { kind: 'scrap', scrap: s, dx: s.x - p.x, dy: s.y - p.y, ...start };
    } else {
      drag = { kind: 'pan', ...start };
    }
  } else {
    const p = pointOn(rig, e);
    if (!p) return;
    const bx = p.x - book.position.x;
    if (Math.abs(p.y) > CH / 2 + 0.35 || Math.abs(bx) > CW + 0.5) return;
    const { tops } = visibleFaces();
    const it = bx >= 0 ? items[tops.right] : items[tops.left];
    if (!it) return;
    it.dragging = true;
    it.vel = 0;
    drag = { kind: 'turn', item: it, radius: grabRadius(bx, it.width), time: performance.now(), ...start };
  }
  document.body.classList.add('grabbing');
}

function onMove(e) {
  if (!pointers.has(e.pointerId)) return;
  const prev = pointers.get(e.pointerId);
  pointers.set(e.pointerId, e);
  if (pinch && pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    setZoom(pinch.zoom * (Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) / pinch.dist));
    return;
  }
  if (!drag) return;
  const dx = e.clientX - prev.clientX;
  const dy = e.clientY - prev.clientY;
  if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 4) drag.moved = true;
  if (drag.kind === 'orbit') {
    goal.yaw = clamp(goal.yaw + dx * 0.0035, -1.3, 1.3);
    goal.pitch = clamp(goal.pitch + dy * 0.0035, -1.1, 1.1);
  } else if (drag.kind === 'pan') {
    const ux = (2 * half.x) / window.innerWidth;
    goal.panX -= dx * ux; view.panX -= dx * ux;
    goal.panY += dy * ux; view.panY += dy * ux;
  } else if (drag.kind === 'scrap') {
    const p = pointOn(drag.scrap.face.group, e);
    if (!p) return;
    drag.scrap.x = p.x + drag.dx;
    drag.scrap.y = p.y + drag.dy;
    place(drag.scrap);
  } else if (drag.kind === 'turn' && drag.moved) {
    const p = pointOn(rig, e);
    if (!p) return;
    const it = drag.item;
    const theta = it.index < 0
      ? angleFromPointer(p.x, drag.radius, bookShift)
      : angleFromPointer(p.x - book.position.x, drag.radius);
    const now = performance.now();
    const dt = Math.max(1, now - drag.time) / 1000;
    it.vel = lerp(it.vel, (theta - it.theta) / dt, 0.5);
    it.theta = theta;
    drag.time = now;
  }
}

function endDrag() {
  if (!drag) return;
  if (drag.kind === 'turn') {
    const it = drag.item;
    it.dragging = false;
    if (!drag.moved) it.target = it.target === PI ? 0 : PI; // a click flips the page
    else {
      if (performance.now() - drag.time > 90) it.vel = 0; // held still before letting go
      it.target = settleTarget(it.theta, it.vel);
      it.vel = clamp(it.vel, -9, 9);
    }
    refreshHint();
  }
  drag = null;
  document.body.classList.remove('grabbing');
}

function onUp(e) {
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinch = null;
  endDrag();
}

function setZoom(z, at = { x: 0, y: 0 }) {
  const next = clamp(z, 0.45, 5);
  const pan = zoomAbout({ x: goal.panX, y: goal.panY }, at, halfExtent(goal.zoom), halfExtent(next));
  goal.zoom = next;
  goal.panX = pan.x;
  goal.panY = pan.y;
}

function onWheel(e) {
  e.preventDefault();
  const at = { x: (e.clientX / window.innerWidth) * 2 - 1, y: -(e.clientY / window.innerHeight) * 2 + 1 };
  setZoom(goal.zoom * Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), at);
}

/* ───────────── actions ───────────── */
function closeBook() {
  const open = items.filter((it) => it.target === PI).reverse();
  open.forEach((it, n) => setTimeout(() => { it.target = 0; refreshHint(); invalidate(); }, n * 42));
  goal.panX = 0;
  goal.panY = 0;
}

function turn(dir) {
  const { tops } = visibleFaces();
  const it = dir > 0 ? items[tops.right] : items[tops.left];
  if (it) { it.target = dir > 0 ? PI : 0; refreshHint(); }
}

function setMode(next) {
  mode = next;
  document.body.dataset.mode = mode;
  document.querySelectorAll('button[data-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
  goal.lift = mode === 'stick' ? STICK_LIFT : 0;
  if (mode !== 'stick') select(null);
  refreshHint();
}

function refreshHint() {
  const hint = document.getElementById('hint');
  if (mode === 'stick') hint.textContent = 'drag a scrap onto the page — drag empty space to move the view';
  else if (mode === 'orbit') hint.textContent = 'drag to look around — scroll or pinch to zoom';
  else hint.textContent = items[0].target === 0 ? 'drag the cover to open' : '';
}

function select(s) {
  selected = s;
  document.getElementById('tools').hidden = !s;
}

const TOOLS = {
  'rotate-left': (s) => { s.rot += 15; },
  'rotate-right': (s) => { s.rot -= 15; },
  smaller: (s) => { s.scale = Math.max(0.3, s.scale / 1.12); },
  larger: (s) => { s.scale = Math.min(4, s.scale * 1.12); },
  forward: (s) => { s.face.scraps = reorder(s.face.scraps, s.face.scraps.indexOf(s), 1); relayer(s.face); },
  backward: (s) => { s.face.scraps = reorder(s.face.scraps, s.face.scraps.indexOf(s), -1); relayer(s.face); },
  remove: (s) => { removeScrap(s); select(null); },
};

/* ───────────── palette ───────────── */
const THUMB_H = 112; // 2x the 56px strip height

/** Paints a scrap into its palette thumbnail. */
function paintThumb(cv, def) {
  const src = scrapCanvas(def);
  cv.height = THUMB_H;
  cv.width = Math.max(8, Math.round((src.width / src.height) * THUMB_H));
  cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
  cv.dataset.painted = '1';
}

/** Fills thumbnails a few at a time between frames, so start-up never waits on them. */
function paintThumbsWhenIdle(queue) {
  const work = (deadline) => {
    do {
      const next = queue.shift();
      if (!next) return;
      if (!next[0].dataset.painted) paintThumb(...next);
    } while (deadline.timeRemaining() > 4);
    idle(work);
  };
  idle(work);
}

function buildPalette() {
  const cats = document.getElementById('cats');
  const strip = document.getElementById('strip');
  const show = (cat) => {
    cats.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.cat === cat)));
    strip.querySelectorAll('button').forEach((b) => { b.hidden = cat !== 'all' && b.dataset.cat !== cat; });
    strip.scrollLeft = 0;
  };
  CATEGORIES.forEach(([id, label]) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.dataset.cat = id;
    b.addEventListener('click', () => show(id));
    cats.append(b);
  });
  const queue = [];
  SCRAPS.forEach((def) => {
    const b = document.createElement('button');
    b.className = 'thumb';
    b.dataset.cat = def.cat;
    b.setAttribute('aria-label', `add ${def.id.replace(/^[a-z]+_/, '').replace(/_/g, ' ')}`);
    b.title = def.id; // the file name to use in src/art/ to replace this scrap
    const cv = document.createElement('canvas');
    cv.height = THUMB_H;
    cv.width = Math.round((def.w / def.h) * THUMB_H); // right size straight away, so nothing shifts
    b.append(cv);
    queue.push([cv, def]);
    b.addEventListener('pointerdown', (e) => {
      if (!cv.dataset.painted) paintThumb(cv, def);
      startPaletteDrag(e, def);
    });
    strip.append(b);
  });
  show('labels');
  paintThumbsWhenIdle(queue);
}

function startPaletteDrag(e, def) {
  e.preventDefault();
  const src = scrapCanvas(def);
  const ghost = document.createElement('canvas');
  ghost.width = src.width;
  ghost.height = src.height;
  ghost.getContext('2d').drawImage(src, 0, 0);
  ghost.className = 'ghost';
  const pxPerUnit = window.innerHeight / (2 * half.y);
  ghost.style.width = `${def.w * pxPerUnit}px`;
  document.body.append(ghost);
  document.body.classList.add('grabbing');
  const start = { x: e.clientX, y: e.clientY };
  const move = (ev) => { ghost.style.transform = `translate(${ev.clientX}px, ${ev.clientY}px) translate(-50%, -50%)`; };
  move(e);
  const up = (ev) => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    ghost.remove();
    document.body.classList.remove('grabbing');
    const clicked = Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 5;
    const overUi = document.elementFromPoint(ev.clientX, ev.clientY) !== canvas;
    const { left, right } = visibleFaces();
    let face;
    let p;
    if (clicked) { // keyboard / tap fallback: drop it in the middle of a page
      face = right || left;
      p = face && { x: (face.front ? 0.5 : -0.5) * PW, y: 0 };
    } else if (!overUi) {
      const onBook = pointOn(rig, ev);
      face = onBook && (onBook.x - book.position.x >= 0 ? right : left);
      p = face && pointOn(face.group, ev);
    }
    if (face && p) select(addScrap(def, face, p.x, p.y, 0, 1));
  };
  window.addEventListener('pointermove', move);
  window.addEventListener('pointerup', up);
}

/* ───────────── render loop ───────────── */
// Frames are drawn only while something is moving. A still book costs nothing.
let frame = 0;
let lastTime = 0;

function invalidate() {
  if (frame) return;
  lastTime = performance.now();
  frame = requestAnimationFrame(tick);
}

function tick(now) {
  frame = 0;
  const dt = Math.min(Math.max(now - lastTime, 0) / 1000, 1 / 30);
  lastTime = now;
  const turning = stepBook(dt);
  const gliding = stepView(dt);
  renderer.render(scene, camera);
  if (turning || gliding) {
    frame = requestAnimationFrame(tick);
  }
}

/* ───────────── wiring ───────────── */
function bindUi() {
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('wheel', onWheel, { passive: false });
  window.addEventListener('resize', resize);
  ['pointerdown', 'keydown'].forEach((type) => window.addEventListener(type, warmNow, { capture: true, passive: true }));
  // anything the user does may change the picture; idle pointer movement cannot
  ['pointerdown', 'pointerup', 'pointercancel', 'click', 'keydown', 'wheel', 'resize'].forEach((type) => window.addEventListener(type, invalidate, { passive: true }));
  window.addEventListener('pointermove', () => { if (drag || pinch) invalidate(); }, { passive: true });
  document.querySelectorAll('button[data-mode]').forEach((b) => b.addEventListener('click', () => setMode(b.dataset.mode)));
  document.querySelectorAll('[data-tool]').forEach((b) => b.addEventListener('click', () => {
    if (!selected) return;
    TOOLS[b.dataset.tool](selected);
    if (selected) place(selected);
  }));
  const act = {
    out: () => setZoom(goal.zoom / 1.25),
    in: () => setZoom(goal.zoom * 1.25),
    front: () => Object.assign(goal, { yaw: 0, pitch: 0, panX: 0, panY: 0, zoom: 1 }),
    close: closeBook,
  };
  document.querySelectorAll('[data-act]').forEach((b) => b.addEventListener('click', act[b.dataset.act]));
  window.addEventListener('keydown', (e) => {
    if (e.target.closest('button, input')) return;
    if (e.key === 'ArrowRight') turn(1);
    if (e.key === 'ArrowLeft') turn(-1);
  });
}

async function start() {
  [art, px] = await Promise.all([
    loadArt(),
    bookTextures,
    ...['400 20px "Instrument Serif"', '400 20px "Archivo Black"', '700 20px Caveat', '400 20px "Space Mono"', '700 20px "Space Mono"']
      .map((f) => document.fonts.load(f).catch(() => {})),
  ]);
  if (!px && !(art.cover && art.lining && art.paper)) px = bookPixels(); // a swap image failed to load
  applyArt(art);
  buildBook();
  bindUi();
  resize();
  setMode('turn');
  Object.assign(view, goal);
  stepBook(0);
  stepView(0);
  renderer.render(scene, camera); // first frame is on screen before the fade-in starts
  px = null;
  idle(warmWhenIdle);
  buildPalette(); // thumbnails fill in during idle time, after the warm-up
  document.body.classList.add('ready');
}

start();
