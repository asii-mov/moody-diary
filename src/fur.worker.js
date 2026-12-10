// Generates the book's big textures off the main thread, so the page stays
// free to draw scraps and load fonts in the meantime.
import { bookPixels } from './fur.js';

const out = bookPixels();
postMessage(out, Object.values(out).map((t) => t.data.buffer));
