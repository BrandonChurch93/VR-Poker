// The card's two faces (src/shop/type/README.md; the lead's B1845, 6). The card's print is drawn with a
// typewriter's face and a pen's face that travel with the game, each with its licence beside it, so that the card
// reads the same on every device. The built page takes both files from its own host: they are parts of the build
// (Vite's `?url`), and no other host is asked for them. The card's first draw waits for both (`shopFacesIn`).
import typewriterUrl from "./type/Lekton-Bold.ttf?url";
import penUrl from "./type/PermanentMarker-Regular.ttf?url";

/** A face of the card: the family the drawer names it by, its file, and the weight and style the drawer asks for it with (so that the browser draws the file as it is, and neither thickens nor slants it). */
export interface ShopFace {
  readonly family: string;
  readonly url: string;
  readonly weight: string;
  readonly style: string;
}

export const SHOP_FACES: { readonly typewriter: ShopFace; readonly pen: ShopFace } = {
  typewriter: { family: "Shop Typewriter", url: typewriterUrl, weight: "bold", style: "normal" },
  pen: { family: "Shop Pen", url: penUrl, weight: "bold", style: "italic" },
};

/** The families as a canvas' font asks for them. What follows the card's own face is drawn only where no page is (a test's canvas). */
export const TYPEWRITER = `'${SHOP_FACES.typewriter.family}', 'Courier New', monospace`;
export const PEN = `'${SHOP_FACES.pen.family}', Georgia, serif`;

/** The part of a page this file needs: the browser's FontFace and the document's set of faces. */
export interface FaceScope {
  FontFace?: new (family: string, source: string, descriptors?: { weight?: string; style?: string }) => { load(): Promise<unknown> };
  document?: { fonts?: { add(face: unknown): unknown } };
}

let waiting = false;
let asked = false;
let failed: string | null = null;

/** True when the card may be drawn: both faces are in, or there is no page to load them into, or a face could not be had (`shopFacesFailed` then says why, and the device's own type is drawn). */
export const shopFacesIn = (): boolean => !waiting;
export const shopFacesFailed = (): string | null => failed;

/**
 * Asks the page for the card's two faces, once. The promise is kept when both are in (or cannot be had).
 * Where there is no page (a test's canvas), there is nothing to wait for.
 */
export const loadShopFaces = (scope: FaceScope = globalThis as unknown as FaceScope, again = false): Promise<void> => {
  if (asked && !again) return Promise.resolve();
  asked = true;
  failed = null;
  const Face = scope.FontFace;
  const set = scope.document?.fonts;
  if (typeof Face !== "function" || !set || typeof set.add !== "function") {
    waiting = false;
    return Promise.resolve();
  }
  waiting = true;
  const faces = [SHOP_FACES.typewriter, SHOP_FACES.pen].map((f) => {
    const face = new Face(f.family, `url(${JSON.stringify(f.url)})`, { weight: f.weight, style: f.style });
    set.add(face);
    return face;
  });
  return Promise.all(faces.map((face) => face.load())).then(
    () => {
      waiting = false;
    },
    (err: unknown) => {
      failed = err instanceof Error ? err.message : String(err);
      waiting = false;
    },
  );
};
