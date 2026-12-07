/**
 * `info().mouths`: how wide each seen head's jaw is in the mesh the frame was drawn with, read from the scene
 * itself after a capture frame's draw: for every head hung under a node named `<man>_head_mount`
 * (src/faces/body.ts), the shape `jawOpen` as its skins hold it (src/faces/head.ts applyFace sets it), 0 to 1.
 * A head of several skins gives one row, the widest jaw among them. A head that is not seen, or lies under a
 * group that is not seen, gives no row. Null: there is no scene to read, so it was not read (never [] for that).
 *
 * Why: the sound's check of the mouth against the sound (how long the jaw rests while the voice's file sounds;
 * the lead's B1856 (4)) read the mouth's file under public/faces, not the head in the picture. With this the
 * recorder (tools/clip.mjs) writes the drawn jaw of every frame into the clip's record.
 */
interface Skin {
  readonly name: string;
  readonly visible: boolean;
  readonly children: readonly Skin[];
  readonly morphTargetDictionary?: Record<string, number>;
  readonly morphTargetInfluences?: readonly number[];
}

/** One seen head's jaw in a drawn frame. */
export interface Mouth {
  /** The man, from the mount's name: `sal_head_mount` gives "Sal". */
  readonly man: string;
  /** `jawOpen` as the drawn mesh holds it, 0 (at rest) to 1. */
  readonly jawOpen: number;
}

const MOUNT = /^([a-z]+)_head_mount$/;

export const mouthsIn = (root: Skin | null | undefined): Mouth[] | null => {
  if (!root) return null;
  const widest = new Map<string, number>();
  const walk = (o: Skin, man: string | null): void => {
    if (!o.visible) return;
    const named = MOUNT.exec(o.name);
    const under = named ? named[1]!.charAt(0).toUpperCase() + named[1]!.slice(1) : man;
    const at = o.morphTargetDictionary?.jawOpen;
    const value = at === undefined ? undefined : o.morphTargetInfluences?.[at];
    if (under !== null && typeof value === "number") widest.set(under, Math.max(widest.get(under) ?? 0, value));
    for (const child of o.children) walk(child, under);
  };
  walk(root, null);
  return [...widest].map(([man, jawOpen]) => ({ man, jawOpen }));
};
