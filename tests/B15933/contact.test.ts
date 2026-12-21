// Controlled hand solver output; real contact reader, shop, Game, queue, gesture and gaze target.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3, type World } from "../../src/core/world";
import { Game } from "../../src/game/game";
import type { ThingDone } from "../../src/game/events";
import { stepGesture } from "../../src/scenes/men/gesture";
import { linePointOf } from "../../src/scenes/men/lineacts";
import { notePhysical } from "../../src/scenes/men/physicals";
import { frameOf } from "../../src/scenes/sal/puppet/pose";
import { createShopEngine } from "../../src/shop/engine";
import { RETURNS, returnAt } from "../../src/shop/returns";
import { shopSystem } from "../../src/shop/system";
import { shopPlayback } from "../../src/sound/shop";

const name = "hands.pat.vince";
const head: Vec3 = [-.72, 1.3, .12], near: Vec3 = [-.68, 1.28, .18];
const far: Vec3 = [.31, 1, .55];
const point = (w: World) => linePointOf("your-hand", "Vince", w, head, frameOf("Vince", config));
const save = (w: World): World => JSON.parse(JSON.stringify(w));
const context = () => ({ config, clock: clockNumbers(), random: createRandom(1987) });
function room() {
  const w = emptyWorld(config, 1987), ctx = context(), shop = shopSystem({ config });
  const told: ThingDone[] = [];
  const game = new Game({ seed: w.seed, nightNumber: 2, lastNightBust: true, onEvent(e) {
    w.game.happenings.push(e);
    if (e.kind === "thing_done" && e.name === name) {
      told.push(e);
      notePhysical(w.men.Vince, "Vince", e, e.tick, 4);
    }
  } });
  game.startNight();
  w.game.started = true;
  w.game.view = game.view();
  shop.init(w, ctx);
  w.hands.left.tracked = w.hands.right.tracked = true;
  function step(t: number) {
    w.tick = game.tick = t;
    const input = stillInputs(t, config);
    w.hands.moves.length = 0;
    if (t) w.game.happenings = [];
    shop.gives.step(w, input, t, ctx);
    for (const m of w.hands.moves) expect(game.player(m)).toBe(true);
    w.game.view = game.view();
    shop.step(w, input, t, ctx);
  }
  step(0);
  function land(side: HandSide, at: Vec3, speed = .5) {
    const m = w.hands.more[side];
    m.real.p = [...at];
    m.v = [speed, 0, 0];
    m.blockedBy = { man: "Vince", part: "shoulder", hand: "open", speed };
  }
  function leave(side: HandSide) {
    const m = w.hands.more[side];
    m.blockedBy = null;
    m.real.p.splice(0, 3, ...far); // mutate the actual input array before sound flush
    w.hands[side].wrist.p = [...far];
  }
  return { w, shop, step, land, leave, told, hits: () => w.sound.events.filter(e => e.id === "hit.pat") };
}

