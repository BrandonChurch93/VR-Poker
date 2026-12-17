// THE ROWS OF THE PRINT'S PICTURE IN THE PAGE, written once (the lead's B5491 (1), Dec 9, 2026). Not a test file: the
// two files that hold the rows call `printPictureRows`: tests/shop.printpicture.browser.test.ts (the rough tier
// whole, and the film tier's "not on nothing", P1, P13, P7 and P2) and tests/shop.printpicture.film-nights.test.ts
// (the film tier's P6, P8, P9 and P14, P11 and P12, in the project `nights`). The bars' words and how the rows read
// are at the head of the browser file. No bar, number, still or time limit differs from the one file there was:
// each row's words are as they were, and each still it reads is drawn as it was.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { PRINT_PICTURE } from "../src/shop/printpicture";
import { readTheList } from "../src/sound/testing/listread";

export const PRESET = "night.later";
export const SIZE = { width: 320, height: 180 } as const;
const HZ = config.clock.tickHz;
export const PER = HZ / config.clock.captureFps;
export const DEVELOP = Math.round(config.shop.printDevelopSeconds * HZ);
const RECHARGE = Math.round(config.shop.cameraRechargeSeconds * HZ);
const KEPT = config.shop.printsKept;
export const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
/**
 * THE TICK OF A NIGHT'S FIRST USE, FROM THE THINGS' OWN REST (the lead's B9545, Dec 16, 2026). Sal now takes each
 * price at the table before he serves (pay first, B9264), so a use timed from the order can come before the thing:
 * MEASURED on 372b0bac8 with the camera bought on tick 30, it rests on the felt on tick 828, and the snap these
 * rows pressed on tick 600 made no row. The night is played here once with its buys alone (the take's own night,
 * src/capture/worldtake.ts: the page's `makeTake` plays the same) until every thing bought lies at rest in the room, bound
 * 2,400 ticks a thing (the bound of tests/shop.served.ts); the first use is on the next whole second at least 60
 * ticks after. (At rest in the room and not "on the felt": MEASURED, the flare served with the camera on the felt
 * comes to rest on the floor, tick 1477; the rows strike it by the press as they did.) State, and no count of ticks; every other tick of the rows is counted from it as it was from 600.
 *
 * THE LIST IS READ FIRST (src/sound/testing/listread.ts: "every tool and test that makes a night or a take in Node
 * and wants the page's night calls it once, before `startNight`"). It was not: this night was Node's with silent
 * lengths and the page's was another. MEASURED Dec 16, 2026 on 6ffc7f580, the flare's night of the spread's rows:
 * here the camera was done on tick 828 and the flare on 1477, on the page on 851 and 1507 (Donnie's E3.04 ends on
 * tick 130 there, 96 here), so the strike pressed on tick 1500 came before the flare lay and no flare burned at the snap.
 */
const LIST = await readTheList();
console.log(LIST.said);
export const firstUseTick = (buys: readonly { tick: number; item: string }[]): number => {
  const night = startNight({ preset: PRESET, seed: config.seed, script: buys.map((b) => ({ tick: b.tick, presses: [`shop.buy:${b.item}`] })) });
  const w = night.engine.world;
  const rest = (): boolean => buys.every((b) => w.things.list.some((t) => t && t.kind === b.item && t.owner === "You" && t.where !== "away" && t.where !== "air" && t.asleep === true));
  const by = buys.length * 2_400;
  while (w.tick - night.startTick < by && !rest()) night.engine.step(1);
  if (!rest()) throw new Error(`${buys.map((b) => b.item).join(" and ")}: not at rest in the room within ${by} ticks of the night's start`);
  return Math.ceil((w.tick - night.startTick + 60) / HZ) * HZ;
};
/** The first snap, alone until it has come up and 60 ticks more; then 7 more, each a recharge and 20 ticks after the last; then one that is met late. */
export const T0 = firstUseTick([{ tick: 30, item: "camera" }]);
const SNAPS = 8;
const snapTick = (k: number): number => (k === 0 ? T0 : T0 + DEVELOP + 160 + (k - 1) * (RECHARGE + 20));
/** A snap pressed inside the first one's recharge: it is to make no row and no lens's draw. */
const EARLY_T = T0 + 90;
const LATE_T = snapTick(SNAPS - 1) + RECHARGE + 20;
const TICKS = LATE_T + DEVELOP + 120;
const LAMP_OUT_T = 300;
export const frameOf = (tick: number): number => tick / PER;
/** A still of the frame that first holds the snap's row and its print's thing: 2 ticks after the snap. */
const snapFrame = (k: number): number => frameOf(snapTick(k) + 2);
const BEFORE = frameOf(T0 - 200);
/** The frames after the snap's frame: T + 4, T + 120, D and D + 60. */
const AFTER_TICKS = [T0 + 4, T0 + 120, T0 + DEVELOP, T0 + DEVELOP + 60] as const;
/** The frames after a snap's own that a part of its lens's draw may fall on, on the rough tier (the lead's B5656 (2): "no more than 5 frames" in all). */
const SPREAD_FRAMES = 4;
const LATE = frameOf(LATE_T + DEVELOP + 60);
/**
 * The film tier's last still: D + 660 of the first snap. It was the rough tier's (LATE, tick 2700), with the first
 * snap's target asked for there: by then the first print's row is no longer kept (6 are, of 9), so there was no
 * target to read and P7 read -1 px on film however the picture was built (SEEN Dec 9, 2026, 4:41 PM MT, with the
 * picture built: 20 of 21, this one red). At D + 660 the first row is still kept, and the rows of the snaps since
 * (their frames are not drawn on film) are first met late, two of them after they have come up: P2 reads them.
 */
const FILM_LAST_T = T0 + DEVELOP + 660;
const FILM_LAST = frameOf(FILM_LAST_T);
/** P7 on the rough tier: the oldest print still kept at the last still is the 4th snap's. */
const OLD_KEPT = SNAPS + 1 - KEPT;

export type Tier = "rough" | "film";
/**
 * Which of the rows a file holds (the lead's B5491 (1), Dec 9, 2026). "whole": every row and every still, the rough
 * tier in the browser file. "page": the film tier's rows left in the browser file ("not on nothing", P1, P13, P7,
 * P2) and the stills they read. "nights": the film tier's P6, P8, P9 and P14, P11 and P12 with their own stills
 * (the stills with the fields left out, the night with no snap, the fresh page, the lamp out), in the nights' file.
 */
