import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide } from "../../src/core/world";
import { sub, toRoom } from "../../src/hands/math";
import { HAND } from "../../src/hands/skeleton";
import { makeThing } from "../../src/scenes/table/things";
import { BOOM_KEYS, keyUnder, type BoomKey } from "../../src/shop/boomkeys";
import { shopSystem } from "../../src/shop/system";
import { indexTipOf } from "../../src/shop/touch";

// Drive the shop through the wrists, not through useItem. Two distinct tip
// centres fit on the same 40 mm key. Use real receipts even for the spare.
function room() {
  const w = emptyWorld(config, 1987, "live", "night.later");
  const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
  const sys = shopSystem({ config });
  sys.init(w, ctx);
  const shop = sys.engine();
  for (let i = 0; i < 2; i++) {
    shop.buyDirect("boombox");
    shop.advanceTicks(config.clock.tickHz * 10);
  }
  shop.syncWorld(w);
  w.tick = shop.tick;
  const [a, b] = w.shop.bought.map(({ uid }, i) =>
    makeThing(w.things, "boombox", [i ? .4 : -.4, .149, .8], { id: uid, data: { bought: uid } }));
  shop.readWorld(w);
  const point = (side: HandSide, key: BoomKey | null, box = a) => {
    const h = w.hands[side], q = h.wrist.q;
    const at = toRoom(box, [BOOM_KEYS.x[key ?? "stop"] + (side === "left" ? -.011 : .011),
      BOOM_KEYS.topY + BOOM_KEYS.upM + HAND.tipRadius + (key ? 0 : .08), BOOM_KEYS.z]);
    h.wrist.p = sub(at, indexTipOf(side, { p: [0, 0, 0], q }, h.pinch, h.curl));
    expect(keyUnder(w, side)).toEqual(key && h.holds !== box.id ? { thing: box.id, key } : null);
  };
  const tick = (left: BoomKey | null, right: BoomKey | null, rightDeck = a) => {
    point("left", left);
    point("right", right, rightDeck);
    const heard = sys.heardByHands().length, sounds = shop.sounds.length;
    const t = ++w.tick;
    sys.step(w, stillInputs(t, config), t, ctx);
    const uses = sys.heardByHands().slice(heard).map(x => x.what);
    const rows = shop.sounds.slice(sounds).filter(s => s.id.startsWith("tape.") || s.id === config.music.tape.id);
    const clicks = rows.filter(s => s.id === "tape.buttons").map(s => s.source);
    expect(clicks).toHaveLength(uses.length);
    return { uses, clicks, rows: rows.map(s => [s.id, s.action ?? "play"]) };
  };
  return { w, a, b, tick };
}

it("one click per key, one load on reseating, one start and stop with both tips down", () => {
  const { tick, a } = room();
  const trace = (["eject", "play", "stop", "play", "eject"] as const).map(k => tick(k, k));
  console.log("two tips, one deck", JSON.stringify(trace));
  const click = ["tape.buttons", "play"], load = ["tape.load", "play"];
  const start = [["tape.hiss", "play"], [config.music.tape.id, "play"]];
  const stop = [[config.music.tape.id, "stop"], ["tape.hiss", "stop"]];
  const one = (key: BoomKey, rows: string[][]) => ({ uses: ["boombox." + key], clicks: ["thing:" + a.id], rows });
  expect(trace).toEqual([
    one("eject", [click]), one("play", [click, load, ...start]), one("stop", [click, ...stop]),
    one("play", [click, ...start]), one("eject", [click, ...stop]),
  ]);
});

it.each(["left", "right"] as const)("the %s fingertip arrives first; one tick of overlap keeps the key down", first => {
  const { tick } = room();
  const down = (x: boolean, y: boolean) => tick((first === "left" ? x : y) ? "stop" : null,
    (first === "left" ? y : x) ? "stop" : null).clicks.length;
  const trace = [down(true, false), down(true, true), down(false, true), down(true, true),
    down(true, false), down(false, false), down(false, true)];
  console.log(first, "first; clicks by tick", trace.join(","));
  expect(trace).toEqual([1, 0, 0, 0, 0, 0, 1]);
});

it("permits adjacent slides and keeps identical keys on separate decks independent", () => {
  const { tick, a, b } = room();
  expect(tick("stop", "eject").uses).toEqual(["boombox.stop", "boombox.eject"]);
  expect(tick("stop", "stop").uses).toEqual([]);
  expect(tick("play", "stop").uses).toEqual(["boombox.play"]);
  expect(tick(null, null).uses).toEqual([]);
  expect(tick("play", null).uses).toEqual([]); // already playing
  expect(tick("eject", "eject", b).clicks).toEqual(["thing:" + a.id, "thing:" + b.id]);
});

it.each(["lost", "recoveryStep", "awaitingOpen", "release"] as const)(
  "a %s contact neither presses nor blocks the opposite tip", gate => {
    const { tick, w, a } = room();
    const h = w.hands.left, m = w.hands.more.left;
    if (gate === "release") {
      h.holds = a.id;
      expect(tick("stop", null).uses).toEqual([]);
      h.holds = null;
    } else if (gate === "lost") h.tracked = false;
    else m[gate] = true;
    expect(tick("stop", null).uses).toEqual([]);
    h.tracked = true;
    delete m.recoveryStep;
    delete m.awaitingOpen;
    expect(tick("stop", "stop").uses).toEqual(["boombox.stop"]);
    expect(tick("eject", null).uses).toEqual([]);
    expect(tick("eject", "eject").uses).toEqual(["boombox.eject"]);
    for (let i = 0; i < 15; i++) expect(tick(null, null).uses).toEqual([]);
    expect(tick("play", null).uses).toEqual(["boombox.play"]);
  });
