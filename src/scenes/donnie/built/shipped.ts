// DONNIE'S BUILT FILES ON THIS BRANCH (Phase 4, M188 / Addendum 016 2.3):
// His body, skeleton, seated/table actions, and clean clay stand-in head (`donnie-body.film.glb`,
// `donnie-body.rough.glb`) are shipped under `public/assets/men/`.
// His finished head (`donnie-head.film.glb`, `donnie-head.rough.glb`) waits for Brandon's Stop 1 answer
// (`kit/08-BUILD-ORDER.md` Phase 4), so `HEAD_FILES_ON_MAIN` stays false and the body GLB's clean clay
// stand-in head (`donnie_standin_head` on `donnie_head_mount`) stays mounted until Phase 5.
export const BODY_FILES_ON_MAIN = true;
export const HEAD_FILES_ON_MAIN = false;

/** Donnie's shipped body files, as repository paths. */
export const BODY_FILES = [
  "public/assets/men/donnie-body.film.glb",
  "public/assets/men/donnie-body.rough.glb",
] as const;

/** Donnie's future finished head files (not built yet; Phase 4 waits for Stop 1). */
export const HEAD_FILES = [
  "public/assets/men/donnie-head.film.glb",
  "public/assets/men/donnie-head.rough.glb",
] as const;