export type Part = "whole" | "page" | "nights";
export interface Pictures {
  targets: number;
  lensDraws: number;
  lensTicks: number[];
  lensCost: { calls: number; triangles: number } | null;
  made: { targets: number; textures: number; materials: number; shapes: number };
  late: string[];
  prints: { row: string; thing: string | null; picture: boolean; share: number; drawn?: number }[];
  /** P16: every part of a lens's draw the drawer has drawn: the row, the world's tick of the frame it fell on, its draws, triangles and shapes, and its ms with the keeping and the handing back. */
  parts?: { row: string; tick: number; calls: number; triangles: number; shapes: number; ms: number }[];
}
export interface Ask {
  frame: number;
  /** The fields given no layer for this still. */
  out?: boolean;
  /** The row's own draw through its own lens, after the eye's first draw of this still. */
  own?: boolean;
  /** The target's px of the row whose snap's tick this is. */
  px?: number;
  /** P16.2: each shape's draws are counted in this still: in the drawer's own lens's draws and in the row's own draw. */
  shapes?: boolean;
}
export interface Shot {
  frame: number;
  tick: number;
  w: number;
  h: number;
  b64: string;
  /** The eye's draws of the scene in this still, and the renderer's own count over them. */
  renders: number;
  calls: number;
  triangles: number;
  memory: { textures: number; geometries: number; programs: number } | null;
  pictures: Pictures | null;
  rows: { id: string; tick: number; developedAt: number }[];
  printThings: string[];
  camera: { p: number[]; q: number[] } | null;
  lampOn: boolean | null;
  fieldsOut: number;
  target: string | null;
  own: string | null;
  ownSaid: string;
  /** The row's own draw made once more with the table's prints hidden (P15), and how many shapes that hid. */
  ownBare: string | null;
  ownBareHid: number;
  /**
   * P16: the drawer's own lens's draws in this still, counted here and not by the drawer: how many, and the renderer's
   * count and the ms between the scene's before-draw and after-draw hooks of each; `sceneMs` is the same of the eye's last draw.
   */
  lens: { renders: number; calls: number; triangles: number; ms: number };
  sceneMs: number;
  /** The renderer's count over the row's own draw. */
  ownCount: { calls: number; triangles: number } | null;
  /** P16.2: every shape drawn so far on this page in a lens's draw of the drawer's or in the row's own draw: its name, and its draws in each. */
  shapes: { name: string; parts: number; own: number }[] | null;
  /** The hand that holds the camera's thing, or null. */
  holder: string | null;
  /** The shop's flare as the world tells it: the ticks it burns from and until, or null. */
  flare: { since: number; until: number } | null;
}
export type Page = { evaluate: <A, R>(fn: (a: A) => Promise<R>, a: A) => Promise<R> };
export type Script = { tick: number; presses?: string[]; [more: string]: unknown }[];

export const load = async (page: Page, script: Script, ticks: number = TICKS): Promise<void> => {
  await page.evaluate(
    async ({ preset, seed, script, ticks }: { preset: string; seed: number; script: Script; ticks: number }) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const v = (window as any).vrPoker;
      const made = await v.makeTake({ preset, seed, script, ticks });
      await v.loadTake(made.text);
      /* eslint-enable @typescript-eslint/no-explicit-any */
    },
    { preset: PRESET, seed: config.seed, script, ticks },
  );
};

/** The row's own lens, worked out here from the camera's thing: the thing's turn of the glass's middle, and half a turn about the thing's upright. */
export const lensFrom = (camera: { p: number[]; q: number[] }): { p: number[]; q: number[] } => {
  const [x, y, z, w] = camera.q;
  // The thing's three axes in the room, from its turn.
  const ax = [1 - 2 * (y * y + z * z), 2 * (x * y + z * w), 2 * (x * z - y * w)];
  const ay = [2 * (x * y - z * w), 1 - 2 * (x * x + z * z), 2 * (y * z + x * w)];
  const az = [2 * (x * z + y * w), 2 * (y * z - x * w), 1 - 2 * (x * x + y * y)];
  const [lx, ly, lz] = PRINT_PICTURE.lensAt;
  const p = [0, 1, 2].map((k) => camera.p[k] + ax[k] * lx + ay[k] * ly + az[k] * lz);
  // q times a half turn about y: (x, y, z, w) times (0, 1, 0, 0).
  return { p, q: [-z, w, x, -y] };
};

