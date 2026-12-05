// DONNIE'S BUILT FILES ON THIS BRANCH:
// His body, skeleton and seated/table actions (`donnie-body.film.glb`, `donnie-body.rough.glb`) and his built
// head with the face shapes (`donnie-head.film.glb`, `donnie-head.rough.glb`) are shipped under
// `public/assets/men/`. The head's files are its builder's (branch `agent/head-donnie`); they are taken here
// file by file (the lead's ruling B480, Dec 4, 2026: no man carries a plain ball while a built head exists).
// The body file still holds the stand-in ovoid `donnie_standin_head` on `donnie_head_mount`; the joiner takes
// it off the mount when the head is hung there (built/man.ts).
export const BODY_FILES_ON_MAIN = true;
export const HEAD_FILES_ON_MAIN = true;

/** Donnie's shipped body files, as repository paths. */
export const BODY_FILES = [
  "public/assets/men/donnie-body.film.glb",
  "public/assets/men/donnie-body.rough.glb",
] as const;

/** Donnie's shipped head files, as repository paths. */
export const HEAD_FILES = [
  "public/assets/men/donnie-head.film.glb",
  "public/assets/men/donnie-head.rough.glb",
] as const;
