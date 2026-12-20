// THE POUR, DRAWN (the lead's B8072 and B8104, Dec 15, 2026: "how a player knows where a pour or spill went").
// One mesh of the liquid's own material, written each draw from the world alone (pour.ts), hidden while nothing
// pours and nothing is wet:
//   A STREAM for every vessel that let drink go on the tick drawn or the one before (`data.pourTick`) and did
//     not let it go into the player's mouth: a short arc to a struck head, else a straight column from the lowest point of its mouth
//     (`mouthPointOf`) down to where pour.ts has it land: the top of the drink in the glass it goes into
//     (`data.pourTo`, `pourInTick`), or the ground under the mouth (`groundAt`). No stream on a tick nothing
//     leaves: a vessel stood up, emptied or sealed draws none, and the next pour draws its own.
//   WHAT RUNS OVER a full glass (`data.overAt` on the glass, of the stream's tick): a second column from the
//     glass's rim, on the side away from the vessel that pours, down to the ground at its foot.
//   A WET PLACE for every place a vessel keeps (`wetSpotsOf`): a flat round on its ground, as wide as its
//     litres make it (`wetRadiusOf`). It stays where it landed.
// The drawer keeps nothing between draws: what is drawn is the world's of that tick. No three.js beyond the
// one mesh and its two attributes; nothing is made in a draw.
// WHAT THIS IS NOT: a picture of drink (no splash; the
// wet place is the liquid's colour, not a darker felt). Headset: UNKNOWN.
import * as THREE from "three";
import type { Thing, ThingsSlice, Vec3 } from "../../core/world";
import { kindOf } from "./kinds";
import { hyp2 } from "./hyp";
import { POUR, isOpen, mouthPointOf, rimOf, wetRadiusOf, wetSpotsOf } from "./pour";
import { groundYAt } from "./things";
import { ARC_STEPS } from "./delivery";

export const POUR_DRAW = {
  /** A stream's radius by the vessel it leaves, metres. */
  streamM: { glass: 0.006, whiskey_bottle: 0.004, beer_bottle: 0.0035 } as Record<string, number>,
  /** A stream is drawn on the tick its vessel let drink go and on the one after (the world is drawn a tick after its step). */
  lastsTicks: 1,
  /** A column's sides and a wet place's corners. */
  sides: 6,
  corners: 16,
  /** The most columns and wet places written in one draw. */
  columns: 12,
  places: 32,
  /** A wet place lies this far over its ground, metres: under the top of a card that lies there (0.3 mm). */
  overM: 0.0002,
} as const;

export interface DrawnStream {
  /** The vessel it leaves; for what runs over, the vessel that pours. */
  id: string;
  /** The glass or man it goes into, or "" for the ground; for what runs over, the glass it runs over. */
  into: string;
  over: boolean;
  from: Vec3;
  to: Vec3;
  radius: number;
}
export interface DrawnWet {
  /** The vessel that made it. */
  id: string;
  at: Vec3;
  radius: number;
  litres: number;
  on: string;
}
export interface PourDraw {
  mesh: THREE.Mesh;
  /** Writes the mesh for the world's things as of `tick`. */
  draw(things: ThingsSlice | null | undefined, tick: number): void;
}