for (const side of ["left", "right"] as const) {
  const other = side === "left" ? "right" : "left";
  const at: Vec3 = [side === "left" ? -.67 : -.53, 1.05, .2];
  it(side + ": last contact survives exit, deferred queue, save and nearer opposite wrist", () => {
    const { w, step, land, leave, told, hits, shop } = room();
    land(side, [-.6, 1.12, .25]); step(1);
    land(side, at); step(2);
    expect(hits()).toHaveLength(0);
    leave(side); step(3);
    expect(told).toHaveLength(0);
    const hooks = shop.engine().sounds.filter(s => s.id === "hit.pat");
    expect(hooks).toHaveLength(1);
    expect(Object.keys(hooks[0]!).sort()).toEqual(["id", "source", "tick"]);
    const nominal = shopPlayback(context())(emptyWorld(config, 1987), hooks[0]!);
    expect(hits()).toMatchObject([{ tick: 3, source: "Vince", at, action: "play", kind: "sound",
      take: nominal?.take ?? 0, gain: nominal?.gain ?? 1 }]);
    step(4);
    expect(told).toMatchObject([{ name, happenedTick: 3, tick: 4, hand: w.game.view!.handNumber }]);
    expect(told[0]).not.toHaveProperty("pat");
    const queued = save(w);
    expect(queued.men.Vince.replies?.waiting).toMatchObject([{ id: "H1.08", cue: 3, pat: { side, at } }]);
    queued.men.Vince.busyUntil = 16;
    stepGesture(queued, "Vince", 8, 4);
    expect(queued.men.Vince.gesture?.since).toBeUndefined();
    queued.hands[other].wrist.p = [...near];
    stepGesture(queued, "Vince", 16, 4);
    const active = save(queued);
    expect(active.men.Vince.gesture).toMatchObject({ id: "H1.08", since: 16, pat: { side, at } });
    expect(point(active)).toEqual(far);
    active.hands[side].wrist.p = [.22, 1.1, .42];
    expect(point(active)).toEqual([.22, 1.1, .42]);
    active.hands[side].tracked = false;
    expect(point(active)).toEqual(at);
    active.hands[side].tracked = true;
    delete active.men.Vince.gesture!.pat;
    expect(point(active)).toEqual(near);
    expect(hits()[0]!.at).toEqual(at);
    console.log(side, "contact and replay", hits()[0]!.at, hits()[0]!.take, hits()[0]!.gain, queued.men.Vince.gesture);
  });
  for (const why of ["lost", "dodge"]) it(side + ": " + why + " leaves no pat or stale side", () => {
    const { w, step, shop, land, leave, told, hits } = room();
    land(side, at); step(1);
    if (why === "lost") w.hands[side].tracked = false;
    else shop.engine().temper.vinceDodgingThisHand = true;
    leave(side); step(2); step(3);
    expect(hits()).toEqual([]);
    expect(told).toEqual([]);
    expect(w.men.Vince.replies?.waiting ?? []).toEqual([]);
    shop.engine().temper.vinceDodgingThisHand = false;
    shop.engine().handOnMan({ kind: "pat", man: "Vince" });
    step(4); step(5);
    expect(hits()).toHaveLength(1);
    expect(hits()[0]!.at).not.toEqual(at);
    expect(w.men.Vince.replies?.waiting.some(r => r.pat) ?? false).toBe(false);
  });
}

it("two same-tick landings: two distinct physical sounds, one accepted reaction", () => {
  const { w, step, land, hits, told } = room();
  const a: Vec3 = [-.72, 1.09, .18], b: Vec3 = [-.56, 1.13, .23];
  land("left", a, 0); land("right", b, 0);
  step(1); step(2);
  expect(hits().map(s => s.at)).toEqual([a, b]);
  expect(told).toHaveLength(1);
  expect(w.men.Vince.replies?.waiting).toMatchObject([{ pat: { side: "left", at: a } }]);
  const s = emptyWorld(config, 1987).men.Vince;
  notePhysical(s, "Vince", { ...told[0]! }, 2, 4);
  notePhysical(s, "Vince", told[0]!, 2, 4);
  expect(s.replies?.waiting).toMatchObject([{ pat: { side: "left", at: a } }]);
  notePhysical(s, "Vince", { ...told[0]!, happenedTick: 7 }, 8, 4);
  expect(s.replies?.waiting[0]).not.toHaveProperty("pat");
});

it("Donnie third: only the impact tick adds the original player shoulder sound", () => {
  const w = emptyWorld(config, 1987), engine = createShopEngine();
  w.hands.head.p = [.14, 1.43, .54];
  for (let n = 0; n < 3; ++n) {
    engine.advanceTicks(300);
    engine.handOnMan({ kind: "pat", man: "Donnie" });
  }
  engine.advanceTicks(RETURNS.impactTicks - 1);
  const cursor = engine.syncWorld(w);
  const hits = () => w.sound.events.filter(s => s.id === "hit.pat");
  expect(hits().map(s => s.source)).toEqual(["Donnie", "Donnie", "Donnie"]);
  const r = w.shop.returns![0]!;
  expect(r.at).toEqual(returnAt(w, "pat", config));
  engine.advanceTicks(1);
  engine.syncWorld(w, cursor);
  expect(hits()).toHaveLength(4);
  expect(hits()[3]).toMatchObject({ source: "head", at: r.at });
  expect(engine.sounds.filter(s => s.source === "player.shoulder")).toEqual([
    { id: "hit.pat", source: "player.shoulder", tick: r.impactTick },
  ]);
});
