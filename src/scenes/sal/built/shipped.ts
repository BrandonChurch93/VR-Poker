// ARE SAL'S FOUR BUILT FILES ON MAIN? (public/assets/men/sal-body.film.glb, sal-body.rough.glb,
// sal-head.film.glb, sal-head.rough.glb: ruling B91, written at the Look lock and not before.)
// While they are not, the page asks for none of them and draws the stand-in exactly as before: a file
// asked for and not there would print an error line on the page, and the page's tests hold that it
// prints none. The Look lock writes the four files and sets this word true, in one commit.
// tests/scene.sal.loading.test.ts holds this word against the disk: it fails when the four files are
// there and the word says no, and when the word says yes and one is missing.
export const BUILT_FILES_ON_MAIN = false;

/** The four files, as paths of the repository. */
export const BUILT_FILES = ["public/assets/men/sal-body.film.glb", "public/assets/men/sal-body.rough.glb", "public/assets/men/sal-head.film.glb", "public/assets/men/sal-head.rough.glb"] as const;
