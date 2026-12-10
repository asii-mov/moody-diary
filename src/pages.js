// What is already glued into the journal. One array per page, page 1 being
// the first right-hand page. Each entry: [scrap id, x, y, rotation°, scale]
// with x/y in page fractions as you look at it (0,0 = bottom-left). Values
// outside 0..1 hang over the edge of the book, which is what makes the closed
// book look stuffed.
export const LEAVES = 10; // 20 pages; the last three start blank

export const PAGES = [
  /* 1  */ [['ph_pink', 0.4, 0.54, -3, 1], ['tp_dots', 0.72, 0.87, -2, 1], ['lb_tag', 0.8, 0.5, 2, 1], ['tk_barcode', 0.62, 0.16, -28, 0.8], ['lb_love', 0.16, 0.88, -18, 0.8], ['tk_ticket', 0.2, 0.12, 4, 0.8]],
  /* 2  */ [['ph_polaroid', 0.27, 0.78, -4, 1], ['lb_parcel', 0.66, 0.77, 2, 1], ['lb_post', -0.02, 0.36, -3, 1], ['tk_long', 0.24, 0.3, -2, 1], ['tp_pink', 0.42, 0.33, 88, 1], ['lb_grid', 0.7, 0.28, 1, 1], ['tp_dots', -0.04, 0.82, 3, 0.6]],
  /* 3  */ [['tk_neon', 0.2, 0.84, -2, 1], ['lb_pink', 0.66, 0.83, 1, 1], ['lb_blue', 0.13, 0.58, 0, 0.5], ['fb_heart', 0.28, 0.52, 8, 1], ['lb_lined', 0.24, 0.26, 0, 1], ['tk_receipt', 0.68, 0.36, 3, 0.95]],
  /* 4  */ [['lb_sport', 0.28, 0.72, -3, 1], ['sk_frog', 0.72, 0.76, 4, 1], ['lb_green', 0.72, 0.5, 90, 0.9], ['tk_boarding', 0.36, 0.36, -2, 1.15], ['tk_admit', 0.24, 0.14, -3, 1], ['sk_pinkberry', 0.66, 0.2, 10, 1]],
  /* 5  */ [['tk_register', 0.2, 0.62, -2, 0.9], ['ev_pink', 0.7, 0.5, 4, 1], ['fb_heart', 0.34, 0.2, -6, 1], ['tk_ticket', 0.12, 0.22, 90, 0.8]],
  /* 6  */ [['ev_pink', -0.06, 0.5, -3, 0.9], ['tk_register', 0.36, 0.66, -3, 1.05], ['st_hearts', 0.76, 0.72, 3, 1], ['tk_admit', 0.76, 0.42, -2, 1], ['tk_fare', 0.36, 0.2, 90, 1], ['sk_strawberry', 0.76, 0.18, 6, 1]],
  /* 7  */ [['tk_pinkyellow', 0.98, 0.34, 80, 1.3], ['ev_red', 0.5, 0.54, -3, 1], ['st_post', 0.78, 0.3, 4, 1], ['sk_orange', 0.98, 0.62, 0, 1]],
  /* 8  */ [['ev_kraft', -0.1, 0.24, 86, 1], ['st_handmade', 0.26, 0.82, -2, 1], ['ph_car', 0.68, 0.7, 2, 1], ['st_cross', 0.24, 0.57, -8, 1], ['tp_gingham_r', 0.5, 0.42, 40, 0.3], ['lb_poem', 0.32, 0.25, -6, 1], ['st_grape', 0.78, 0.24, 2, 1]],
  /* 9  */ [['tp_gingham_g', 0.62, 0.9, -1, 1.45], ['tp_gingham_g', 1.02, 0.9, 2, 0.8], ['st_emblem', 0.24, 0.66, -1, 1], ['sk_star', 0.5, 0.82, 8, 1], ['sk_flowers', 0.72, 0.68, 0, 1], ['st_temple', 0.2, 0.26, 0, 1], ['ph_field', 0.66, 0.34, 3, 1]],
  /* 10 */ [['tp_gingham_g', -0.06, 0.88, 2, 1], ['lb_parcel', -0.05, 0.5, 2, 1.1], ['st_floral', 0.42, 0.68, -3, 1], ['sk_flowers', 0.3, 0.2, 0, 1], ['tk_barcode', 0.76, 0.24, 90, 0.9], ['ph_beach', -0.02, 0.18, -8, 0.9]],
  /* 11 */ [['lb_pop', 0.32, 0.86, -3, 1], ['tk_fare', 0.76, 0.8, 0, 1], ['lb_love', 0.24, 0.66, 0, 1], ['st_hearts', 0.22, 0.42, -2, 1], ['sk_heartface', 0.68, 0.46, 4, 1.55], ['tp_lace', 0.5, 0.12, 1, 1], ['fb_gingham', 1.0, 0.26, 6, 0.6]],
  /* 12 */ [['tp_gingham_g', -0.1, 0.9, 0, 0.9], ['ev_air', 0.42, 0.8, -3, 0.95], ['lb_zip', 0.34, 0.54, 0, 1], ['fb_fuzzy', 0.3, 0.22, 0, 1], ['lb_tag', 0.76, 0.3, 2, 0.8], ['lb_parcel', -0.06, 0.52, 1, 1]],
  /* 13 */ [['tk_pinkreceipt', 0.32, 0.6, 0, 1], ['fb_heart', 0.78, 0.86, 6, 1.5], ['ph_mag', 0.74, 0.34, 3, 1], ['sk_pear', 0.26, 0.18, -4, 1], ['fb_gingham', 1.02, 0.22, 4, 0.55]],
  /* 14 */ [['ph_sweater', 0.44, 0.62, -2, 1], ['sk_strawberry', 0.8, 0.86, 8, 1.2], ['sk_word', 0.52, 0.42, 0, 1], ['lb_cards', 0.5, 0.14, 0, 0.7], ['st_cross', 0.14, 0.16, 0, 0.8], ['ph_beach', 0.3, -0.04, -6, 1]],
  /* 15 */ [['tk_blue', 0.48, 0.86, -9, 1.5], ['fb_heart', 0.62, 0.62, 4, 1.7], ['ph_blossom', 0.4, 0.3, 0, 1], ['fb_gingham', 0.9, 0.22, 8, 0.75]],
  /* 16 */ [['tp_gingham_g', -0.12, 0.88, 2, 0.95], ['fb_gingham', 0.02, 0.2, -12, 1], ['ph_mag', 0.42, -0.02, 84, 0.8], ['lb_index', 0.34, 0.56, -1, 1], ['fb_tree', 0.76, 0.24, 0, 1]],
  /* 17 */ [['card_greet', 0.98, 0.74, -3, 1], ['lb_emboss', 0.4, 0.93, 0, 1], ['lb_cards', 0.34, 0.66, 0, 1], ['fb_gift', 0.6, 0.3, 4, 1]],
  /* 18 */ [],
  /* 19 */ [],
  /* 20 */ [],
];
