// The names of the card's two faces and whether they are in (the lead's B1845, 6, and B1871, 3). The files
// themselves are named in src/shop/type.ts, which the drawer of the card reads; this file names no file, so a
// tool that is not built by Vite (the shop's bench tools) can read the models (src/shop/props3d.ts) with it.

/** A face of the card: the family the drawer names it by, its file, and the weight and style the drawer asks for it with (so that the browser draws the file as it is, and neither thickens nor slants it). */
export interface ShopFace {
  readonly family: string;
  readonly url: string;
  readonly weight: string;
  readonly style: string;
}

export const FAMILIES = { typewriter: "Shop Typewriter", pen: "Shop Pen" } as const;

/** The families as a canvas' font asks for them: the two bundled faces and no face of the device (the lead's B1871, 3). */
export const TYPEWRITER = `'${FAMILIES.typewriter}'`;
export const PEN = `'${FAMILIES.pen}'`;

/** The part of a page this file needs: the browser's FontFace and the document's set of faces. */
export interface FaceScope {
  FontFace?: new (family: string, source: string, descriptors?: { weight?: string; style?: string }) => { load(): Promise<unknown> };
  document?: { fonts?: { add(face: unknown): unknown } };
}

let waiting = false;
let asked = false;
let failed: string | null = null;
let kept: Promise<void> = Promise.resolve();

/** True when the card may be drawn: both faces are in, or there is no page to load them into, or a face could not be had (`shopFacesFailed` then says why, and the device's own type is drawn). */
export const shopFacesIn = (): boolean => !waiting;
export const shopFacesFailed = (): string | null => failed;
/** Kept when the faces asked for are in (or cannot be had); kept already where none was asked for. */
export const whenShopFacesIn = (): Promise<void> => kept;

/** Asks the page for the faces, once (again: anew). See `loadShopFaces` of src/shop/type.ts. */
export const loadFaces = (faces: readonly ShopFace[], scope: FaceScope, again = false): Promise<void> => {
  if (asked && !again) return kept;
  asked = true;
  failed = null;
  const Face = scope.FontFace;
  const set = scope.document?.fonts;
  if (typeof Face !== "function" || !set || typeof set.add !== "function") {
    waiting = false;
    kept = Promise.resolve();
    return kept;
  }
  waiting = true;
  const made = faces.map((f) => {
    const face = new Face(f.family, `url(${JSON.stringify(f.url)})`, { weight: f.weight, style: f.style });
    set.add(face);
    return face;
  });
  kept = Promise.all(made.map((face) => face.load())).then(
    () => {
      waiting = false;
    },
    (err: unknown) => {
      failed = err instanceof Error ? err.message : String(err);
      waiting = false;
    },
  );
  return kept;
};
