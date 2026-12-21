// B15658: live stage, no picture. Controlled settled grip samples ONLY on
// entry to worksHeard. Not a test of reaching a head, pixels or browser UI.
import { isDeepStrictEqual } from "node:util";
import { afterEach, expect, it, vi } from "vitest";
import { createStage, defaultGamePreset, modeNames, stubModeNames, tierNames } from "../../src/capture/api";
import * as take from "../../src/capture/worldtake";
import { readAddress } from "../../src/core/address";
import type { ShopHair, Vec3, World } from "../../src/core/world";
import type { GameEvent } from "../../src/game/events";
import { add, rot } from "../../src/hands/math";
import * as hearing from "../../src/shop/hears";
import { readTheList } from "../../src/sound/testing/listread";

// Presentation only, as in capture.review-memory. No scene build or frame.
vi.mock("three", async original => ({
  ...await original<typeof import("three")>(),
  WebGLRenderer: class {
    debug = {}; shadowMap = {}; info = {};
    setSize() {} setPixelRatio() {} setOpaqueSort() {}
  },
}));
vi.mock("../../src/core/sampler", () => ({ Sampler: class {} }));
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

type Grip = { uid: string; pinch: number; at?: "mullet" | "grey" | "tonic" };
const rest: ShopHair = {
  salBald: true, salSidesCut: false, salNewHairCut: false,
  donnieMulletCut: false, donnieMustacheWhole: true, vinceHairCut: false,
};
const donnie = { ...rest, donnieMulletCut: true, donnieMulletMask: 2 };
const both = { ...donnie, salSidesCut: true, salSidesMask: 4 };
const recovered = { ...donnie, salBald: false };

