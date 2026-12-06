// The card's two faces (src/shop/type/README.md; the lead's B1845, 6). The card's print is drawn with a
// typewriter's face and a pen's face that travel with the game, each with its licence beside it, so that the card
// reads the same on every device. The built page takes both files from its own host: they are parts of the build
// (Vite's `?url`), and no other host is asked for them. The card's first draw waits for both (`shopFacesIn`).
import typewriterUrl from "./type/Lekton-Bold.ttf?url";
import penUrl from "./type/PermanentMarker-Regular.ttf?url";

import { FAMILIES, loadFaces, type FaceScope, type ShopFace } from "./typeface";

export { PEN, shopFacesFailed, shopFacesIn, TYPEWRITER, whenShopFacesIn, type FaceScope, type ShopFace } from "./typeface";

export const SHOP_FACES: { readonly typewriter: ShopFace; readonly pen: ShopFace } = {
  typewriter: { family: FAMILIES.typewriter, url: typewriterUrl, weight: "bold", style: "normal" },
  pen: { family: FAMILIES.pen, url: penUrl, weight: "bold", style: "italic" },
};

/**
 * Asks the page for the card's two faces, once. The promise is kept when both are in (or cannot be had); a
 * later asker is given the same promise, so what it does then is done after the faces are in.
 * Where there is no page (a test's canvas), there is nothing to wait for.
 */
export const loadShopFaces = (scope: FaceScope = globalThis as unknown as FaceScope, again = false): Promise<void> => loadFaces([SHOP_FACES.typewriter, SHOP_FACES.pen], scope, again);
