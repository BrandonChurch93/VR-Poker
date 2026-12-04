// ARE VINCE'S BUILT BODY FILES ON MAIN? (public/assets/men/vince-body.film.glb, vince-body.rough.glb:
// ruling B91, written at the Look lock and not before; finished head waits for stop 1 per kit/08-BUILD-ORDER.md).
// While they are not on main, the page asks for none of them and draws the stand-in exactly as before: a file
// asked for and not there would print an error line on the page, and the page's tests hold that it prints none.
// tests/scene.vince.body.test.ts holds this flag against the disk.
export const BUILT_FILES_ON_MAIN = false;

/** Vince's Phase 4 body files (stand-in head mounted on vince_head_mount), as repository paths. */
export const BUILT_FILES = [
  "public/assets/men/vince-body.film.glb",
  "public/assets/men/vince-body.rough.glb",
] as const;
