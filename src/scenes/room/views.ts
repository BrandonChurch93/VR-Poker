// The three views from the seat as named cameras for stills (kit/06: V1 straight ahead, V2 to the right,
// V3 to the left), and the arithmetic of a camera, so that the framing checks need no browser.
// The camera is three.js's PerspectiveCamera: an upright field of view, looking from `from` to `to`, y up.
import type { Vec3 } from "../../core/world";
import { fan, neon, places, views, type NamedView, type ViewName } from "./layout";
import { lampPlaces } from "./room";

export { views, type NamedView, type ViewName };
export const VIEW_NAMES: readonly ViewName[] = ["V1", "V2", "V3"];

const sub = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const dot = (a: Readonly<Vec3>, b: Readonly<Vec3>) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a: Readonly<Vec3>, b: Readonly<Vec3>): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a: Readonly<Vec3>): Vec3 => {
  const l = Math.hypot(a[0], a[1], a[2]) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};

/**
 * The same three cameras under the names the frame interface draws a view by (`npm run still -- --view room.v1`):
 * plain numbers, for whoever keeps the list of views to make its own camera from.
 */
export const stillViews: Record<"room.v1" | "room.v2" | "room.v3", Pick<NamedView, "from" | "to" | "fovDegrees" | "aspect">> = {
  "room.v1": views.V1,
  "room.v2": views.V2,
  "room.v3": views.V3,
};

export interface Seen {
  /** Across the picture from -1 (left edge) to 1 (right edge), and up it from -1 (bottom) to 1 (top). */
  x: number;
  y: number;
  /** Metres in front of the camera; under 0 it is behind. */
  depth: number;
  /** In front of the camera and inside the picture's edges. */
  inside: boolean;
}
/** Where a point of the room falls in a view. */
export const seenIn = (view: Pick<NamedView, "from" | "to" | "fovDegrees" | "aspect">, point: Readonly<Vec3>): Seen => {
  const forward = unit(sub(view.to, view.from));
  const right = unit(cross(forward, [0, 1, 0]));
  const up = cross(right, forward);
  const d = sub(point, view.from);
  const depth = dot(d, forward);
  const half = Math.tan((view.fovDegrees * Math.PI) / 360);
  const x = dot(d, right) / (depth * half * view.aspect);
  const y = dot(d, up) / (depth * half);
  return { x, y, depth, inside: depth > 0 && Math.abs(x) <= 1 && Math.abs(y) <= 1 };
};

/** The middle of a named thing of the room: a row of layout.ts by its id, or `lamp`, `lamp.rim`, `lamp.pull`, `fan`, `neon`. */
export const middleOf = (id: string): Vec3 => {
  const at = lampPlaces();
  if (id === "lamp") return at.shade;
  if (id === "lamp.rim") return at.rim;
  if (id === "lamp.pull") return at.handle;
  if (id === "fan") return [...fan.hub] as Vec3;
  if (id === "neon") return [...neon.at] as Vec3;
  const row = places.find((p) => p.id === id);
  if (!row) throw new Error(`room: nothing named ${id}`);
  return [...row.at] as Vec3;
};