it("keeps two located cuts across a hand, repairs only Sal, then sits for a new night", async () => {
  console.log((await readTheList()).said);
  vi.stubGlobal("window", new EventTarget());
  // No stored history: the ordinary page-only keeper carries the completed night.
  vi.stubGlobal("localStorage", null);
  const starts = vi.spyOn(take, "startNight"); // observe calls and identities, no replacement
  let grip: Grip | undefined;
  let samples = 0;
  const real = hearing.worksHeard;
  vi.spyOn(hearing, "worksHeard").mockImplementation((w, input, ...args) => {
    if (!grip) return real(w, input, ...args);
    const { uid, pinch, at } = grip;
    const tool = w.things.list.find(t => t.id === uid);
    if (!input || !tool || tool.where === "away" || tool.heldBy || w.hands.left.holds)
      throw Error("unavailable grip at " + w.tick);
    const head = w.men[at === "mullet" ? "Donnie" : "Sal"].headDrawn!;
    // B15613 / B15641 coordinates in this tick's actual drawn head frame.
    const own: Vec3 = at === "mullet" ? [-.08,-.08,-.115] :
      at === "grey" ? [.7 * head.halfM[0], .08, -.7 * head.halfM[2]] : [0,.28,0];
    const p: Vec3 = at ? add(head.p, rot(head.q, own)) : [-.2,.91,.43];
    const pose = { p, q: [0,0,0,1] as [number,number,number,number] };
    const list = w.things.list.map(t => t !== tool ? t :
      { ...t, ...pose, where: "hand" as const, heldBy: "left" as const, asleep: false });
    const more = w.hands.more;
    const hands = { ...w.hands,
      left: { ...w.hands.left, holds: uid, tracked: true, gripBlend: 1, wrist: pose },
      more: { ...more, left: { ...more.left, thing: pose, real: pose } },
    };
    samples++;
    if (at) console.log("contact", w.tick, uid, at, own);
    // Keep original reader, memory, order map, streams, inventory and return value.
    return real({ ...w, things: { ...w.things, list }, hands },
      { ...input, hands: { ...input.hands, left: { ...input.hands.left, tracked: true, pinch, wrist: pose } } }, ...args);
  });
  const address = readAddress("", {
    modes: modeNames, stubModes: stubModeNames, tiers: tierNames,
    presets: [defaultGamePreset], views: ["none"], cameras: ["eyes"], lines: [], gags: [],
    defaults: { mode: "live", tier: "rough", preset: defaultGamePreset, seed: 1987,
      width: 640, height: 360, view: "none", camera: "eyes", captions: true },
  });
  const api = createStage({
    ...address, seed: 1987, diagnostic: "none", beforeBuild: () => new Promise(() => {}),
    canvas: Object.assign(new EventTarget(), { getContext: () => ({}) }) as unknown as HTMLCanvasElement,
  });
  expect(api.sit()).toBe(0);
  const first = starts.mock.results[0].value as take.StartedNight;
  const shop = first.set.shop;
  const w = api.state() as World;
  const seen: GameEvent[] = [];
  const uses = () => shop.dispatchedEvents().filter(e => e.event.startsWith("use.")).map(e => e.event);
  let expected: ShopHair = rest;
  function step() {
    const tick = w.tick;
    api.step();
    if (api.state() !== w || w.tick !== tick + 1) throw Error("night interrupted at " + tick);
    for (const e of w.game.happenings) {
      seen.push(e);
      if (["night_started","money_spent","hand_started","shuffle_started","hand_ended","player_left","night_ended"].includes(e.kind))
        console.log("game", JSON.stringify(e));
    }
    if (!isDeepStrictEqual(w.shop.hair, expected)) {
      console.log("hair mismatch", tick, w.shop.hair, uses());
      expect(w.shop.hair).toStrictEqual(expected);
    }
  }
  function until(name: string, done: () => boolean, cap: number) {
    const end = w.tick + cap;
    while (!done() && w.tick < end && !w.game.over) step();
    console.log(name, w.tick, w.game.pending, w.shop.bought, w.shop.hair, uses());
    expect(done(), name).toBe(true);
  }
  const ante = (hand: number) => w.game.view?.handNumber === hand &&
    w.game.pending?.what === "ante" && w.game.pending.actor === "You";
  until("first ante", () => ante(1), 15000);
  expect(w.game.view!.nightNumber).toBe(1);
  expect(w.game.view!.seats.You.dollars).toBe(200);
  for (const item of ["clippers","tonic"]) {
    api.press("shop.buy:" + item);
    until("delivered " + item, () => w.shop.bought.some(b => b.item === item &&
      w.things.list.some(t => t.id === b.uid && t.kind === item && t.asleep && t.where === "table")), 10000);
  }
  expect(seen.flatMap(e => e.kind === "money_spent" ? [e.dollars] : [])).toEqual([30,30]);
  expect(w.game.view!.seats.You.dollars).toBe(140);
  const [clip, tonic] = w.shop.bought.map(b => b.uid);
  expect(clip).not.toBe(tonic);
  function held(uid: string, pinch = 0, at?: Grip["at"]) {
    const before = samples;
    grip = { uid, pinch, at };
    step();
    grip = undefined;
    if (samples !== before + 1) throw Error("missing grip sample");
  }
  held(clip); held(clip, 1); held(clip);
  expected = donnie;
  held(clip, 0, "mullet");
  for (let i = 0; i < 96; i++) held(clip);
  expected = both;
  held(clip, 0, "grey");
  held(clip); step();
  const cuts = ["use.clippers.mullet.donnie","use.clippers.sides.sal"];
  expect(uses()).toEqual(cuts);
  expect(ante(1)).toBe(true);
  expect(api.again()).toBe(false);
  api.setAutoplay(true);
  until("both through next ante", () => ante(2), 35000);
  api.setAutoplay(false);
  expect(seen.filter(e => e.kind === "hand_ended").map(e => e.hand)).toEqual([1]);
  expect(seen.filter(e => e.kind === "shuffle_started").map(e => e.hand)).toEqual([1]);
  held(tonic); held(tonic, 1); held(tonic);
  expected = recovered;
  held(tonic, 0, "tonic");
  held(tonic); step();
  expect(uses()).toEqual([...cuts, "use.tonic.grow.sal"]);
  expect(ante(2)).toBe(true);
  api.setAutoplay(true);
  until("second shuffle", () => w.game.happenings.some(e => e.kind === "shuffle_started" && e.hand === 2), 10000);
  api.setAutoplay(false);
  expect(w.shop.salHairTossAt).toBe(w.tick - 1);
  expect(uses()).toEqual([...cuts, "use.tonic.grow.sal", "use.tonic.shuffle"]);
  api.press("watch.leave");
  until("farewell", () => w.game.over, 12000);
  expect(seen.filter(e => e.kind === "player_left")).toHaveLength(1);
  expect(seen.flatMap(e => e.kind === "night_ended" ? [e.reason] : [])).toEqual(["left"]);
  expect(api.readyForLobby()).toBe(true);
  api.stand();
  expect(api.seated()).toBe(false);
  expect(api.again(1987)).toBe(true);
  expect(api.sit()).toBe(0);
  expect(starts).toHaveBeenCalledTimes(2);
  const second = starts.mock.results[1].value as take.StartedNight;
  const fresh = api.state() as World;
  expect(fresh !== w && second.set.shop !== shop && second.set.shop.engine() !== shop.engine()).toBe(true);
  expect(fresh.talk.memory.nightsPlayed).toBe(1);
  expect(fresh.shop.hair).toStrictEqual(rest);
  api.step(60);
  expect(fresh.tick).toBe(60);
  expect(fresh.game.view!.nightNumber).toBe(2);
  expect(fresh.game.view!.seats.You.dollars).toBe(200);
  expect(fresh.shop.hair).toStrictEqual(rest);
  expect(fresh.shop).toMatchObject({ bought: [], held: [], orders: [], serve: null });
  expect(fresh.shop.salHairTossAt).toBeUndefined();
  expect(fresh.things.list.some(t => t.id === clip || t.id === tonic)).toBe(false);
  console.log("new night", fresh.tick, fresh.talk.memory.nightsPlayed, fresh.game.view!.seats.You.dollars,
    fresh.shop.hair, "samples", samples);
}, 295000);
