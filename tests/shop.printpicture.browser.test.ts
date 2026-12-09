// THE PRINT'S PICTURE IN THE PAGE, BOTH TIERS (the lead's B5253 (4), B5269 (5), B5282, B5305 (3), B5338 (b), Dec 9, 2026).
//
// "Flash, a print slides out and comes up over a few seconds into what the camera saw. ... At most
// `shop.printsKept` prints are kept" (kit/13-SHOP.md line 68). The bars are kit/notes/shop/PRINT-PICTURE-BARS.md on
// the shop's notes branch, P1 to P14. P14 IS RULED (B5338 (b)): FORM A, "one whole lens draw on the snap's frame
// and at most one snap's draw in 180 ticks. It stands over the rough budget on that one frame ...; a row holds
// that no second frame in the 180 ticks goes over." P9 as the shop offered it: after the snap's frame no lens's
// draw, and no more than 1 draw and 2 triangles a pictured print over the same frame with the fields left out.
//
//   P1.  WHAT THE PICTURE IS. The row makes its own draw of the snap's frame through a lens it works out for
//        itself from the camera's thing in the world (45 degrees, square, near 0.05 m, the thing's +z from the
//        front of its glass), into a target of its own, with the frame's own shadows; the print's target is the
//        same px, 0 differing. The target is 512 by 512 (P3).
//   P2.  NEVER A PICTURE OF ANOTHER TICK. A print whose row is first met by a drawn frame more than 2 ticks after
//        its snap keeps the plain face, and the drawer names it where a row can read it. No lens's draw is made
//        for it.
//   P6.  COMING UP, BY TICKS. The print's share is (tick - T) / (D - T) held to 0..1 at every still; what the
//        field moves in the still (against the same frame with the fields left out) does not fall from T + 4 to
//        T + 120 to D, and is over nothing at D.
//   P7.  THE PICTURE DOES NOT CHANGE AFTER THE SNAP. The target's px at D + 60 and at D + 600 or later are the
//        target's px of the snap's frame, 0 differing.
//   P8.  NO ALLOCATION AFTER THE SNAP'S FRAME. From the draw after the snap's frame to D + 60 the drawer makes no
//        target, texture, material or shape, and the renderer's own counts of textures, geometries and programs
//        rise by no more than they rise in the same frames of a night with no snap in it (drawn on a second
//        page of the same tier, so that what the room itself makes in those frames is not laid on the print).
//   P9, P14. THE SNAP'S FRAME AND THE FRAMES AFTER. One lens's draw on the snap's frame, its draws and triangles
//        printed beside the frame's own (rough: against config budgets.rough, over which that one frame stands by
//        the lead's ruling); no lens's draw on any other frame; a snap pressed 90 ticks after one that worked
//        makes no row and no draw, and no two lens's draws are nearer than the camera's recharge; on every other
//        still the fields cost no more than 1 draw and 2 triangles a pictured print, and on the rough tier every
//        other still is within budgets.rough.
//   P10. THE CAP. 8 snaps in one night: the targets alive after each are 1, 2, 3, 4, 5, 6, 6, 6, and no target is
//        made from the 7th snap on (config shop.printsKept; no new number). Rough alone in the page: the count is
//        the drawer's own and the same code on both tiers; a film still draws the scene 16 times.
//   P11. ONE SEED, THE SAME PX. A fresh page, the same seed and take, the same frames in the same order: the
//        target's px are the first page's, 0 differing.
//   P12. THE LAMP OUT. The same snap in a night whose lamp was put out by its chain on tick 300: P1 holds of it,
//        and its target's mean Lum is under that of the snap with the lamp on.
//   P13. THE LENS'S DRAW LEAVES THE EYE'S DRAW OF ITS FRAME AS IT WAS. The snap's frame drawn twice: the first
//        draw has the lens's draw in it, the second has not (the print has its picture by then); the two stills
//        are the same px, 0 differing.
//
// HOW IT READS. The shop's tool on the page, `window.vrPokerShop.printPictures()` (src/shop/draw3d.ts), gives for
// the frame last drawn: `targets`, the targets alive; `lensDraws`, the lens's draws made since the drawer was put
// up, `lensTicks`, the world's tick of each, and `lensCost`, the renderer's own count of the last; `made`, the
// targets, textures, materials and shapes the print's drawer has made since then; `late`, the ids of the kept
// rows left plain because they were met late; `prints`, each kept row with its thing's id, whether it has its
// picture, and its share of coming up. `window.vrPokerShop.printPicture(row)` gives the px of a kept row's target.
// The fields are the shapes named `shop.print.field.N`; a still "with the fields left out" gives them no layer
// for that still. The renderer's counts are `renderer.info`, reached through the scene's own onBeforeRender. Each
// still is the view "eyes" at 320 by 180: these rows read counts, shares and whether px are the same, and no px
// is asked to be any colour.
//
// NOT ON NOTHING: every still is of the tick asked for; the world of each snap's frame holds that snap's row and
// its print's thing; the second page's night holds no print at all; the row's own lens's draw is not all one
// colour.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
// @ts-expect-error plain JavaScript helpers shared with the tools
import { openPage } from "../tools/lib/page.mjs";
import { config } from "../src/core/config";
import { PRINT_PICTURE } from "../src/shop/printpicture";

