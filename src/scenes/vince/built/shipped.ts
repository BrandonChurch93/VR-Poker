// ARE VINCE'S BUILT FILES ON MAIN? (public/assets/men/vince-body.{film,rough}.glb, ruling B91; and his built head
// with the face shapes, vince-head.{film,rough}.glb, its builder's files of branch `agent/head-vince`, taken here
// file by file by the lead's ruling B480, Dec 4, 2026: no man carries a plain ball while a built head exists.)
// While they are not on main, the page asks for none of them and draws the stand-in exactly as before: a file
// asked for and not there prints an error line on the page.
// tests/scene.vince.body.test.ts and tests/scene.men.heads.test.ts hold this flag against the disk.
export const BUILT_FILES_ON_MAIN = true;

/** Vince's body files and head files, as repository paths. */
export const BUILT_FILES = [
  "public/assets/men/vince-body.film.glb",
  "public/assets/men/vince-body.rough.glb",
  "public/assets/men/vince-head.film.glb",
  "public/assets/men/vince-head.rough.glb",
] as const;