/** `hide`: the name of a shape left out of the row's own draw with everything under it (the hand that holds the camera, by its name). */
export const shot = async (page: Page, ask: Ask, lens: { p: number[]; q: number[] } | null, hide: string | null = null): Promise<Shot> =>
  page.evaluate(
    async ({ ask, lens, deg, near, side, hide }: { ask: Ask; lens: { p: number[]; q: number[] } | null; deg: number; near: number; side: number; hide: string | null }) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const w = window as any;
      const v = w.vrPoker;
      let scene = w.vrPokerWorld.lights.group;
      while (scene.parent) scene = scene.parent;
      const b64 = (bytes: Uint8Array): string => {
        let s = "";
        for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
        return btoa(s);
      };
      const fields: any[] = [];
      scene.traverse((o: any) => {
        if (typeof o.name === "string" && o.name.startsWith("shop.print.field.") && o.isMesh) fields.push(o);
      });
      const masks = fields.map((f) => f.layers.mask);
      if (ask.out) for (const f of fields) f.layers.mask = 0;
      let renderer: any = null;
      let depth = 0;
      let renders = 0;
      let reset: boolean | null = null;
      let own: string | null = null;
      let ownBare: string | null = null;
      let ownBareHid = 0;
      let ownSaid = ask.own ? "the row's own draw was not reached" : "not asked";
      // P16: the drawer's own lens's draws, counted here between this scene's two hooks; and each shape's draws.
      const lensSum = { renders: 0, calls: 0, triangles: 0, ms: 0 };
      let began = { calls: 0, triangles: 0, at: 0 };
      let lensNow = false;
      let ownNow = false;
      let sceneFrom = 0;
      let sceneMs = 0;
      let ownCount: { calls: number; triangles: number } | null = null;
      const isLens = (r: any): boolean => String(r?.getRenderTarget?.()?.texture?.name ?? "").startsWith("shop.print.picture.");
      const counted: { parts: Map<any, number>; own: Map<any, number> } = (w.__printSpreadShapes ??= { parts: new Map(), own: new Map() });
      const hookedShapes: [any, any][] = [];
      if (ask.shapes) {
        scene.traverse((o: any) => {
          if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
          const was = o.onAfterRender;
          hookedShapes.push([o, was]);
          o.onAfterRender = function (this: unknown, ...b: any[]) {
            if (lensNow) counted.parts.set(o, (counted.parts.get(o) ?? 0) + 1);
            else if (ownNow) counted.own.set(o, (counted.own.get(o) ?? 0) + 1);
            return was.apply(this, b);
          };
        });
      }
      const wasBefore = scene.onBeforeRender;
      const wasAfter = scene.onAfterRender;
      scene.onBeforeRender = function (this: unknown, ...a: any[]) {
        depth++;
        if (isLens(a[0])) {
          lensNow = true;
          began = { calls: Number(a[0].info.render.calls), triangles: Number(a[0].info.render.triangles), at: performance.now() };
        } else if (depth === 1) sceneFrom = performance.now();
        // The print's own lens's draw, made by the drawer when the eye's draw has ended, is not one of the eye's draws
        // (it was counted as one: "the eye's 2 draws" on rough, 17 on film, and the frame's sum printed from it was wrong).
        const lensDraw = String(a[0]?.getRenderTarget?.()?.texture?.name ?? "").startsWith("shop.print.picture.");
        if (depth === 1 && !lensDraw) {
          if (!renderer) {
            renderer = a[0];
            reset = renderer.info.autoReset;
            renderer.info.autoReset = false;
            renderer.info.reset();
          }
          renders++;
        }
        return wasBefore.apply(this, a);
      };
      scene.onAfterRender = function (this: unknown, ...a: any[]) {
        try {
          const lensEnds = lensNow && isLens(a[0]);
          if (lensEnds) {
            lensNow = false;
            lensSum.renders++;
            lensSum.calls += Number(a[0].info.render.calls) - began.calls;
            lensSum.triangles += Number(a[0].info.render.triangles) - began.triangles;
            lensSum.ms += performance.now() - began.at;
          } else if (depth === 1) sceneMs = performance.now() - sceneFrom;
          wasAfter.apply(this, a);
          if (lensEnds) return;
          if (depth !== 1 || !ask.own || own !== null || ownSaid.startsWith("failed") || scene.overrideMaterial) return;
          const r = a[0];
          const eye = a[2];
          const bound = r.getRenderTarget();
          if (!lens || !bound) {
            ownSaid = !lens ? "failed: no camera thing was given to work the lens out from" : "failed: the eye's draw has no target of its own to take the target's kind from";
            return;
          }
          const cam = new eye.constructor(deg, 1, near, eye.far);
          cam.position.set(lens.p[0], lens.p[1], lens.p[2]);
          cam.quaternion.set(lens.q[0], lens.q[1], lens.q[2], lens.q[3]);
          cam.layers.mask = eye.layers.mask;
          cam.updateProjectionMatrix();
          const target = new bound.constructor(side, side, { colorSpace: "srgb" });
          const count = r.info.render;
          const keep = { xr: r.xr.enabled, shadows: r.shadowMap.autoUpdate, calls: count.calls, triangles: count.triangles, points: count.points, lines: count.lines };
          const shown = fields.map((f) => f.visible);
          const hidden = hide ? (a[1].getObjectByName(hide) ?? null) : null;
          const hiddenShown = hidden ? hidden.visible : false;
          if (hide && !hidden) {
            ownSaid = `failed: no shape named ${hide} is in the scene to leave out of the row's own draw`;
            return;
          }
          // The camera's own flash is not in its picture (src/shop/pieces3d.ts, LENS_DRAW: the one number every set of
          // flat pieces reads): this draw is told a lens's, as the print's own lens's draw is.
          const lensDraw = a[1].getObjectByName("shop.uses.pieces")?.material?.uniforms?.lensDraw ?? null;
          if (!lensDraw) {
            ownSaid = "failed: the used things' flat pieces hold no lensDraw number to tell this draw a lens's";
            return;
          }
          // The snap's own print is not in its own picture: the print's thing made last (its data.made the greatest
          // number), by the shape the shop draws it with (userData.thingId), as the print's own lens's draw leaves it out.
          const thingsNow = ((): any[] => {
            const s = v.state();
            return (Array.isArray(s?.things) ? s.things : (s?.things?.list ?? [])) as any[];
          })();
          let newest: any = null;
          for (const t of thingsNow) {
            if (t.kind !== "print" || t.where === "away" || typeof t.data?.made !== "string") continue;
            if (!newest || Number(String(t.data.made).slice(5)) > Number(String(newest.data.made).slice(5))) newest = t;
          }
          let ownPrint: any = null;
          if (newest) a[1].traverse((o: any) => { if (!ownPrint && o.userData?.thingId === newest.id) ownPrint = o; });
          const ownPrintShown = ownPrint ? ownPrint.visible : false;
          try {
            // The snap's own field is left out, as it is from the print's own lens's draw; at the first snap no other field is in the room.
            for (const f of fields) f.visible = false;
            if (hidden) hidden.visible = false;
            if (ownPrint) ownPrint.visible = false;
            lensDraw.value = 1;
            r.xr.enabled = false;
            r.shadowMap.autoUpdate = false;
            r.setRenderTarget(target);
            r.clear();
            ownNow = true;
            try {
              r.render(a[1], cam);
            } finally {
              ownNow = false;
            }
            ownCount = { calls: Number(count.calls) - keep.calls, triangles: Number(count.triangles) - keep.triangles };
            const px = new Uint8Array(side * side * 4);
            r.readRenderTargetPixels(target, 0, 0, side, side, px);
            own = b64(px);
            ownSaid = `drawn after the eye's draw ${renders} of this still`;
            // P15: the same draw once more with the table's prints hidden. At the first snap the one print in the room is that snap's own.
            const sheets: any[] = [];
            a[1].traverse((o: any) => {
              if (o.isMesh && o.visible && o.name === "every print") sheets.push(o);
            });
            try {
              for (const o of sheets) o.visible = false;
              r.clear();
              r.render(a[1], cam);
              const bare = new Uint8Array(side * side * 4);
              r.readRenderTargetPixels(target, 0, 0, side, side, bare);
              ownBare = b64(bare);
              ownBareHid = sheets.length;
            } finally {
              for (const o of sheets) o.visible = true;
            }
          } finally {
            lensDraw.value = 0;
            if (ownPrint) ownPrint.visible = ownPrintShown;
            for (const [i, f] of fields.entries()) f.visible = shown[i];
            if (hidden) hidden.visible = hiddenShown;
            r.xr.enabled = keep.xr;
            r.shadowMap.autoUpdate = keep.shadows;
            r.setRenderTarget(bound);
            count.calls = keep.calls;
            count.triangles = keep.triangles;
            count.points = keep.points;
            count.lines = keep.lines;
            target.dispose();
          }
        } finally {
          depth--;
        }
      };
      let url: string;
      let calls = 0;
      let triangles = 0;
      try {
        url = await v.still("eyes", ask.frame);
      } finally {
        scene.onBeforeRender = wasBefore;
        scene.onAfterRender = wasAfter;
        for (const [o, was] of hookedShapes) o.onAfterRender = was;
        for (const [i, f] of fields.entries()) f.layers.mask = masks[i];
        if (renderer) {
          calls = Number(renderer.info.render.calls);
          triangles = Number(renderer.info.render.triangles);
          renderer.info.autoReset = reset;
        }
      }
      const world = v.state();
      const rows = ((world?.shop?.prints ?? []) as any[]).map((p) => ({ id: String(p.id), tick: Number(p.tick), developedAt: Number(p.developedAt) }));
      const things = (Array.isArray(world?.things) ? world.things : (world?.things?.list ?? [])) as any[];
      const printThings = things.filter((t) => t.kind === "print" && t.where !== "away").map((t) => String(t.id));
      const cameraThing = things.find((t) => t.kind === "camera" && t.where !== "away");
      const camera = cameraThing ? { p: Array.from(cameraThing.p as number[]), q: Array.from(cameraThing.q as number[]) } : null;
      const holder = cameraThing ? ((["left", "right"] as const).find((side) => world?.hands?.[side]?.holds === cameraThing.id) ?? null) : null;
      const nameOf = (o: any): string => {
        const names: string[] = [];
        for (let p = o; p && names.length < 3; p = p.parent) if (p.name) names.push(String(p.name));
        return names.join(" < ") || `(no name, ${String(o.type)})`;
      };
      const shapes = ask.shapes ? [...new Set([...counted.parts.keys(), ...counted.own.keys()])].map((o) => ({ name: nameOf(o), parts: counted.parts.get(o) ?? 0, own: counted.own.get(o) ?? 0 })) : null;
      const lamp = world?.room?.lamp;
      const tool = w.vrPokerShop && typeof w.vrPokerShop.printPictures === "function" ? w.vrPokerShop.printPictures() : null;
      let target: string | null = null;
      if (ask.px !== undefined && w.vrPokerShop && typeof w.vrPokerShop.printPicture === "function") {
        const row = rows.find((r) => r.tick === ask.px);
        const got = row ? w.vrPokerShop.printPicture(row.id) : null;
        if (got && got.rgba) target = b64(got.rgba as Uint8Array);
      }
      const img = new Image();
      img.src = url;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.naturalWidth;
      c.height = img.naturalHeight;
      const g = c.getContext("2d", { willReadFrequently: true }) as CanvasRenderingContext2D;
      g.drawImage(img, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data;
      const rgb = new Uint8Array(c.width * c.height * 3);
      for (let i = 0; i < c.width * c.height; i++) {
        rgb[i * 3] = d[i * 4];
        rgb[i * 3 + 1] = d[i * 4 + 1];
        rgb[i * 3 + 2] = d[i * 4 + 2];
      }
      const memory = renderer ? { textures: Number(renderer.info.memory.textures), geometries: Number(renderer.info.memory.geometries), programs: Number(renderer.info.programs?.length ?? 0) } : null;
      return { frame: ask.frame, tick: Number(world?.tick), w: c.width, h: c.height, b64: b64(rgb), renders, calls, triangles, memory, pictures: tool, rows, printThings, camera, lampOn: lamp ? Boolean(lamp.on) : null, fieldsOut: ask.out ? fields.length : 0, target, own, ownSaid, ownBare, ownBareHid, lens: lensSum, sceneMs, ownCount, shapes, holder, flare: world?.shop?.flare ? { since: Number(world.shop.flare.since), until: Number(world.shop.flare.until) } : null };
      /* eslint-enable @typescript-eslint/no-explicit-any */
    },
    { ask, lens, deg: PRINT_PICTURE.lensDegrees, near: PRINT_PICTURE.nearM, side: PRINT_PICTURE.px, hide },
  );