const PRESET = "night.later";
const SIZE = { width: 320, height: 180 } as const;
const HZ = config.clock.tickHz;
const PER = HZ / config.clock.captureFps;
const DEVELOP = Math.round(config.shop.printDevelopSeconds * HZ);
const RECHARGE = Math.round(config.shop.cameraRechargeSeconds * HZ);
const KEPT = config.shop.printsKept;
const SNAP = `shop.use:${JSON.stringify({ item: "camera", kind: "snap", centerMan: null })}`;
/** The first snap, alone until it has come up and 60 ticks more; then 7 more, each a recharge and 20 ticks after the last; then one that is met late. */
const T0 = 600;
const SNAPS = 8;
const snapTick = (k: number): number => (k === 0 ? T0 : T0 + DEVELOP + 160 + (k - 1) * (RECHARGE + 20));
/** A snap pressed inside the first one's recharge: it is to make no row and no lens's draw. */
const EARLY_T = T0 + 90;
const LATE_T = snapTick(SNAPS - 1) + RECHARGE + 20;
const TICKS = LATE_T + DEVELOP + 120;
const LAMP_OUT_T = 300;
const frameOf = (tick: number): number => tick / PER;
/** A still of the frame that first holds the snap's row and its print's thing: 2 ticks after the snap. */
const snapFrame = (k: number): number => frameOf(snapTick(k) + 2);
const BEFORE = frameOf(T0 - 200);
/** The frames after the snap's frame: T + 4, T + 120, D and D + 60. */
const AFTER_TICKS = [T0 + 4, T0 + 120, T0 + DEVELOP, T0 + DEVELOP + 60] as const;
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

type Tier = "rough" | "film";
interface Pictures {
  targets: number;
  lensDraws: number;
  lensTicks: number[];
  lensCost: { calls: number; triangles: number } | null;
  made: { targets: number; textures: number; materials: number; shapes: number };
  late: string[];
  prints: { row: string; thing: string | null; picture: boolean; share: number }[];
}
interface Ask {
  frame: number;
  /** The fields given no layer for this still. */
  out?: boolean;
  /** The row's own draw through its own lens, after the eye's first draw of this still. */
  own?: boolean;
  /** The target's px of the row whose snap's tick this is. */
  px?: number;
}
interface Shot {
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
}
type Page = { evaluate: <A, R>(fn: (a: A) => Promise<R>, a: A) => Promise<R> };
type Script = { tick: number; presses: string[] }[];

const load = async (page: Page, script: Script): Promise<void> => {
  await page.evaluate(
    async ({ preset, seed, script, ticks }: { preset: string; seed: number; script: Script; ticks: number }) => {
      /* eslint-disable @typescript-eslint/no-explicit-any */
      const v = (window as any).vrPoker;
      const made = await v.makeTake({ preset, seed, script, ticks });
      await v.loadTake(made.text);
      /* eslint-enable @typescript-eslint/no-explicit-any */
    },
    { preset: PRESET, seed: config.seed, script, ticks: TICKS },
  );
};

