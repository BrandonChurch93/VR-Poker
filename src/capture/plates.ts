/**
 * `info().plates`: how many plates of the page's words (the in-world captions) the scene is drawn with, read
 * from the scene itself after a capture frame's draw: the sheets named `ui.caption.<man>` (src/ui/words3d.ts)
 * that are seen, with every group above them seen. A plate's body (`ui.caption.<man>.body`) is not a second
 * plate. Null: there is no scene to read, so it was not read (never 0 for that).
 *
 * Why: the recorder (tools/clip.mjs) wrote captions: false for a take drawn with a plate in the frame, since it
 * knew only its own switch (the lead's B1730 (1)). With this count it names the frames that hold a plate.
 * On the rough tier the sheet is a proxy whose `visible` the words' draw sets the same way.
 */
interface Seen {
  readonly name: string;
  readonly visible: boolean;
  readonly children: readonly Seen[];
}

const PLATE = /^ui\.caption\.[^.]+$/;

export const platesIn = (root: Seen | null | undefined): number | null => {
  if (!root) return null;
  let n = 0;
  const walk = (o: Seen): void => {
    if (!o.visible) return;
    if (PLATE.test(o.name)) n++;
    for (const child of o.children) walk(child);
  };
  walk(root);
  return n;
};

/** One plate of the page's words in a drawn frame (`info().plateBoxes`). */
export interface PlateBox {
  /** The sheet's own name, `ui.caption.<man>`. The page uses its sheets in order, so the name is the sheet's place in that order and NOT the speaker (MEASURED: Vince's row C6.21 is drawn on `ui.caption.Sal`). */
  readonly sheet: string;
  /** The plate's whole box in the frame, px from the top left: [left, top, right, bottom]. It may lie outside the frame. Null: a corner is behind the camera. */
  readonly box: readonly [number, number, number, number] | null;
  /** The share of the plate's own area that lies inside the frame, 0 to 1. What stands in front of the plate is NOT read. */
  readonly seen: number;
}

interface Placed extends Seen {
  readonly matrixWorld: { readonly elements: ArrayLike<number> };
  readonly children: readonly Placed[];
}
interface Lens {
  readonly matrixWorldInverse: { readonly elements: ArrayLike<number> };
  readonly projectionMatrix: { readonly elements: ArrayLike<number> };
}

type P4 = [number, number, number, number];
const times = (m: ArrayLike<number>, [x, y, z, w]: P4): P4 => [
  m[0] * x + m[4] * y + m[8] * z + m[12] * w,
  m[1] * x + m[5] * y + m[9] * z + m[13] * w,
  m[2] * x + m[6] * y + m[10] * z + m[14] * w,
  m[3] * x + m[7] * y + m[11] * z + m[15] * w,
];
const areaOf = (q: readonly (readonly [number, number])[]): number => {
  let a = 0;
  for (let i = 0; i < q.length; i++) {
    const [x0, y0] = q[i];
    const [x1, y1] = q[(i + 1) % q.length];
    a += x0 * y1 - x1 * y0;
  }
  return Math.abs(a) / 2;
};
/** A polygon cut to the frame 0..width by 0..height (Sutherland-Hodgman, one edge of the frame at a time). */
const cutToFrame = (q: readonly (readonly [number, number])[], width: number, height: number): [number, number][] => {
  let out = q.map(([x, y]) => [x, y] as [number, number]);
  const edges: [0 | 1, number, 1 | -1][] = [[0, 0, 1], [0, width, -1], [1, 0, 1], [1, height, -1]];
  for (const [axis, at, sign] of edges) {
    const inside = (p: [number, number]) => (p[axis] - at) * sign >= 0;
    const next: [number, number][] = [];
    for (let i = 0; i < out.length; i++) {
      const a = out[i];
      const b = out[(i + 1) % out.length];
      if (inside(a)) next.push(a);
      if (inside(a) !== inside(b)) {
        const t = (at - a[axis]) / (b[axis] - a[axis]);
        next.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
      }
    }
    out = next;
    if (!out.length) break;
  }
  return out;
};

/**
 * `info().plateBoxes`: where each plate of the page's words that is seen lies in a frame of width by height px,
 * read from the scene and the camera the frame was drawn with: the four corners of the sheet (a unit square
 * under its own world matrix) through the camera, the box that holds them, and the share of the plate's area
 * inside the frame. Null: no scene or no camera, so it was not read. The lead's B1856 (2): a record may say
 * captions true only where the whole plate is in the picture.
 */
export const plateBoxesIn = (root: Placed | null | undefined, camera: Lens | null | undefined, width: number, height: number): PlateBox[] | null => {
  if (!root || !camera) return null;
  const list: PlateBox[] = [];
  const walk = (o: Placed): void => {
    if (!o.visible) return;
    if (PLATE.test(o.name)) {
      const corners = ([[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]] as const).map(([x, y]) => times(camera.projectionMatrix.elements, times(camera.matrixWorldInverse.elements, times(o.matrixWorld.elements, [x, y, 0, 1]))));
      const sheet = o.name;
      if (corners.some((c) => !(c[3] > 0))) list.push({ sheet, box: null, seen: 0 });
      else {
        const px = corners.map((c) => [((c[0] / c[3] + 1) / 2) * width, ((1 - c[1] / c[3]) / 2) * height] as [number, number]);
        const whole = areaOf(px);
        const round = (v: number) => Math.round(v * 10) / 10;
        list.push({
          sheet,
          box: [round(Math.min(...px.map((p) => p[0]))), round(Math.min(...px.map((p) => p[1]))), round(Math.max(...px.map((p) => p[0]))), round(Math.max(...px.map((p) => p[1])))],
          seen: whole > 0 ? Math.round((areaOf(cutToFrame(px, width, height)) / whole) * 1000) / 1000 : 0,
        });
      }
    }
    for (const child of o.children) walk(child);
  };
  walk(root);
  return list;
};
