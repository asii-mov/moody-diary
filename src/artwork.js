// Artwork swapping. Drop an image into src/art/ and it replaces the drawn
// version of whatever shares its file name — no other code changes needed:
//
//   src/art/sk_star.png   → replaces the star sticker (ids are in art/README.md,
//                            and shown as a tooltip on each palette thumbnail)
//   src/art/cover.png     → the front cover      src/art/lining.png → inside covers
//   src/art/paper.png     → the page paper       src/art/charm.png  → the heart charm
//   src/art/sk_my_cat.png → a name that matches nothing becomes a NEW scrap; its
//                            prefix picks the palette tab (see PREFIX below)
//
// PNG, JPG and WebP work; use PNG with transparency for cut-out shapes. A
// scrap keeps its width and takes the image's proportions.
const files = import.meta.glob('./art/*.{png,jpg,jpeg,webp}', { eager: true, query: '?url', import: 'default' });

// To point an id at a differently named file, or at a URL, add it here.
const MANUAL = {
  // sk_star: '/somewhere/else.png',
};

export const BOOK_PARTS = ['cover', 'lining', 'paper', 'charm'];
export const PREFIX = { ph: 'photos', st: 'stamps', tp: 'tapes', tk: 'tickets', lb: 'labels', ev: 'envelopes', sk: 'stickers', fb: 'fabric' };
export const NEW_SCRAP_WIDTH = 1; // world units; a page is 2.3 wide

export const nameOf = (path) => path.split('/').pop().replace(/\.[^.]+$/, '');
const urls = () => ({ ...Object.fromEntries(Object.entries(files).map(([p, url]) => [nameOf(p), url])), ...MANUAL });

/** Whether a swap image exists for this name (known before anything loads). */
export const hasArt = (name) => name in urls();

/** Loads every swap image. Resolves to { name: HTMLImageElement }; bad files are skipped. */
export async function loadArt() {
  const out = {};
  await Promise.all(Object.entries(urls()).map(async ([name, url]) => {
    const img = new Image();
    img.src = url;
    try {
      await img.decode();
      out[name] = img;
    } catch {
      console.warn(`artwork "${name}": could not load ${url}, keeping the drawn version`);
    }
  }));
  return out;
}

/** Category for a new scrap, from its file-name prefix. */
export function categoryFor(name) {
  return PREFIX[name.split('_')[0]] ?? 'stickers';
}
