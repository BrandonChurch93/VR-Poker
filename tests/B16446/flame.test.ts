// Real shop purchase, sound trigger, loader retry, page callbacks and player.
// Hand poses, ignition flags, device, file data and clocks are fixtures.
import { afterEach, expect, it, vi } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { resetPackCaches } from "../../src/core/packs";
import { createRandom } from "../../src/core/random";
import { emptyWorld } from "../../src/core/world";
import { setTable } from "../../src/scenes/table/setup";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";
import { createSound, useBook } from "../../src/sound";
import { LOAD_ASKS } from "../../src/sound/loader";
import { stepLighter } from "../../src/sound/things";
import { FakeAudio, FakePanner, settle } from "../../src/sound/testing/fake-audio";
import { madeUpSite } from "../../src/sound/testing/night";

const id = "lighter.flame", strike = "lighter.strike", card = "cards.deal";
const clock = clockNumbers(config), hz = clock.tickHz;
afterEach(() => { useBook(null); resetPackCaches(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

async function setup(paid: boolean, hidden = false, seeWaiting = false) {
  const world = emptyWorld(config, 16446, "live"), ctx = { config, clock, random: createRandom(world.seed) };
  const shop = shopSystem({ config });
  shop.init(world, ctx);
  const engine = shop.engine();
  engine.buyDirect("lighter");
  engine.advanceTicks(10 * hz);
  world.tick = engine.tick;
  engine.syncWorld(world);
  const receipt = world.shop.bought.find(b => b.item === "lighter")!;
  expect(receipt.uid).toBe("bought.1");
  setTable(world.things);
  const stock = world.things.list.find(t => t.id === "lighter")!;
  const spare = makeThing(world.things, "lighter", [.32,.96,.3], { id: receipt.uid, owner: "You", data: { bought: receipt.uid, item: receipt.item } });
  stock.p = [-.32,.96,.3];
  for (const t of [stock, spare]) {
    t.where = "hand";
    t.heldBy = t === stock ? "left" : "right";
    Object.assign(world.hands[t.heldBy], { holds: t.id, tracked: true, gripBlend: 1 });
  }
  const held = paid ? spare : stock, other = paid ? stock : spare;
  expect(held.owner).toBe("You");
  const events = new EventTarget();
  vi.stubGlobal("addEventListener", events.addEventListener.bind(events));
  const fire = (type: string) => events.dispatchEvent(Object.assign(new Event(type), { persisted: true }));
  const site = madeUpSite({ sounds: [id, strike, "lighter.close", card], lines: [], music: [] });
  const url = (s: string) => "audio/opus/" + site.manifest.items[s].pieces[0].file + ".ogg";
  const target = url(id), release = site.hold(url(card));
  const audio = new FakeAudio();
  let now = 0, requests = 0;
  const sound = createSound({ makeAudio: () => audio, now: () => now, log: () => {},
    async fetchBytes(path) {
      if (path === target && ++requests <= LOAD_ASKS) throw Error("interrupted");
      return site.fetchBytes(path);
    } });
  expect((await sound.prepare()).state).toBe("ready");
  await settle();
  expect(sound.sitDown()).toBe(true);
  await settle();
  const player = sound.parts().player!, loader = sound.parts().loader!;
  const draw = async () => {
    sound.system.draw?.(world, { tick: world.tick, frame: -1, seed: world.seed, shutter: 0, next: null,
      tier: "rough", diagnostic: "none", captions: true });
    await settle();
  };
  const step = () => { stepLighter(world, ctx); world.tick++; now += 1/hz; if (audio.state === "running") audio.advance(1/hz); };
  for (let i = 1; i < LOAD_ASKS; i++) { now = 5 * i; loader.want([id]); await settle(); }
  expect([requests, loader.fileState(id)]).toEqual([LOAD_ASKS, "failed"]);
  world.shop.lighterLit = true;
  world.shop.lighterThing = held.id;
  step();
  const row = world.sound.events.find(e => e.id === id)!;
  expect(row).toMatchObject({ action: "play", key: id, loop: true, source: "thing:" + held.id, at: held.p });
  await draw();
  expect(player.stats().skipped.some(s => s.id === id && s.file === "failed")).toBe(true);
  expect(world.sound.events.filter(r => r.id === strike)).toHaveLength(1);
  const sources = () => audio.starts.filter(s => s.buffer === loader.buffer(id));
  const strikes = () => audio.starts.filter(s => loader.pieces(strike).some((_, i) => s.buffer === loader.buffer(strike, i)));
  expect(strikes()).toHaveLength(1);
  for (let i = 0; i < 793; ++i) step();
  held.p = [.11, .94, .33];
  await draw();
  if (hidden) await sound.visibility(true);
  fire("pagehide");
  fire("pageshow");
  fire("pageshow");
  await settle();
  expect([requests, loader.fileState(id)]).toEqual([LOAD_ASKS, "waiting"]);
  if (seeWaiting) await draw();
  release();
  await loader.idle();
  await settle();
  expect([requests, loader.fileState(id)]).toEqual([LOAD_ASKS + 1, "loaded"]);
  expect(sources()).toHaveLength(0);
  const want = vi.spyOn(loader,"want"), demand = vi.spyOn(loader,"demand"), decoded = audio.decoded;
  const check = () => {
    expect(requests).toBe(LOAD_ASKS + 1);
    expect(audio.decoded).toBe(decoded);
    expect(want.mock.calls.filter(([ids]) => ids.includes(id))).toHaveLength(0);
    expect(demand.mock.calls.filter(([name]) => name === id)).toHaveLength(0);
    expect(strikes()).toHaveLength(1);
    expect(world.sound.events.filter(r => r.id === strike)).toHaveLength(1);
    expect(world.sound.events.filter(r => r.id === id && r.action === "play")).toHaveLength(1);
    expect(player.sounding()).not.toContain("bed.radio_static");
    expect(player.sounding()).not.toContain("tape.hiss");
  };
  return { world, held, other, row, draw, step, player, sound, audio, sources, check };
}

for (const paid of [false,true]) for (const path of ["between", "hidden", "waiting"]) {
  it((paid ? "spare" : "stock") + " · " + path + " · phase, moving source, one strike and stop", async () => {
    const h = await setup(paid, path === "hidden", path === "waiting");
    if (path === "hidden") {
      await h.draw();
      expect(h.sources()).toHaveLength(0);
      await h.sound.visibility(false);
    }
    h.step();
    await h.draw();
    const tick = h.world.tick;
    const src = h.sources()[0];
    const pan = h.audio.made.find(n => n instanceof FakePanner && src?.reaches(n)) as FakePanner | undefined;
    const expected = 1 + ((tick - h.row.tick - 1 + h.row.offsetTicks) / hz * h.row.rate) % 6;
    console.log(JSON.stringify({ path, source: h.row.source, tick, expected, offset: src?.started?.offset, at: pan?.at, starts: h.sources().length }));
    h.check();
    expect(h.sources()).toHaveLength(1);
    expect(src.started!.offset).toBeCloseTo(expected, 9);
    expect(pan!.at).toEqual(h.held.p);
    h.held.p = [-.19, .92, .4];
    h.step();
    await h.draw();
    expect(pan!.at).toEqual(h.held.p);
    h.world.shop.lighterLit = false;
    h.step();
    await h.draw();
    expect(src.stopped).not.toBeNull();
    expect(h.player.sounding()).not.toContain(id);
    expect(h.sources()).toHaveLength(1);
    h.check();
  });
}

it.each(["out","stop","changed hand","swapped back","other flame","unnamed","wrong owner","stale grip","not in hand","nonfinite","missing receipt","wrong source","wrong key","night over"])("no stale restart · %s", async why => {
  const h = await setup(true);
  const { world: w, held, other } = h;
  const swap = () => {
    [held.heldBy, other.heldBy] = [other.heldBy, held.heldBy];
    [w.hands.left.holds, w.hands.right.holds] = [w.hands.right.holds, w.hands.left.holds];
  };
  switch (why) {
    case "out": w.shop.lighterLit = false; break;
    case "stop": held.heldBy = null; w.hands.right.holds = null; h.step(); expect(w.sound.events.at(-1)?.action).toBe("stop"); break;
    case "changed hand": swap(); break;
    case "swapped back": swap(); h.step(); swap(); h.step(); break;
    case "other flame": w.shop.lighterThing = other.id; break;
    case "unnamed": w.shop.lighterThing = undefined; break;
    case "wrong owner": held.owner = "Sal"; break;
    case "stale grip": w.hands.right.holds = null; break;
    case "not in hand": held.where = "table"; break;
    case "nonfinite": held.p = [NaN, .9, .4]; break;
    case "missing receipt": w.shop.bought = []; break;
    case "wrong source": h.row.source = "thing:" + other.id; break;
    case "wrong key": h.row.key = "not flame"; break;
    case "night over": w.game.over = true; break;
  }
  await h.draw();
  await h.draw();
  h.check();
  expect(h.sources()).toHaveLength(0);
});
