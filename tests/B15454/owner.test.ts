// Join seam only. Simulated purchases and settled tool actuators; no seat,
// hand solver, talk scheduler, pixels or physical reach claim. No hair writes.
import { createHash } from "node:crypto";
import type { Mesh } from "three";
import { expect, it } from "vitest";
import { clockNumbers, config } from "../../src/core/config";
import { createRandom } from "../../src/core/random";
import { emptyWorld, stillInputs, type Vec3 } from "../../src/core/world";
import { hairShown } from "../../src/faces/hair";
import { add, rot } from "../../src/hands/math";
import { headDrawnAt } from "../../src/scenes/sal/built/headdrawn";
import { seatSal } from "../../src/scenes/sal/built/man";
import { builtPaths, joinFromDisk, repoPath } from "../../src/scenes/sal/built/testing";
import { makeThing } from "../../src/scenes/table/things";
import { shopSystem } from "../../src/shop/system";

const grow = "use.tonic.grow.sal", clip = "use.clippers.newhair.sal";
const sha = (...parts: (Float32Array | Uint32Array)[]) => {
  const hash = createHash("sha256");
  for (const a of parts) hash.update(a);
  return hash.digest("hex");
};

// Capture by value: replacing/disposal of the previous geometry must not
// rewrite our evidence. Count only points actually referenced by triangles.
function snapshot(shell: Mesh, scalp: Mesh) {
  const g = shell.geometry, p = g.getAttribute("position"), idx = g.getIndex()!;
  const from = Uint32Array.from(shell.userData.fromPoints as number[]);
  const rest = scalp.geometry.getAttribute("position");
  const indices = Uint32Array.from(idx.array), used = new Set(indices);
  expect(idx.count % 3).toBe(0);
  expect(idx.count).toBeGreaterThan(300);
  expect(used.size).toBe(p.count);
  expect(from.length).toBe(p.count);
  expect(new Set(from).size).toBe(p.count);
  const counts = [0, 0, 0], short = [0, 0, 0];
  for (const i of used) {
    const j = from[i];
    if (!(i < p.count && j < rest.count)) throw Error("invalid shell or scalp index");
    const x = rest.getX(j);
    const height = Math.hypot(p.getX(i) - x, p.getY(i) - rest.getY(j), p.getZ(i) - rest.getZ(j));
    if (!Number.isFinite(height)) throw Error("nonfinite height");
    // Ignore the 16–30 mm transition for the independent length census.
    // The complete buffer (including the transition) still enters the digest.
    const zone = Math.abs(x) <= .016 ? 0 : x <= -.030 ? 1 : x >= .030 ? 2 : -1;
    if (zone < 0) continue;
    counts[zone]++;
    if (height <= .001501) short[zone]++;
  }
  const topology = sha(indices, from);
  const geometry = sha(Float32Array.from(p.array), Float32Array.from(g.getAttribute("color").array));
  return { vertices: p.count, indices: idx.count, topology, geometry, counts, short };
}