const COLUMN_CORNERS = POUR_DRAW.sides * 6;
const PLACE_CORNERS = POUR_DRAW.corners * 3;
// At most the two hands can supply directed pours.
const ROOM = (POUR_DRAW.columns + 2 * (ARC_STEPS - 1)) * COLUMN_CORNERS + POUR_DRAW.places * PLACE_CORNERS;
const num = (v: unknown): number => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export const makePourDraw = (material: THREE.Material | THREE.Material[]): PourDraw => {
  const geometry = new THREE.BufferGeometry();
  const positions = new Float32Array(ROOM * 3);
  const normals = new Float32Array(ROOM * 3);
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute("normal", new THREE.BufferAttribute(normals, 3).setUsage(THREE.DynamicDrawUsage));
  geometry.setDrawRange(0, 0);
  // Its corners move every draw: its bounds are the room, set once (as the carried whiskey's are).
  geometry.boundingBox = new THREE.Box3(new THREE.Vector3(-4, -1.5, -4), new THREE.Vector3(4, 3.5, 4));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 6);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = "poured liquid";
  mesh.visible = false;
  mesh.frustumCulled = false;
  mesh.castShadow = false;
  const streams: DrawnStream[] = [];
  const wets: DrawnWet[] = [];
  const streamPool: DrawnStream[] = [];
  const wetPool: DrawnWet[] = [];
  mesh.userData.streams = streams;
  mesh.userData.wets = wets;
  // The unit round, once.
  const sideCos = new Float32Array(POUR_DRAW.sides + 1);
  const sideSin = new Float32Array(POUR_DRAW.sides + 1);
  for (let i = 0; i <= POUR_DRAW.sides; i++) {
    sideCos[i] = Math.cos((i / POUR_DRAW.sides) * Math.PI * 2);
    sideSin[i] = Math.sin((i / POUR_DRAW.sides) * Math.PI * 2);
  }
  const cornerCos = new Float32Array(POUR_DRAW.corners + 1);
  const cornerSin = new Float32Array(POUR_DRAW.corners + 1);
  for (let i = 0; i <= POUR_DRAW.corners; i++) {
    cornerCos[i] = Math.cos((i / POUR_DRAW.corners) * Math.PI * 2);
    cornerSin[i] = Math.sin((i / POUR_DRAW.corners) * Math.PI * 2);
  }
  let n = 0;
  let columns = 0;
  let places = 0;
  let written = false;
  const put = (x: number, y: number, z: number, nx: number, ny: number, nz: number): void => {
    const i = n * 3;
    positions[i] = x;
    positions[i + 1] = y;
    positions[i + 2] = z;
    normals[i] = nx;
    normals[i + 1] = ny;
    normals[i + 2] = nz;
    n++;
  };
  // A ring normal to the local tangent at u. The parabola is specified by
  // its two endpoints and the amount gravity alone dropped it on the way.
  const arcPoint = (x: number, y: number, z: number, dx: number, dy: number, dz: number, drop: number,
                    r: number, u: number, i: number): void => {
    const h = hyp2(dx, dz), slope = dy + drop * (1 - 2*u);
    const length = hyp2(h, slope);
    const c = sideCos[i]!, s = sideSin[i]!;
    const nx = (dz*c - dx*s*slope/length)/h;
    const ny = h*s/length;
    const nz = (-dx*c - dz*s*slope/length)/h;
    put(x + u*dx + r*nx, y + u*dy + u*(1-u)*drop + r*ny, z + u*dz + r*nz, nx, ny, nz);
  };
  const column = (id: string, into: string, over: boolean, x: number, top: number, z: number, foot: number, r: number,
                  endX = x, endZ = z, drop = 0): void => {
    const arc = drop > 0 && hyp2(endX-x, endZ-z) > 1e-8;
    if (columns >= POUR_DRAW.columns || !(top >= foot) || !Number.isFinite(x + top + z + foot + r + endX + endZ + drop)) return;
    if (n + (arc ? ARC_STEPS : 1) * COLUMN_CORNERS > ROOM - (POUR_DRAW.places - places) * PLACE_CORNERS) return;
    columns++;
    if (arc) {
      const dx = endX-x, dy = foot-top, dz = endZ-z;
      for (let step = 0; step < ARC_STEPS; step++) {
        const a = step / ARC_STEPS, b = (step+1) / ARC_STEPS;
        for (let i = 0; i < POUR_DRAW.sides; i++) {
          arcPoint(x,top,z,dx,dy,dz,drop,r,a,i);
          arcPoint(x,top,z,dx,dy,dz,drop,r,b,i+1);
          arcPoint(x,top,z,dx,dy,dz,drop,r,b,i);
          arcPoint(x,top,z,dx,dy,dz,drop,r,a,i);
          arcPoint(x,top,z,dx,dy,dz,drop,r,a,i+1);
          arcPoint(x,top,z,dx,dy,dz,drop,r,b,i+1);
        }
      }
    } else if (top - foot > 1e-6) for (let i = 0; i < POUR_DRAW.sides; i++) {
      const c0 = sideCos[i]!;
      const s0 = sideSin[i]!;
      const c1 = sideCos[i + 1]!;
      const s1 = sideSin[i + 1]!;
      put(x + c0 * r, top, z + s0 * r, c0, 0, s0);
      put(x + c1 * r, foot, z + s1 * r, c1, 0, s1);
      put(x + c0 * r, foot, z + s0 * r, c0, 0, s0);
      put(x + c0 * r, top, z + s0 * r, c0, 0, s0);
      put(x + c1 * r, top, z + s1 * r, c1, 0, s1);
      put(x + c1 * r, foot, z + s1 * r, c1, 0, s1);
    }
    const row = streamPool[streams.length] ?? (streamPool[streams.length] = { id: "", into: "", over: false, from: [0, 0, 0], to: [0, 0, 0], radius: 0 });
    row.id = id;
    row.into = into;
    row.over = over;
    row.from[0] = x;
    row.from[1] = top;
    row.from[2] = z;
    row.to[0] = endX;
    row.to[1] = foot;
    row.to[2] = endZ;
    row.radius = r;
    streams.push(row);
  };
  const place = (x: number, y: number, z: number, litres: number, _tick: number, on: string, from: Thing): void => {
    const r = wetRadiusOf(litres);
    if (places >= POUR_DRAW.places || !(r > 0) || !Number.isFinite(x + y + z)) return;
    places++;
    const at = y + POUR_DRAW.overM;
    for (let i = 0; i < POUR_DRAW.corners; i++) {
      put(x, at, z, 0, 1, 0);
      put(x + cornerCos[i + 1]! * r, at, z + cornerSin[i + 1]! * r, 0, 1, 0);
      put(x + cornerCos[i]! * r, at, z + cornerSin[i]! * r, 0, 1, 0);
    }
    const row = wetPool[wets.length] ?? (wetPool[wets.length] = { id: "", at: [0, 0, 0], radius: 0, litres: 0, on: "" });
    row.id = from.id;
    row.at[0] = x;
    row.at[1] = y;
    row.at[2] = z;
    row.radius = r;
    row.litres = litres;
    row.on = on;
    wets.push(row);
  };
  const mouth: Vec3 = [0, 0, 0];
  const rim: Vec3 = [0, 0, 0];
  const draw = (things: ThingsSlice | null | undefined, tick: number): void => {
    n = 0;
    columns = 0;
    places = 0;
    streams.length = 0;
    wets.length = 0;
    const list = things?.list;
    if (Array.isArray(list)) {
      for (const t of list) {
        const at = t?.data?.pourTick;
        if (typeof at !== "number" || at > tick || tick - at > POUR_DRAW.lastsTicks || !isOpen(t)) continue;
        // What left it on that tick went into his mouth: nothing falls.
        if (t.data.sipTick === at) continue;
        mouthPointOf(t, mouth);
        const r = POUR_DRAW.streamM[t.kind] ?? 0.004;
        if (t.data.deliveryTick === at && typeof t.data.deliveryMan === "string" && t.data.deliveryMan &&
            num(t.data.deliveryL) > 0) {
          column(t.id, t.data.deliveryMan, false, mouth[0], mouth[1], mouth[2], num(t.data.deliveryY), r,
            num(t.data.deliveryX), num(t.data.deliveryZ), num(t.data.deliveryDrop));
          continue;
        }
        let into: Thing | null = null;
        if (t.data.pourInTick === at && typeof t.data.pourTo === "string") {
          for (const g of list) {
            if (g && g.id === t.data.pourTo && isOpen(g)) {
              into = g;
              break;
            }
          }
        }
        if (into === null) {
          column(t.id, "", false, mouth[0], mouth[1], mouth[2], groundYAt(mouth[0], mouth[2]), r);
          continue;
        }
        // Down to the top of the drink in the glass (it stands or is held near upright: pour.ts, takesTiltRad).
        const tall = kindOf(into.kind).size[1];
        const top = into.p[1] - tall / 2 + tall * Math.min(1, Math.max(0, num(into.data.fill)));
        column(t.id, into.id, false, mouth[0], mouth[1], mouth[2], Math.min(top, mouth[1] - 0.001), r);
        if (into.data.overAt !== at) continue;
        // What runs over: from the rim, on the side away from the vessel that pours, to the ground at the glass's foot.
        rimOf(into, rim);
        let dx = mouth[0] - t.p[0];
        let dz = mouth[2] - t.p[2];
        const d = hyp2(dx, dz);
        if (d > 1e-6) {
          dx /= d;
          dz /= d;
        } else {
          dx = 0;
          dz = 1;
        }
        const out = POUR.mouthM.glass! + r;
        const x = rim[0] + dx * out;
        const z = rim[2] + dz * out;
        column(t.id, into.id, true, x, rim[1], z, groundYAt(x, z), r);
      }
      wetSpotsOf(things!, place);
    }
    if (n > 0) {
      geometry.setDrawRange(0, n);
      geometry.getAttribute("position").needsUpdate = true;
      geometry.getAttribute("normal").needsUpdate = true;
      mesh.visible = true;
      written = true;
    } else if (written) {
      geometry.setDrawRange(0, 0);
      mesh.visible = false;
      written = false;
    }
  };
  return { mesh, draw };
};