/** How many px differ between two runs of bytes, `step` bytes a px. */
export const differingBytes = (a: string | null, b: string | null, step: number): number => {
  if (a === null || b === null) return -1;
  const x = Buffer.from(a, "base64");
  const y = Buffer.from(b, "base64");
  if (x.length !== y.length) return Math.max(x.length, y.length) / step;
  let n = 0;
  for (let i = 0; i < x.length; i += step) {
    for (let k = 0; k < step; k++) {
      if (x[i + k] !== y[i + k]) {
        n++;
        break;
      }
    }
  }
  return n;
};
export const differing = (a: Shot, b: Shot): number => differingBytes(a.b64, b.b64, 3);
/** The sum over px and channels of how far two stills are apart, in levels. */
export const apart = (a: Shot, b: Shot): number => {
  const x = Buffer.from(a.b64, "base64");
  const y = Buffer.from(b.b64, "base64");
  let n = 0;
  for (let i = 0; i < Math.min(x.length, y.length); i++) n += Math.abs(x[i] - y[i]);
  return n;
};
/** A target's mean Lum (Rec. 709 on the bytes) and how many colours it holds. */
export const targetRead = (t: string | null): { lum: number; colours: number; px: number } => {
  if (t === null) return { lum: Number.NaN, colours: 0, px: 0 };
  const x = Buffer.from(t, "base64");
  const seen = new Set<number>();
  let sum = 0;
  for (let i = 0; i < x.length; i += 4) {
    sum += 0.2126 * x[i] + 0.7152 * x[i + 1] + 0.0722 * x[i + 2];
    seen.add((x[i] << 16) | (x[i + 1] << 8) | x[i + 2]);
  }
  return { lum: sum / (x.length / 4), colours: seen.size, px: x.length / 4 };
};
const NOT_BUILT = "window.vrPokerShop.printPictures() is not on the page: the print's picture is not built";
const pictures = (s: Shot): Pictures => {
  expect(s.pictures, `${NOT_BUILT} (frame ${s.frame}, tick ${s.tick})`).not.toBeNull();
  return s.pictures!;
};
const madeSum = (p: Pictures): number => p.made.targets + p.made.textures + p.made.materials + p.made.shapes;
export const memoryOf = (s: Shot): string => (s.memory ? `textures ${s.memory.textures}, geometries ${s.memory.geometries}, programs ${s.memory.programs}` : "no renderer reached");

