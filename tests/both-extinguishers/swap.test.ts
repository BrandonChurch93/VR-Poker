// kit/13 §5. Like shop-use-owner/physical.test.ts, the served grips are
// fixtures. After setup only the two index inputs change, never shop state.
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type HandSide, type Vec3 } from "../../src/core/world";
import { makeThing } from "../../src/scenes/table/things";
import { secondsToTicks } from "../../src/shop/catalog";
import { BLAST_CLOUD_CLEAR_SECONDS } from "../../src/shop/flare";
import { nozzleOf } from "../../src/shop/stream";
import { shopSystem } from "../../src/shop/system";
import { usePieces } from "../../src/shop/uses";

const clear = secondsToTicks(BLAST_CLOUD_CLEAR_SECONDS, config);
const thaw = secondsToTicks(config.shop.frostThawSeconds, config);

for (const first of ["left", "right"] as const) {
  const second = first === "left" ? "right" : "left";
  it(`${first} to ${second}: same-tick switch of primed horns, one keyed loop, final stop and thaw`, () => {
    const w = emptyWorld(config, 1987, "live", "night.later");
    const ctx = { config, clock: clockNumbers(config), random: createRandom(w.seed) };
    const sys = shopSystem({ config });
    sys.init(w, ctx);
    const engine = sys.engine();
    for (let n = 0; n < 2; n++) {
      engine.buyDirect("extinguisher");
      engine.advanceTicks(10 * config.clock.tickHz);
    }
    w.tick = engine.tick;
    engine.syncWorld(w);
    expect(w.shop.bought).toHaveLength(2);
    function grip(side: HandSide, order: number) {
      const id = w.shop.bought[order].uid;
      const t = makeThing(w.things, "extinguisher", [side === "left" ? -.27 : .27, .98, .24],
        { id, owner: "You", where: "hand", data: { bought: id, item: "extinguisher" } });
      t.heldBy = side;
      Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
      w.hands.more[side].thing = { p: t.p, q: t.q };
      const { from, along } = nozzleOf(t)!;
      const target = makeThing(w.things, "die", from.map((v, i) => v + .2 * along[i]) as Vec3,
        { id: "target." + side, where: "air", owner: "You" });
      return { side, id, from, target: target.id };
    }
    const horns = { left: grip("left", 0), right: grip("right", 1) };
    const a = horns[first], b = horns[second];
    const cues = () => w.sound.events.filter(s => ["ext.start", "ext.blast", "ext.end"].includes(s.id));
    const mark = (id: string) => w.shop.propFrost?.find(m => m.id === id)?.until;
    function pieces() {
      const puffs: Vec3[] = [];
      const state = usePieces(w, w.tick, (name, x, y, z) => {
        if (name.startsWith("shop.extinguisher.blast.")) puffs.push([x, y, z]);
      });
      return { live: state.blast, cloud: state.cloud, puffs };
    }
    let cursor = 0, playing = false;
    function step(pressed: HandSide | "both" | null, active: HandSide | null) {
      const input = stillInputs(w.tick, config);
      for (const side of ["left", "right"] as const)
        input.hands[side].pinch = Number(pressed === "both" || pressed === side);
      sys.step(w, input, w.tick, ctx);
      w.tick++;
      for (; cursor < w.sound.events.length; cursor++) {
        const s = w.sound.events[cursor];
        if (s.id !== "ext.blast") continue;
        expect(s.key).toBe("ext.blast");
        expect(s.action).toBe(playing ? "stop" : "play");
        if (!playing) expect(s.loop).toBe(true);
        else expect(s.fadeTicks).toBeGreaterThan(0);
        playing = !playing;
      }
      const ids = (w.shop.blastSources ?? []).filter(s => s.until === null).map(s => s.thing);
      if (playing !== !!active || engine.extinguisherBlasting !== playing ||
          (w.shop.blast?.until === null) !== playing || ids.length !== Number(playing) ||
          (active && (ids[0] !== horns[active].id || w.hands[active].holds !== ids[0])))
        throw Error(`tick ${w.tick}: ${active} expected, loop=${playing}, sources=${ids}`);
    }
    step(null, null);
    step("both", null);
    step(null, null);
    expect(w.sound.events.filter(s => s.id === "ext.pin")).toHaveLength(2);
    expect(cues()).toEqual([]);
    const start = w.tick;
    step(first, first);
    expect(pieces().puffs).toEqual([a.from]);
    expect(mark(a.target)).toBe(w.tick + thaw);
    expect(mark(b.target)).toBeUndefined();
    for (let i = 0; i < 9; i++) step(first, first);
    const swap = w.tick;
    step(second, second);
    expect(w.shop.blastSources).toEqual([
      { thing: a.id, since: start + 1, until: swap + 1 },
      { thing: b.id, since: swap + 1, until: null },
    ]);
    expect(pieces().puffs).toContainEqual(b.from);
    expect(mark(a.target)).toBe(swap + thaw);
    expect(mark(b.target)).toBe(swap + 1 + thaw);
    for (let i = 0; i < clear; i++) step(second, second);
    expect(w.shop.blastSources).toEqual([{ thing: b.id, since: swap + 1, until: null }]);
    const flow = pieces();
    expect(flow.live).toBe(true);
    expect(flow.puffs.length).toBeGreaterThan(0);
    // Identity grips point down +z. The plume can cross x=0: the lateral
    // spread in uses.ts is ±.175 times the distance from the nozzle.
    const inCone = (p: Vec3, from: Vec3) => {
      const z = p[2] - from[2];
      return z >= 0 && Math.abs(p[0] - from[0]) <= .175 * z + 1e-8 &&
        Math.abs(p[1] - from[1]) <= .15 * z + 1e-8;
    };
    expect(flow.puffs.every(p => inCone(p, b.from))).toBe(true);
    expect(flow.puffs.some(p => !inCone(p, a.from))).toBe(true);
    const release = w.tick;
    step(null, null);
    expect(w.shop.blast?.until).toBe(release + 1);
    expect(pieces().live).toBe(false);
    expect(mark(b.target)).toBe(release + thaw);
    for (let i = 0; i < Math.max(clear, thaw); i++) step(null, null);
    expect(w.shop.blast).toBeNull();
    expect(w.shop.blastSources).toBeUndefined();
    expect(w.shop.propFrost).toBeUndefined();
    expect(pieces()).toEqual({ live: false, cloud: 0, puffs: [] });

    // Distinguish a balanced loop from a seamless swap. Report the transfer
    // edge and actual source positions without requiring a spurious restart.
    const rows = cues().map(s => [s.tick, s.id, s.action, s.at?.[0]]);
    console.log(JSON.stringify({ first, second, start, swap, release, rows }));
    const edge = (tick: number) => cues().filter(s => s.tick === tick).map(s => [s.id, s.action]);
    const on = [["ext.start", "play"], ["ext.blast", "play"]];
    const off = [["ext.blast", "stop"], ["ext.end", "play"]];
    expect(edge(start)).toEqual(on);
    expect(edge(release)).toEqual(off);
    expect(cues().every(s => [start, swap, release].includes(s.tick))).toBe(true);
    expect([[], [...off, ...on]]).toContainEqual(edge(swap));
  });
}