for (const tier of ["rough", "film"] as const) {
  it(tier + ": one built Sal consumes two orders of accepted cuts and both restorations", async () => {
    for (const piece of ["head", "body"] as const)
      expect(builtPaths(tier)[piece]).toBe(repoPath("public", "assets", "men", "sal-" + piece + "." + tier + ".glb"));
    const man = await joinFromDisk(tier);
    const shop = shopSystem({ config }), w = emptyWorld(config, 1987);
    const ctx = { config, clock: clockNumbers(), random: createRandom(1987) };
    try {
      seatSal(man, config);
      shop.init(w, ctx);
      const e = shop.engine();
      for (const kind of ["tonic", "clippers"] as const) {
        e.buyDirect(kind);
        e.advanceTicks(10 * config.clock.tickHz);
      }
      w.tick = e.tick;
      e.syncWorld(w);
      expect(w.shop.bought.map(b => b.item)).toEqual(["tonic", "clippers"]);
      const tools = (["left", "right"] as const).map((side, i) => {
        const id = w.shop.bought[i].uid;
        const t = makeThing(w.things, i === 0 ? "tonic" : "clippers", [0, 1, 0],
          { id, owner: "You", data: { bought: id } });
        t.where = "hand";
        t.heldBy = side;
        Object.assign(w.hands[side], { holds: id, tracked: true, gripBlend: 1 });
        return { side, t };
      });

      // Exactly one contact per request. The three directions lie on the top
      // band of the drawn ellipsoid. No skin search or retry on a missed act.
      type Act = "open" | "power" | "grow" | "middle" | "minus" | "plus";
      function step(act?: Act) {
        const input = stillInputs(w.tick, config);
        const head = headDrawnAt(w, w.tick, config);
        w.men.Sal.headDrawn = head;
        const [rx, ry] = head.halfM;
        for (const { t, side } of tools) {
          const bottle = side === "left";
          const x = act === "minus" ? -.5 : act === "plus" ? .5 : 0;
          const near = bottle ? act === "grow" : act === "middle" || act === "minus" || act === "plus";
          const own: Vec3 = [x * rx, ry * Math.sqrt(1 - x * x), 0];
          t.p = near ? add(head.p, rot(head.q, own)) : [bottle ? -.25 : .25, .9, .4];
          w.hands.more[side].thing = { p: t.p, q: t.q };
          w.hands.more[side].real.p = [...t.p];
          input.hands[side].tracked = true;
          input.hands[side].pinch = act === (bottle ? "open" : "power") ? 1 : 0;
        }
        shop.step(w, input, w.tick, ctx); // includes the real syncWorld
        w.tick++;
      }
      const draw = () => {
        man.drawAt(w, w.tick - 1);
        return hairShown(man.head);
      };
      step();
      expect(draw().grown).toBeNull();
      step("open"); step(); step("power"); step();
      const scalp = man.head.root.getObjectByName("head") as Mesh;
      let owner: Mesh | undefined;
      const frames: ReturnType<typeof snapshot>[] = [];
      const masks: number[] = [], temper: number[] = [];
      const path = ["grow", "middle", "minus", "plus", "grow", "plus", "minus", "middle", "grow"] as const;
      for (const act of path) {
        step(act);
        const h = w.shop.hair;
        expect(h.salBald).toBe(false);
        // The private shuffle latch is not part of the public geometry record.
        expect(e.recovery.hair).toStrictEqual({ ...h, salShufflePending: true });
        const mask = h.salNewHairCut ? h.salNewHairMask ?? 1 : 0;
        if (act === "grow") expect(h.salNewHairMask).toBeUndefined();
        masks.push(mask);
        temper.push(w.shop.temper.Sal);
        const shown = draw(), shell = shown.grown!;
        expect(shown.unlaid).toEqual([]);
        expect(shown.key).toBe(act === "grow" ? "sal.grown" : "sal.grown+sal.grown.strip");
        owner ??= shell;
        expect(shell).toBe(owner);
        expect(shell.parent).toBe(scalp);
        let visible = 0;
        man.root.traverseVisible(n => { if (n.name === "hair_grown") visible++; });
        expect(visible).toBe(1);
        const frame = snapshot(shell, scalp);
        frames.push(frame);
        console.log(JSON.stringify({ tier, tick: w.tick - 1, act, mask, visible, ...frame }));
        for (let i = 0; i < 95; i++) step();
      }

      const events = shop.dispatchedEvents().filter(r => /^use\.(clippers|tonic)\./.test(r.event));
      console.log(JSON.stringify({ tier, masks, temper, events,
        otherReplies: shop.dispatchedEvents().filter(r => r.event.startsWith("temper.")) }));
      expect(events.map(r => r.event)).toEqual(path.map(a => a === "grow" ? grow : clip));
      expect(events.map(r => r.moment)).toEqual(path.map(a => a === "grow" ? "G5.m11" : "G5.m07"));
      expect(temper).toEqual([0, 1, 2, 3, 3, 3, 3, 3, 3]);
      expect(masks).toEqual([0, 1, 3, 7, 0, 4, 6, 7, 0]);
      const full = frames[0], low = frames[3];
      expect(full.counts.every((n, j) => n > full.short[j])).toBe(true);
      expect(low.short).toEqual(full.counts);
      for (const [i, f] of frames.entries()) {
        expect(f.topology).toBe(full.topology);
        expect(f.counts).toEqual(full.counts);
        expect(f.short).toEqual(full.counts.map((n, j) => masks[i] & (1 << j) ? n : full.short[j]));
        if (!masks[i]) expect(f.geometry).toBe(full.geometry);
        if (masks[i] === 7) expect(f.geometry).toBe(low.geometry);
      }
      expect(new Set(frames.map(f => f.geometry)).size).toBe(6);
    } finally {
      shop.dispose();
      man.dispose();
    }
  }, 40000);
}