export const printPictureRows = (tier: Tier, part: Part): void => void describe(`the print's picture in the page, ${tier} tier (B5253 (4), B5338 (b): P1, P2, P6 to P14)`, () => {
  /** A row of the parts named: written once here, held by the file whose part it is. */
  const has = (...parts: Part[]): typeof it => (parts.includes(part) ? it : (((): void => undefined) as unknown as typeof it));
  const script: Script = [{ tick: 30, presses: ["shop.buy:camera"] }];
  for (let k = 0; k < SNAPS; k++) script.push({ tick: snapTick(k), presses: [SNAP] });
  script.push({ tick: EARLY_T, presses: [SNAP] });
  script.push({ tick: LATE_T, presses: [SNAP] });
  script.sort((a, b) => a.tick - b.tick);
  /**
   * The stills of the night with the snaps, in the order they are drawn; film draws the first snap alone and one still
   * at its D + 660. The part "page" draws D + 60 alone of the frames after the snap's (P7 reads its target) and none
   * with the fields left out; the part "nights" draws no last still (P7 and P2 are the page's).
   */
  // THE SPREAD (the lead's B5656 and B5672, Dec 9, 2026; kit/notes/shop/LENS-SPREAD-WORDS.md, ruled: "P1 then reads the
  // target at the frame it is whole"). On the rough tier the lens's draw of a snap may be made in parts on the snap's
  // frame and the 4 frames after it, so each snap's frame is followed here by those 4 frames, drawn in order, and a
  // row that reads a snap's target or asks whether a print has its picture reads it at the 5th frame from the snap's
  // (`wholeOf`). On film the whole draw is one part on the snap's frame and every still is as it was. No still that was
  // drawn before is left out; the first frame after the first snap's (T + 4) was drawn already, with its twin.
  const SPREAD = tier === "rough" ? SPREAD_FRAMES : 0;
  const plan: Ask[] = [{ frame: BEFORE }, { frame: snapFrame(0), px: T0 }, { frame: snapFrame(0), own: true }];
  if (part === "page") plan.push({ frame: frameOf(T0 + DEVELOP + 60), px: T0 });
  else {
    for (const [j, t] of AFTER_TICKS.entries()) {
      // Three stills of the tick (B9650): its first drawing, the same with the fields left out, and the same with the
      // fields in again. The last two are of one layout: a print come to rest is drawn alone on the first drawing
      // after it stops and in the room's one still shape from the next, so the first is not the fields' measure.
      plan.push({ frame: frameOf(t), px: t === T0 + DEVELOP + 60 ? T0 : undefined }, { frame: frameOf(t), out: true }, { frame: frameOf(t) });
      // After T + 4 and its twin: the 3rd, 4th and 5th frames from the first snap's, the target read at the 5th.
      if (j === 0) for (let f = 2; f <= SPREAD; f++) plan.push({ frame: snapFrame(0) + f, px: f === SPREAD ? T0 : undefined });
    }
  }
  const AFTER_AT = 3;
  /** The stills put in after T + 4 and its twin: the 3rd to the 5th frame from the first snap's (rough), none on film. */
  const SPREAD_STILLS = Math.max(0, SPREAD - 1);
  /** The stills of each tick after the snap: the first drawing, the fields left out, the fields in again. */
  const AFTER_STILLS = 3;
  const SNAPS_AT = AFTER_AT + AFTER_TICKS.length * AFTER_STILLS + SPREAD_STILLS;
  /** Each later snap on the rough tier: its frame and the 4 after it. */
  const SNAP_STILLS = 1 + SPREAD;
  if (tier === "rough" && part === "whole") {
    for (let k = 1; k < SNAPS; k++) for (let f = 0; f <= SPREAD; f++) plan.push({ frame: snapFrame(k) + f, px: k === OLD_KEPT && f === SPREAD ? snapTick(k) : undefined });
  }
  if (part !== "nights") plan.push(tier === "rough" ? { frame: LATE, px: snapTick(OLD_KEPT) } : { frame: FILM_LAST, px: T0 });
  /** The same frames of P8 in a night with the camera bought and no snap. */
  const bare: Ask[] = part === "page" ? [] : [{ frame: snapFrame(0) }, { frame: snapFrame(0) }, ...AFTER_TICKS.map((t) => ({ frame: frameOf(t) }))];
  /** P11: a fresh page, the same take, the same first two frames. */
  const again: Ask[] = part === "page" ? [] : [{ frame: BEFORE }, { frame: snapFrame(0), px: T0 }];
  /** P12: the first snap alone in a night whose lamp was put out on tick 300. */
  const dark: Ask[] = part === "page" ? [] : [{ frame: snapFrame(0), px: T0 }, { frame: snapFrame(0), own: true }];
  // The spread: on the rough tier both nights go on to the 5th frame from the snap's, where the target is read.
  for (const asks of part === "page" ? [] : [again, dark]) for (let f = 1; f <= SPREAD; f++) asks.push({ frame: snapFrame(0) + f, px: f === SPREAD ? T0 : undefined });
  const darkScript: Script = [{ tick: 30, presses: ["shop.buy:camera"] }, { tick: LAMP_OUT_T, presses: ["lamp.chain"] }, { tick: T0, presses: [SNAP] }];
  const shots: Shot[] = [];
  const bares: Shot[] = [];
  const agains: Shot[] = [];
  const darks: Shot[] = [];
  const closes: (() => Promise<void>)[] = [];
  let page: Page | null = null;
  const at = (i: number): Shot => {
    expect(shots[i], `still ${i} of ${plan.length} (frame ${plan[i]?.frame}) was drawn`).toBeDefined();
    return shots[i];
  };
  const after = (j: number): Shot => at(AFTER_AT + j * AFTER_STILLS + (j > 0 ? SPREAD_STILLS : 0));
  const afterOut = (j: number): Shot => at(AFTER_AT + j * AFTER_STILLS + 1 + (j > 0 ? SPREAD_STILLS : 0));
  /** The tick's third still: the fields in again, the layout the still with the fields out had. */
  const afterIn = (j: number): Shot => at(AFTER_AT + j * AFTER_STILLS + 2 + (j > 0 ? SPREAD_STILLS : 0));
  /** The still of snap k's own frame (k from 1, the rough tier's later snaps). */
  const snapAt = (k: number): Shot => at(SNAPS_AT + (k - 1) * SNAP_STILLS);
  /** The still at which snap k's target is whole: the 5th frame from the snap's on the rough tier; on film the snap's frame's own still. */
  const wholeOf = (k: number): Shot => (SPREAD === 0 ? at(1) : k === 0 ? at(AFTER_AT + AFTER_STILLS + SPREAD_STILLS - 1) : at(SNAPS_AT + (k - 1) * SNAP_STILLS + SPREAD));
  /** The same still of the fresh page and of the night with the lamp out. */
  const wholeAgain = (): Shot => agains[1 + SPREAD];
  const wholeDark = (): Shot => (SPREAD === 0 ? darks[0] : darks[1 + SPREAD]);
  /** The still of D + 60 with the fields in it. */
  const d60 = (): Shot => (part === "page" ? at(AFTER_AT) : after(3));

  // One page at a time: each is shut before the next is opened. A hook draws at most 3 stills: a film still draws the scene 16 times.
  // What each night costs (the lead's B5417 (2)): the page and the take, then each still, in seconds, printed at the end.
  const costs: string[] = [];
  const seconds = (from: number): string => ((Date.now() - from) / 1000).toFixed(1);
  const night = (name: string, asks: Ask[], into: Shot[], withScript: Script): void => {
    beforeAll(async () => {
      const from = Date.now();
      const shut = closes.pop();
      if (shut) await shut();
      page = null;
      const opened = await openPage({ ...SIZE, tier, seed: config.seed, query: { preset: PRESET } });
      closes.push(opened.close);
      page = opened.page as Page;
      const opening = seconds(from);
      const taking = Date.now();
      await load(page, withScript);
      costs.push(`${name}: the page ${opening} s, the take ${seconds(taking)} s`);
    }, 240_000);
    for (let i = 0; i < asks.length; i += 3) {
      beforeAll(async () => {
        for (const ask of asks.slice(i, i + 3)) {
          const from = Date.now();
          const last = into[into.length - 1];
          into.push(await shot(page!, ask, ask.own && last && last.camera ? lensFrom(last.camera) : null));
          costs.push(`${name} still ${into.length - 1}, tick ${ask.frame * PER}${ask.own ? ", the row's own draw" : ""}${ask.out ? ", the fields out" : ""}${ask.px !== undefined ? ", the target read" : ""}: ${seconds(from)} s`);
        }
      }, 240_000);
    }
  };
  night("the snaps", plan, shots, script);
  if (part !== "page") {
    night("no snap", bare, bares, [{ tick: 30, presses: ["shop.buy:camera"] }]);
    night("the fresh page", again, agains, script);
    night("the lamp out", dark, darks, darkScript);
  }
  afterAll(async () => {
    console.log(`TIMES ${tier}, the part "${part}": ${costs.join("; ")}`);
    for (const close of closes) await close();
    shots.length = 0;
    bares.length = 0;
    agains.length = 0;
    darks.length = 0;
  });

  it("not on nothing: every still is of its own tick and size, each snap's frame holds that snap's row and its print's thing, the frame before holds none, the night with no snap holds no print, the lamp is out in the night it was put out in", () => {
    expect([shots.length, bares.length, agains.length, darks.length], "the stills of the four nights").toEqual([plan.length, bare.length, again.length, dark.length]);
    for (const [name, asks, got] of [["the night with the snaps", plan, shots], ["the night with no snap", bare, bares], ["the same night on a fresh page", again, agains], ["the night with the lamp out", dark, darks]] as const) {
      for (const [i, s] of got.entries()) {
        expect([s.frame, s.tick, s.w, s.h], `${name}, still ${i}`).toEqual([asks[i].frame, asks[i].frame * PER, SIZE.width, SIZE.height]);
        expect(s.renders, `${name}, still ${i} drew the scene`).toBeGreaterThan(0);
        expect(s.memory, `${name}, still ${i} reached the renderer`).not.toBeNull();
      }
    }
    expect(at(0).rows, "no row before the first snap").toEqual([]);
    expect(at(0).printThings, "no print in the room before the first snap").toEqual([]);
    for (const s of [at(1), at(2), ...(part === "page" ? [] : [agains[1], darks[0], darks[1]])]) {
      expect(s.rows.map((r) => r.tick), `the first snap's row at its frame (tick ${s.tick})`).toEqual([T0]);
      expect(s.rows[0].developedAt, "D").toBe(T0 + DEVELOP);
      expect(s.printThings.length, "the first print's thing is in the room").toBe(1);
      expect(s.camera, "the camera's thing is in the room").not.toBeNull();
    }
    if (tier === "rough") {
      for (let k = 1; k < SNAPS; k++) {
        const s = snapAt(k);
        expect(s.tick, `the still of snap ${k + 1}'s frame`).toBe(snapTick(k) + 2);
        expect(wholeOf(k).tick, `the still at which snap ${k + 1}'s target is read: the 5th frame from the snap's`).toBe(snapTick(k) + 2 + SPREAD * PER);
        expect(s.rows.at(-1)?.tick, `snap ${k + 1}'s row at its frame`).toBe(snapTick(k));
        expect(s.rows.length, `rows kept after snap ${k + 1}`).toBe(Math.min(k + 1, KEPT));
        expect(s.printThings.length, `prints in the room after snap ${k + 1}`).toBe(Math.min(k + 1, KEPT));
      }
    }
    const late = at(plan.length - 1);
    if (part === "nights") {
      expect(late.tick, "the nights' last still is D + 60 with the fields left out").toBe(T0 + DEVELOP + 60);
    } else if (tier === "rough") {
      expect(late.rows.at(-1)?.tick, "the late snap's row").toBe(LATE_T);
      expect(late.tick, "the late still is after the late print has come up").toBeGreaterThan(late.rows.at(-1)!.developedAt);
    } else {
      expect(late.tick, "film's last still's tick").toBe(FILM_LAST_T);
      expect(late.rows[0]?.tick, "the first snap's row is still kept at film's last still").toBe(T0);
      expect(late.rows.filter((r) => r.tick !== T0 && late.tick > r.developedAt).length, "rows of later snaps that had come up before film's last still first met them").toBeGreaterThan(0);
    }
    for (const [i, s] of bares.entries()) expect([s.rows.length, s.printThings.length], `the night with no snap, still ${i}`).toEqual([0, 0]);
    expect(wholeOf(0).tick, "the still at which the first snap's target is read: the 5th frame from the snap's on the rough tier, the snap's frame on film").toBe(T0 + 2 + SPREAD * PER);
    if (part !== "page") expect([wholeAgain().tick, wholeDark().tick], "the same still on the fresh page and in the night with the lamp out").toEqual([T0 + 2 + SPREAD * PER, T0 + 2 + SPREAD * PER]);
    if (part === "page") {
      expect(at(1).lampOn, "the lamp at the first snap's frame: on in the night with the snaps").toBe(true);
      expect(d60().tick, "the page's one still after the snap's frame is D + 60").toBe(T0 + DEVELOP + 60);
    } else {
      expect([at(1).lampOn, darks[0].lampOn], "the lamp at the first snap's frame: on in the night with the snaps, out in the night it was put out in").toEqual([true, false]);
      for (const j of AFTER_TICKS.keys()) expect(afterOut(j).fieldsOut, `the fields given no layer at tick ${afterOut(j).tick}`).toBeGreaterThan(0);
    }
    console.log(`MEASURED ${tier}: ${shots.length} stills of the night with ${SNAPS + 2} presses of the snap (ticks ${shots.map((s) => s.tick).join(" ")}), the eye's draws of the scene in each ${shots.map((s) => s.renders).join(" ")}; ${bares.length} stills of the night with no snap, ${agains.length} of the fresh page, ${darks.length} of the night with the lamp out; the tool ${shots[1].pictures ? "is on the page" : "is NOT on the page"}`);
  });

  has("whole", "page")("P1: the row's own draw of the snap's frame through its own lens is the print's target, 0 px differing, and is not all one colour (the target read at the frame it is whole: the lead's B5656)", () => {
    const [first, second] = [wholeOf(0), at(2)];
    pictures(first);
    const mine = targetRead(second.own);
    const px = differingBytes(first.target, second.own, 4);
    console.log(`MEASURED ${tier}: the print's target read at tick ${first.tick} against the row's own draw of the snap's frame (${second.ownSaid}): ${px} px of ${mine.px} differ; the row's own draw holds ${mine.colours} colours, mean Lum ${mine.lum.toFixed(2)}`);
    expect(second.own, `the row's own draw: ${second.ownSaid}`).not.toBeNull();
    expect(first.target, "the print's target was read").not.toBeNull();
    expect(mine.px, "the target's px").toBe(PRINT_PICTURE.px * PRINT_PICTURE.px);
    expect(mine.colours, "colours in the row's own draw").toBeGreaterThan(1);
    expect(px, "px differing between the print's target and the row's own draw").toBe(0);
  });

  has("whole", "page")("P15: the snap's own print is not in its picture: the row's own draw of the snap's frame with the table's prints hidden is the row's own draw, 0 px differing", () => {
    const second = at(2);
    const px = differingBytes(second.own, second.ownBare, 4);
    console.log(`MEASURED ${tier}: the row's own draw of the snap's frame (tick ${second.tick}) against the same draw with the table's prints hidden (${second.ownBareHid} shape hidden, ${second.printThings.length} print in the room): ${px} px of ${PRINT_PICTURE.px * PRINT_PICTURE.px} differ`);
    expect(second.own, `the row's own draw: ${second.ownSaid}`).not.toBeNull();
    expect(second.ownBare, "the row's own draw with the table's prints hidden").not.toBeNull();
    expect(px, "px of the print's picture that are the snap's own print").toBe(0);
  });

  has("whole", "page")("P13: the snap's frame drawn twice is the same px, 0 differing: the lens's draw is made at the first and not at the second", () => {
    const [before, first, second] = [at(0), at(1), at(2)];
    const px = differing(first, second);
    console.log(`MEASURED ${tier}: the snap's frame (tick ${first.tick}) drawn twice: ${px} px of ${first.w * first.h} differ`);
    expect(px, "px differing between the two draws of the snap's frame").toBe(0);
    expect(pictures(before).lensDraws, "no lens's draw before the first snap").toBe(0);
    expect(pictures(first).lensDraws, "one lens's draw at the first draw of the snap's frame").toBe(1);
    expect(pictures(second).lensDraws, "no lens's draw at the second draw of the snap's frame").toBe(1);
    // The spread: on the rough tier the print has its picture when its target is whole; the still read is the 5th frame from the snap's.
    const whole = SPREAD === 0 ? second : wholeOf(0);
    expect(pictures(whole).prints.map((p) => p.picture), `the print has its picture (tick ${whole.tick})`).toEqual([true]);
    expect(pictures(whole).lensDraws, `one lens's draw by tick ${whole.tick}`).toBe(1);
  });

  has("whole", "nights")("P6: the print's share is (tick - T) / (D - T) held to 0..1 at every still, and what the field moves in the still does not fall from T + 4 to T + 120 to D and is over nothing at D", () => {
    const moved = [...AFTER_TICKS.keys()].map((j) => apart(after(j), afterOut(j)));
    const shares = [...AFTER_TICKS.keys()].map((j) => pictures(after(j)).prints[0]?.share);
    console.log(`MEASURED ${tier}: at ticks ${AFTER_TICKS.join(" ")} the share ${shares.map((x) => Number(x).toFixed(4)).join(" ")}; the still against the same still with the fields left out, levels summed over px and channels: ${moved.join(" ")}; px differing: ${[...AFTER_TICKS.keys()].map((j) => differing(after(j), afterOut(j))).join(" ")}`);
    for (const [j, t] of AFTER_TICKS.entries()) expect(shares[j], `the share at tick ${t}`).toBeCloseTo(Math.min(1, Math.max(0, (t - T0) / DEVELOP)), 9);
    expect(pictures(at(1)).prints[0]?.share, "the share at the snap's frame").toBeCloseTo(2 / DEVELOP, 9);
    expect(moved[1], "moved at T + 120 against T + 4").toBeGreaterThanOrEqual(moved[0]);
    expect(moved[2], "moved at D against T + 120").toBeGreaterThanOrEqual(moved[1]);
    expect(moved[2], "moved at D").toBeGreaterThan(0);
  });

  has("whole", "page")("P7: the target's px at D + 60 and at the last still are the target's px of the snap's frame, 0 differing", () => {
    pictures(at(1));
    const last = at(plan.length - 1);
    // The spread: "the target's px of the snap's frame" are read at the still its target is whole at (wholeOf).
    const firstWhole = wholeOf(0);
    const then = differingBytes(firstWhole.target, d60().target, 4);
    const from = tier === "rough" ? wholeOf(OLD_KEPT) : at(1);
    const snapped = tier === "rough" ? snapTick(OLD_KEPT) : T0;
    const end = differingBytes(from.target, last.target, 4);
    console.log(`MEASURED ${tier}: the first print's target at tick ${d60().tick} against the one read at tick ${firstWhole.tick}: ${then} px differ; the target of the snap of tick ${snapped} at tick ${last.tick} (${last.tick - snapped - DEVELOP} ticks after its D) against the one read at tick ${from.tick}: ${end} px differ`);
    expect(firstWhole.target, "the first print's target was read at the frame it is whole").not.toBeNull();
    expect(from.target, "the target was read at the frame it is whole").not.toBeNull();
    expect(last.tick - snapped - DEVELOP, "the last still is 600 ticks or more after D").toBeGreaterThanOrEqual(600);
    expect(then, "px differing at D + 60").toBe(0);
    expect(end, "px differing at the last still").toBe(0);
  });

  has("whole", "nights")("P8: from the draw after the snap's frame to D + 60 the drawer makes nothing, and the renderer's textures, geometries and programs rise by no more than in the same frames of a night with no snap", () => {
    const from = at(2);
    const bareFrom = bares[1];
    const told: string[] = [];
    const over: string[] = [];
    for (const j of AFTER_TICKS.keys()) {
      const s = after(j);
      const b = bares[2 + j];
      for (const key of ["textures", "geometries", "programs"] as const) {
        const rose = s.memory![key] - from.memory![key];
        const bareRose = b.memory![key] - bareFrom.memory![key];
        if (rose > bareRose) over.push(`tick ${s.tick}: ${key} rose ${rose} against ${bareRose} with no snap`);
      }
      told.push(`tick ${s.tick}: ${memoryOf(s)} (with no snap: ${memoryOf(b)})`);
    }
    console.log(`MEASURED ${tier}: the renderer's counts after the second draw of the snap's frame: ${memoryOf(from)} (with no snap: ${memoryOf(bareFrom)}); ${told.join("; ")}`);
    expect(over, "the renderer's counts that rose more than in the night with no snap").toEqual([]);
    const made = madeSum(pictures(from));
    for (const j of AFTER_TICKS.keys()) expect(madeSum(pictures(after(j))), `what the print's drawer has made by tick ${after(j).tick}: ${JSON.stringify(pictures(after(j)).made)}`).toBe(made);
  });

  // THE LINE ON TICKS, WORDED ANEW BY THE LEAD'S B5672 (1) (Dec 9, 2026): "the lens's draws begin on each snap's frame,
  // met in time; the parts fall on that frame and on the frames after it within the bar of no more than 5 frames; no
  // draw of the lens falls on any other tick."
  // THE OLD LINE, REPLACED by that word and kept here: "one lens's draw on the snap's frame and none on any other";
  // in the row, "the ticks of the lens's draws: each snap's frame met in time, and no other".
  // `lensTicks` is still the tick each whole draw began on, and `lensDraws` how many began; where the parts fell is
  // counted here from the page (a draw into a target named shop.print.picture.*), not taken from the drawer.
  has("whole", "nights")("P9, P14: the lens's draws begin on each snap's frame, met in time; the parts fall on that frame and on the frames after it within the bar of no more than 5 frames; no draw of the lens falls on any other tick; a snap pressed 90 ticks after one that worked makes no row and no draw; the fields cost no more than 1 draw and 2 triangles a pictured print in a draw of the scene; on the rough tier no other still of the 180 ticks after the snap is over budgets.rough", () => {
    const first = at(1);
    const p = pictures(first);
    const budget = config.budgets.rough;
    const all = pictures(at(plan.length - 1));
    const inTime = tier === "rough" ? Array.from({ length: SNAPS }, (_, k) => snapTick(k) + 2) : [T0 + 2];
    console.log(`MEASURED ${tier}: the snap's frame (tick ${first.tick}): the eye's ${first.renders} draws of the scene ${first.calls} draws and ${first.triangles} triangles; the lens's one draw ${p.lensCost ? `${p.lensCost.calls} draws and ${p.lensCost.triangles} triangles` : "not counted"}; together in the one frame ${p.lensCost ? `${first.calls / first.renders + p.lensCost.calls} draws and ${first.triangles / first.renders + p.lensCost.triangles} triangles` : "not counted"} against budgets.rough ${budget.drawCalls} and ${budget.triangles}; the lens's draws were on ticks ${all.lensTicks.join(" ")}`);
    const told: string[] = [];
    const over: string[] = [];
    const dear: string[] = [];
    const firsts: number[] = [];
    for (const [j, t] of AFTER_TICKS.entries()) {
      const s = after(j);
      const o = afterOut(j);
      const pictured = pictures(s).prints.filter((q) => q.picture).length;
      // The fields' cost (B9650): the still with the fields in again against the one with them out, one layout on both sides.
      const n = afterIn(j);
      const calls = (n.calls - o.calls) / n.renders;
      const triangles = (n.triangles - o.triangles) / n.renders;
      // The first drawing of the tick against the same tick drawn again: what the first drawing alone cost.
      const firstCalls = s.calls / s.renders - n.calls / n.renders;
      const firstTriangles = s.triangles / s.renders - n.triangles / n.renders;
      told.push(`tick ${t}: ${s.calls / s.renders} draws and ${s.triangles / s.renders} triangles a draw of the scene (${s.renders}) at its first drawing, ${firstCalls} draws and ${firstTriangles} triangles more than drawn again, the fields ${calls} and ${triangles} for ${pictured} pictured`);
      if (s.renders !== o.renders || n.renders !== o.renders) dear.push(`tick ${t}: ${s.renders} and ${n.renders} draws of the scene against ${o.renders} with the fields left out`);
      // The first drawing may cost one draw more for each print in the room (a print come to rest, drawn alone once)
      // and no triangle more; a draw past that, or one fewer than drawn again, is a new draw and fails here.
      if (firstCalls < 0 || firstCalls > s.printThings.length || firstTriangles !== 0) dear.push(`tick ${t}: the first drawing cost ${firstCalls} draws and ${firstTriangles} triangles more than the same tick drawn again, with ${s.printThings.length} print in the room`);
      firsts.push(firstCalls);
      if (calls > pictured || triangles > 2 * pictured) dear.push(`tick ${t}: the fields cost ${calls} draws and ${triangles} triangles for ${pictured} pictured`);
      if (tier === "rough" && t - T0 <= RECHARGE && (s.calls / s.renders > budget.drawCalls || s.triangles / s.renders > budget.triangles)) over.push(`tick ${t}: ${s.calls / s.renders} draws and ${s.triangles / s.renders} triangles`);
      // The spread: a part of the lens's draw that falls on this still is of its frame's count too.
      if (tier === "rough" && t - T0 <= RECHARGE && s.lens.renders > 0 && (s.calls / s.renders + s.lens.calls > budget.drawCalls || s.triangles / s.renders + s.lens.triangles > budget.triangles)) over.push(`tick ${t} with the lens's part: ${s.calls / s.renders + s.lens.calls} draws and ${s.triangles / s.renders + s.lens.triangles} triangles`);
    }
    // Where the lens's draws fell, by the page's own count: on each snap's frame, on the 4 frames after it, and on no other still.
    const fell = shots.filter((s) => s.lens.renders > 0).map((s) => s.tick);
    const stray = fell.filter((tick) => !inTime.some((from) => tick >= from && tick <= from + SPREAD * PER));
    const begun = inTime.filter((from) => shots.some((s) => s.tick === from && s.lens.renders > 0));
    const most = Math.max(0, ...inTime.map((from) => new Set(fell.filter((tick) => tick >= from && tick <= from + SPREAD * PER)).size));
    console.log(`MEASURED ${tier}: the page counted a lens's draw at the stills of ticks ${fell.join(" ")}; the most frames one snap's parts fell on: ${most}`);
    expect(stray, "stills with a lens's draw that are not a snap's frame or one of the 4 frames after it").toEqual([]);
    expect(begun, "the snaps met in time whose lens's draw began on the snap's frame").toEqual(inTime);
    expect(most, "the most frames one snap's parts fell on").toBeLessThanOrEqual(1 + SPREAD_FRAMES);
    console.log(`MEASURED ${tier}: ${told.join("; ")}`);
    expect(p.lensCost, "the lens's draw was counted").not.toBeNull();
    expect(p.lensCost!.calls, "the lens's draws").toBeGreaterThan(0);
    expect(all.lensTicks, "the ticks the lens's draws began on: each snap's frame met in time, and no other").toEqual(inTime);
    for (let i = 1; i < all.lensTicks.length; i++) expect(all.lensTicks[i] - all.lensTicks[i - 1], `ticks between lens's draws ${i} and ${i + 1}`).toBeGreaterThanOrEqual(RECHARGE);
    expect(after(1).tick, "the still after the early press").toBeGreaterThan(EARLY_T);
    expect(after(1).rows.map((r) => r.tick), "the rows after a snap pressed 90 ticks after the first").toEqual([T0]);
    expect(pictures(after(1)).lensDraws, "the lens's draws after a snap pressed 90 ticks after the first").toBe(1);
    expect(pictures(after(3)).lensDraws, "the lens's draws by D + 60").toBe(1);
    expect(dear, "stills where the fields cost more than 1 draw and 2 triangles a pictured print").toEqual([]);
    // The first drawings' own cost, pinned as measured (B9650, Dec 16, 2026): on the rough tier the print has come
    // to rest by T + 120 and is drawn alone at that tick's first drawing, 1 draw; film has no still shape, 0.
    console.log(`MEASURED ${tier}: draws the first drawing of ticks ${AFTER_TICKS.join(" ")} cost more than the same tick drawn again: ${firsts.join(" ")}`);
    expect(firsts, `draws the first drawing of ticks ${AFTER_TICKS.join(" ")} cost more than the same tick drawn again`).toEqual(tier === "rough" ? [0, 1, 0, 0] : [0, 0, 0, 0]);
    expect(over, `rough stills in the ${RECHARGE} ticks after the snap over budgets.rough (${budget.drawCalls} draws, ${budget.triangles} triangles)`).toEqual([]);
  });

  has("whole")(`P10: 8 snaps in one night: the targets alive after each are 1, 2, 3, 4, 5, ${KEPT}, ${KEPT}, ${KEPT}, and no target is made from the 7th snap on`, () => {
    // The spread: each snap is read at the still its target is whole at (the 5th frame from the snap's).
    const each = [wholeOf(0), ...Array.from({ length: SNAPS - 1 }, (_, k) => wholeOf(k + 1))];
    const p = each.map(pictures);
    console.log(`MEASURED ${tier}: targets alive after each of ${SNAPS} snaps: ${p.map((x) => x.targets).join(" ")}; targets made: ${p.map((x) => x.made.targets).join(" ")}; textures made: ${p.map((x) => x.made.textures).join(" ")}; the lens's draws: ${p.map((x) => x.lensDraws).join(" ")}`);
    expect(p.map((x) => x.targets), "targets alive after each snap").toEqual(Array.from({ length: SNAPS }, (_, k) => Math.min(k + 1, KEPT)));
    expect(p.map((x) => x.lensDraws), "one lens's draw a snap").toEqual(Array.from({ length: SNAPS }, (_, k) => k + 1));
    expect(p.slice(KEPT - 1).map((x) => x.made.targets), `targets made by the ${KEPT}th snap and after`).toEqual(Array.from({ length: SNAPS - KEPT + 1 }, () => KEPT));
    expect(p.map((x) => x.late), "no row met late").toEqual(Array.from({ length: SNAPS }, () => []));
    for (const [k, x] of p.entries()) expect(x.prints.every((q) => q.picture && q.thing !== null), `every kept print has its picture and its thing after snap ${k + 1}`).toBe(true);
  });

  has("whole", "page")("P2: a print first met after it has come up keeps the plain face: it is named late, no lens's draw is made for it, and no print met in time is named", () => {
    const s = at(plan.length - 1);
    const drawnInTime = new Set(tier === "rough" ? Array.from({ length: SNAPS }, (_, k) => snapTick(k)) : [T0]);
    const lateRows = s.rows.filter((r) => !drawnInTime.has(r.tick)).map((r) => r.id);
    const p = pictures(s);
    console.log(`MEASURED ${tier}: at tick ${s.tick} the kept rows ${s.rows.map((r) => `${r.id}@${r.tick}`).join(" ")}; named late ${p.late.join(" ") || "none"}; the lens's draws ${p.lensDraws}`);
    expect(lateRows.length, "the rows this night met late").toBeGreaterThan(0);
    expect([...p.late].sort(), "the rows named late").toEqual([...lateRows].sort());
    expect(p.lensDraws, "the lens's draws: one for each snap met in time, none for a late one").toBe(drawnInTime.size);
    for (const q of p.prints) expect(q.picture, `the row ${q.row} has its picture only if it was met in time`).toBe(!lateRows.includes(q.row));
  });

  has("whole", "nights")("P11: a fresh page, the same seed and take, the same frames in the same order: the target's px are the first page's, 0 differing", () => {
    pictures(at(1));
    // The spread: both pages' targets are read at the still the target is whole at.
    const px = differingBytes(wholeOf(0).target, wholeAgain()?.target ?? null, 4);
    console.log(`MEASURED ${tier}: the first print's target on a fresh page against the first page's (both read at tick ${wholeOf(0).tick}): ${px} px of ${PRINT_PICTURE.px * PRINT_PICTURE.px} differ; the two stills of the snap's frame: ${agains[1] ? differing(at(1), agains[1]) : -1} px differ`);
    expect(wholeOf(0).target, "the first page's target was read").not.toBeNull();
    expect(wholeAgain()?.target ?? null, "the fresh page's target was read").not.toBeNull();
    expect(px, "px differing between the two pages' targets").toBe(0);
  });

  has("whole", "nights")("P12: the same snap with the lamp put out on tick 300: the row's own draw is the print's target, 0 px differing, and its mean Lum is under that of the snap with the lamp on", () => {
    // The spread: both targets are read at the still the target is whole at; the row's own draw is of the snap's frame.
    const [first, second] = [wholeDark(), darks[1]];
    expect(first, "the night with the lamp out was drawn").toBeDefined();
    pictures(first);
    const out = targetRead(first.target);
    const on = targetRead(wholeOf(0).target);
    const px = differingBytes(first.target, second.own, 4);
    console.log(`MEASURED ${tier}: the lamp out: the print's target against the row's own draw (${second.ownSaid}): ${px} px differ; ${out.colours} colours; mean Lum ${out.lum.toFixed(2)} against ${on.lum.toFixed(2)} with the lamp on`);
    expect(first.target, "the print's target with the lamp out was read").not.toBeNull();
    expect(second.own, `the row's own draw: ${second.ownSaid}`).not.toBeNull();
    expect(px, "px differing between the print's target and the row's own draw, the lamp out").toBe(0);
    expect(out.colours, "colours in the target with the lamp out").toBeGreaterThan(1);
    expect(out.lum, "mean Lum with the lamp out against the lamp on").toBeLessThan(on.lum);
  });
});