/** The row's own lens, worked out here from the camera's thing: the thing's turn of the glass's middle, and half a turn about the thing's upright. */
const lensFrom = (camera: { p: number[]; q: number[] }): { p: number[]; q: number[] } => {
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

const shot = async (page: Page, ask: Ask, lens: { p: number[]; q: number[] } | null): Promise<Shot> =>
  page.evaluate(
    async ({ ask, lens, deg, near, side }: { ask: Ask; lens: { p: number[]; q: number[] } | null; deg: number; near: number; side: number }) => {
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
      let ownSaid = ask.own ? "the row's own draw was not reached" : "not asked";
      const wasBefore = scene.onBeforeRender;
      const wasAfter = scene.onAfterRender;
      scene.onBeforeRender = function (this: unknown, ...a: any[]) {
        depth++;
        if (depth === 1) {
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
          wasAfter.apply(this, a);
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
          try {
            // The snap's own field is left out, as it is from the print's own lens's draw; at the first snap no other field is in the room.
            for (const f of fields) f.visible = false;
            r.xr.enabled = false;
            r.shadowMap.autoUpdate = false;
            r.setRenderTarget(target);
            r.clear();
            r.render(a[1], cam);
            const px = new Uint8Array(side * side * 4);
            r.readRenderTargetPixels(target, 0, 0, side, side, px);
            own = b64(px);
            ownSaid = `drawn after the eye's draw ${renders} of this still`;
          } finally {
            for (const [i, f] of fields.entries()) f.visible = shown[i];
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
      return { frame: ask.frame, tick: Number(world?.tick), w: c.width, h: c.height, b64: b64(rgb), renders, calls, triangles, memory, pictures: tool, rows, printThings, camera, lampOn: lamp ? Boolean(lamp.on) : null, fieldsOut: ask.out ? fields.length : 0, target, own, ownSaid };
      /* eslint-enable @typescript-eslint/no-explicit-any */
    },
    { ask, lens, deg: PRINT_PICTURE.lensDegrees, near: PRINT_PICTURE.nearM, side: PRINT_PICTURE.px },
  );

/** How many px differ between two runs of bytes, `step` bytes a px. */
const differingBytes = (a: string | null, b: string | null, step: number): number => {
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
const differing = (a: Shot, b: Shot): number => differingBytes(a.b64, b.b64, 3);
/** The sum over px and channels of how far two stills are apart, in levels. */
const apart = (a: Shot, b: Shot): number => {
  const x = Buffer.from(a.b64, "base64");
  const y = Buffer.from(b.b64, "base64");
  let n = 0;
  for (let i = 0; i < Math.min(x.length, y.length); i++) n += Math.abs(x[i] - y[i]);
  return n;
};
/** A target's mean Lum (Rec. 709 on the bytes) and how many colours it holds. */
const targetRead = (t: string | null): { lum: number; colours: number; px: number } => {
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
const memoryOf = (s: Shot): string => (s.memory ? `textures ${s.memory.textures}, geometries ${s.memory.geometries}, programs ${s.memory.programs}` : "no renderer reached");

describe.each<Tier>(["rough", "film"])("the print's picture in the page, %s tier (B5253 (4), B5338 (b): P1, P2, P6 to P14)", (tier) => {
  const script: Script = [{ tick: 30, presses: ["shop.buy:camera"] }];
  for (let k = 0; k < SNAPS; k++) script.push({ tick: snapTick(k), presses: [SNAP] });
  script.push({ tick: EARLY_T, presses: [SNAP] });
  script.push({ tick: LATE_T, presses: [SNAP] });
  script.sort((a, b) => a.tick - b.tick);
  /** The stills of the night with the snaps, in the order they are drawn; film draws the first snap alone and one still at its D + 660. */
  const plan: Ask[] = [{ frame: BEFORE }, { frame: snapFrame(0), px: T0 }, { frame: snapFrame(0), own: true }];
  for (const t of AFTER_TICKS) plan.push({ frame: frameOf(t), px: t === T0 + DEVELOP + 60 ? T0 : undefined }, { frame: frameOf(t), out: true });
  const AFTER_AT = 3;
  const SNAPS_AT = AFTER_AT + AFTER_TICKS.length * 2;
  if (tier === "rough") for (let k = 1; k < SNAPS; k++) plan.push({ frame: snapFrame(k), px: k === OLD_KEPT ? snapTick(k) : undefined });
  plan.push(tier === "rough" ? { frame: LATE, px: snapTick(OLD_KEPT) } : { frame: FILM_LAST, px: T0 });
  /** The same frames of P8 in a night with the camera bought and no snap. */
  const bare: Ask[] = [{ frame: snapFrame(0) }, { frame: snapFrame(0) }, ...AFTER_TICKS.map((t) => ({ frame: frameOf(t) }))];
  /** P11: a fresh page, the same take, the same first two frames. */
  const again: Ask[] = [{ frame: BEFORE }, { frame: snapFrame(0), px: T0 }];
  /** P12: the first snap alone in a night whose lamp was put out on tick 300. */
  const dark: Ask[] = [{ frame: snapFrame(0), px: T0 }, { frame: snapFrame(0), own: true }];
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
  const after = (j: number): Shot => at(AFTER_AT + j * 2);
  const afterOut = (j: number): Shot => at(AFTER_AT + j * 2 + 1);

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
  night("no snap", bare, bares, [{ tick: 30, presses: ["shop.buy:camera"] }]);
  night("the fresh page", again, agains, script);
  night("the lamp out", dark, darks, darkScript);
  afterAll(async () => {
    console.log(`TIMES ${tier}: ${costs.join("; ")}`);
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
    for (const s of [at(1), at(2), agains[1], darks[0], darks[1]]) {
      expect(s.rows.map((r) => r.tick), `the first snap's row at its frame (tick ${s.tick})`).toEqual([T0]);
      expect(s.rows[0].developedAt, "D").toBe(T0 + DEVELOP);
      expect(s.printThings.length, "the first print's thing is in the room").toBe(1);
      expect(s.camera, "the camera's thing is in the room").not.toBeNull();
    }
    if (tier === "rough") {
      for (let k = 1; k < SNAPS; k++) {
        const s = at(SNAPS_AT + k - 1);
        expect(s.rows.at(-1)?.tick, `snap ${k + 1}'s row at its frame`).toBe(snapTick(k));
        expect(s.rows.length, `rows kept after snap ${k + 1}`).toBe(Math.min(k + 1, KEPT));
        expect(s.printThings.length, `prints in the room after snap ${k + 1}`).toBe(Math.min(k + 1, KEPT));
      }
    }
    const late = at(plan.length - 1);
    if (tier === "rough") {
      expect(late.rows.at(-1)?.tick, "the late snap's row").toBe(LATE_T);
      expect(late.tick, "the late still is after the late print has come up").toBeGreaterThan(late.rows.at(-1)!.developedAt);
    } else {
      expect(late.tick, "film's last still's tick").toBe(FILM_LAST_T);
      expect(late.rows[0]?.tick, "the first snap's row is still kept at film's last still").toBe(T0);
      expect(late.rows.filter((r) => r.tick !== T0 && late.tick > r.developedAt).length, "rows of later snaps that had come up before film's last still first met them").toBeGreaterThan(0);
    }
    for (const [i, s] of bares.entries()) expect([s.rows.length, s.printThings.length], `the night with no snap, still ${i}`).toEqual([0, 0]);
    expect([at(1).lampOn, darks[0].lampOn], "the lamp at the first snap's frame: on in the night with the snaps, out in the night it was put out in").toEqual([true, false]);
    for (const j of AFTER_TICKS.keys()) expect(afterOut(j).fieldsOut, `the fields given no layer at tick ${afterOut(j).tick}`).toBeGreaterThan(0);
    console.log(`MEASURED ${tier}: ${shots.length} stills of the night with ${SNAPS + 2} presses of the snap (ticks ${shots.map((s) => s.tick).join(" ")}), the eye's draws of the scene in each ${shots.map((s) => s.renders).join(" ")}; ${bares.length} stills of the night with no snap, ${agains.length} of the fresh page, ${darks.length} of the night with the lamp out; the tool ${shots[1].pictures ? "is on the page" : "is NOT on the page"}`);
  });

  it("P1: the row's own draw of the snap's frame through its own lens is the print's target, 0 px differing, and is not all one colour", () => {
    const [first, second] = [at(1), at(2)];
    pictures(first);
    const mine = targetRead(second.own);
    const px = differingBytes(first.target, second.own, 4);
    console.log(`MEASURED ${tier}: the print's target after the snap's frame (tick ${first.tick}) against the row's own draw (${second.ownSaid}): ${px} px of ${mine.px} differ; the row's own draw holds ${mine.colours} colours, mean Lum ${mine.lum.toFixed(2)}`);
    expect(second.own, `the row's own draw: ${second.ownSaid}`).not.toBeNull();
    expect(first.target, "the print's target was read").not.toBeNull();
    expect(mine.px, "the target's px").toBe(PRINT_PICTURE.px * PRINT_PICTURE.px);
    expect(mine.colours, "colours in the row's own draw").toBeGreaterThan(1);
    expect(px, "px differing between the print's target and the row's own draw").toBe(0);
  });

  it("P13: the snap's frame drawn twice is the same px, 0 differing: the lens's draw is made at the first and not at the second", () => {
    const [before, first, second] = [at(0), at(1), at(2)];
    const px = differing(first, second);
    console.log(`MEASURED ${tier}: the snap's frame (tick ${first.tick}) drawn twice: ${px} px of ${first.w * first.h} differ`);
    expect(px, "px differing between the two draws of the snap's frame").toBe(0);
    expect(pictures(before).lensDraws, "no lens's draw before the first snap").toBe(0);
    expect(pictures(first).lensDraws, "one lens's draw at the first draw of the snap's frame").toBe(1);
    expect(pictures(second).lensDraws, "no lens's draw at the second draw of the snap's frame").toBe(1);
    expect(pictures(second).prints.map((p) => p.picture), "the print has its picture").toEqual([true]);
  });

  it("P6: the print's share is (tick - T) / (D - T) held to 0..1 at every still, and what the field moves in the still does not fall from T + 4 to T + 120 to D and is over nothing at D", () => {
    const moved = [...AFTER_TICKS.keys()].map((j) => apart(after(j), afterOut(j)));
    const shares = [...AFTER_TICKS.keys()].map((j) => pictures(after(j)).prints[0]?.share);
    console.log(`MEASURED ${tier}: at ticks ${AFTER_TICKS.join(" ")} the share ${shares.map((x) => Number(x).toFixed(4)).join(" ")}; the still against the same still with the fields left out, levels summed over px and channels: ${moved.join(" ")}; px differing: ${[...AFTER_TICKS.keys()].map((j) => differing(after(j), afterOut(j))).join(" ")}`);
    for (const [j, t] of AFTER_TICKS.entries()) expect(shares[j], `the share at tick ${t}`).toBeCloseTo(Math.min(1, Math.max(0, (t - T0) / DEVELOP)), 9);
    expect(pictures(at(1)).prints[0]?.share, "the share at the snap's frame").toBeCloseTo(2 / DEVELOP, 9);
    expect(moved[1], "moved at T + 120 against T + 4").toBeGreaterThanOrEqual(moved[0]);
    expect(moved[2], "moved at D against T + 120").toBeGreaterThanOrEqual(moved[1]);
    expect(moved[2], "moved at D").toBeGreaterThan(0);
  });

  it("P7: the target's px at D + 60 and at the last still are the target's px of the snap's frame, 0 differing", () => {
    pictures(at(1));
    const last = at(plan.length - 1);
    const then = differingBytes(at(1).target, after(3).target, 4);
    const from = tier === "rough" ? at(SNAPS_AT + OLD_KEPT - 1) : at(1);
    const end = differingBytes(from.target, last.target, 4);
    console.log(`MEASURED ${tier}: the first print's target at tick ${after(3).tick} against the snap's frame: ${then} px differ; the target of the snap of tick ${from.tick - 2} at tick ${last.tick} (${last.tick - (from.tick - 2) - DEVELOP} ticks after its D) against its snap's frame: ${end} px differ`);
    expect(at(1).target, "the first print's target at the snap's frame was read").not.toBeNull();
    expect(from.target, "the target at its snap's frame was read").not.toBeNull();
    expect(last.tick - (from.tick - 2) - DEVELOP, "the last still is 600 ticks or more after D").toBeGreaterThanOrEqual(600);
    expect(then, "px differing at D + 60").toBe(0);
    expect(end, "px differing at the last still").toBe(0);
  });

  it("P8: from the draw after the snap's frame to D + 60 the drawer makes nothing, and the renderer's textures, geometries and programs rise by no more than in the same frames of a night with no snap", () => {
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

  it("P9, P14: one lens's draw on the snap's frame and none on any other; a snap pressed 90 ticks after one that worked makes no row and no draw; the fields cost no more than 1 draw and 2 triangles a pictured print in a draw of the scene; on the rough tier no other still of the 180 ticks after the snap is over budgets.rough", () => {
    const first = at(1);
    const p = pictures(first);
    const budget = config.budgets.rough;
    const all = pictures(at(plan.length - 1));
    const inTime = tier === "rough" ? Array.from({ length: SNAPS }, (_, k) => snapTick(k) + 2) : [T0 + 2];
    console.log(`MEASURED ${tier}: the snap's frame (tick ${first.tick}): the eye's ${first.renders} draws of the scene ${first.calls} draws and ${first.triangles} triangles; the lens's one draw ${p.lensCost ? `${p.lensCost.calls} draws and ${p.lensCost.triangles} triangles` : "not counted"}; together in the one frame ${p.lensCost ? `${first.calls / first.renders + p.lensCost.calls} draws and ${first.triangles / first.renders + p.lensCost.triangles} triangles` : "not counted"} against budgets.rough ${budget.drawCalls} and ${budget.triangles}; the lens's draws were on ticks ${all.lensTicks.join(" ")}`);
    const told: string[] = [];
    const over: string[] = [];
    const dear: string[] = [];
    for (const [j, t] of AFTER_TICKS.entries()) {
      const s = after(j);
      const o = afterOut(j);
      const pictured = pictures(s).prints.filter((q) => q.picture).length;
      const calls = (s.calls - o.calls) / s.renders;
      const triangles = (s.triangles - o.triangles) / s.renders;
      told.push(`tick ${t}: ${s.calls / s.renders} draws and ${s.triangles / s.renders} triangles a draw of the scene (${s.renders}), the fields ${calls} and ${triangles} for ${pictured} pictured`);
      if (s.renders !== o.renders) dear.push(`tick ${t}: ${s.renders} draws of the scene against ${o.renders} with the fields left out`);
      if (calls > pictured || triangles > 2 * pictured) dear.push(`tick ${t}: the fields cost ${calls} draws and ${triangles} triangles for ${pictured} pictured`);
      if (tier === "rough" && t - T0 <= RECHARGE && (s.calls / s.renders > budget.drawCalls || s.triangles / s.renders > budget.triangles)) over.push(`tick ${t}: ${s.calls / s.renders} draws and ${s.triangles / s.renders} triangles`);
    }
    console.log(`MEASURED ${tier}: ${told.join("; ")}`);
    expect(p.lensCost, "the lens's draw was counted").not.toBeNull();
    expect(p.lensCost!.calls, "the lens's draws").toBeGreaterThan(0);
    expect(all.lensTicks, "the ticks of the lens's draws: each snap's frame met in time, and no other").toEqual(inTime);
    for (let i = 1; i < all.lensTicks.length; i++) expect(all.lensTicks[i] - all.lensTicks[i - 1], `ticks between lens's draws ${i} and ${i + 1}`).toBeGreaterThanOrEqual(RECHARGE);
    expect(after(1).tick, "the still after the early press").toBeGreaterThan(EARLY_T);
    expect(after(1).rows.map((r) => r.tick), "the rows after a snap pressed 90 ticks after the first").toEqual([T0]);
    expect(pictures(after(1)).lensDraws, "the lens's draws after a snap pressed 90 ticks after the first").toBe(1);
    expect(pictures(after(3)).lensDraws, "the lens's draws by D + 60").toBe(1);
    expect(dear, "stills where the fields cost more than 1 draw and 2 triangles a pictured print").toEqual([]);
    expect(over, `rough stills in the ${RECHARGE} ticks after the snap over budgets.rough (${budget.drawCalls} draws, ${budget.triangles} triangles)`).toEqual([]);
  });

  it.runIf(tier === "rough")(`P10: 8 snaps in one night: the targets alive after each are 1, 2, 3, 4, 5, ${KEPT}, ${KEPT}, ${KEPT}, and no target is made from the 7th snap on`, () => {
    const each = [at(2), ...Array.from({ length: SNAPS - 1 }, (_, k) => at(SNAPS_AT + k))];
    const p = each.map(pictures);
    console.log(`MEASURED ${tier}: targets alive after each of ${SNAPS} snaps: ${p.map((x) => x.targets).join(" ")}; targets made: ${p.map((x) => x.made.targets).join(" ")}; textures made: ${p.map((x) => x.made.textures).join(" ")}; the lens's draws: ${p.map((x) => x.lensDraws).join(" ")}`);
    expect(p.map((x) => x.targets), "targets alive after each snap").toEqual(Array.from({ length: SNAPS }, (_, k) => Math.min(k + 1, KEPT)));
    expect(p.map((x) => x.lensDraws), "one lens's draw a snap").toEqual(Array.from({ length: SNAPS }, (_, k) => k + 1));
    expect(p.slice(KEPT - 1).map((x) => x.made.targets), `targets made by the ${KEPT}th snap and after`).toEqual(Array.from({ length: SNAPS - KEPT + 1 }, () => KEPT));
    expect(p.map((x) => x.late), "no row met late").toEqual(Array.from({ length: SNAPS }, () => []));
    for (const [k, x] of p.entries()) expect(x.prints.every((q) => q.picture && q.thing !== null), `every kept print has its picture and its thing after snap ${k + 1}`).toBe(true);
  });

  it("P2: a print first met after it has come up keeps the plain face: it is named late, no lens's draw is made for it, and no print met in time is named", () => {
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

  it("P11: a fresh page, the same seed and take, the same frames in the same order: the target's px are the first page's, 0 differing", () => {
    pictures(at(1));
    const px = differingBytes(at(1).target, agains[1]?.target ?? null, 4);
    console.log(`MEASURED ${tier}: the first print's target on a fresh page against the first page's: ${px} px of ${PRINT_PICTURE.px * PRINT_PICTURE.px} differ; the two stills of the snap's frame: ${agains[1] ? differing(at(1), agains[1]) : -1} px differ`);
    expect(at(1).target, "the first page's target was read").not.toBeNull();
    expect(agains[1]?.target ?? null, "the fresh page's target was read").not.toBeNull();
    expect(px, "px differing between the two pages' targets").toBe(0);
  });

  it("P12: the same snap with the lamp put out on tick 300: the row's own draw is the print's target, 0 px differing, and its mean Lum is under that of the snap with the lamp on", () => {
    const [first, second] = [darks[0], darks[1]];
    expect(first, "the night with the lamp out was drawn").toBeDefined();
    pictures(first);
    const out = targetRead(first.target);
    const on = targetRead(at(1).target);
    const px = differingBytes(first.target, second.own, 4);
    console.log(`MEASURED ${tier}: the lamp out: the print's target against the row's own draw (${second.ownSaid}): ${px} px differ; ${out.colours} colours; mean Lum ${out.lum.toFixed(2)} against ${on.lum.toFixed(2)} with the lamp on`);
    expect(first.target, "the print's target with the lamp out was read").not.toBeNull();
    expect(second.own, `the row's own draw: ${second.ownSaid}`).not.toBeNull();
    expect(px, "px differing between the print's target and the row's own draw, the lamp out").toBe(0);
    expect(out.colours, "colours in the target with the lamp out").toBeGreaterThan(1);
    expect(out.lum, "mean Lum with the lamp out against the lamp on").toBeLessThan(on.lum);
  });
});
