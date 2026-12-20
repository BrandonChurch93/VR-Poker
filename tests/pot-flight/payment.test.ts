import * as THREE from "three";
import { expect, it } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { World } from "../../src/core/world";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { landingTickOf, placeOnMove } from "../../src/scenes/table/handsteps";
import { moneyOf, potOf, worthOf } from "../../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";
import { readTheList } from "../../src/sound/testing/listread";
import { clearThrough, overlap, propContact, type Box } from "./geometry";

// Find these physical pieces together on a stamped action, not an old
// replay tick. The ante ID alone recurs earlier in the night.
const raise = ["stack.Sal.12", "stack.Vince.13", "stack.Vince.12", "stack.Donnie.11", "stack.You.8", "stack.You.11"];
const ante = ["stack.Vince.14"];
const ledger = (w: World) => [
  ...(["Vince", "Sal", "Donnie", "You"] as const).map(seat => worthOf(moneyOf(w.things, seat))),
  worthOf(potOf(w.things)), ...w.things.list.map(o => [o.id, o.owner, o.heldBy, o.data.spot]),
];

for (const tier of ["rough", "film"] as const) {
  for (const [who, seed, kind, ids, dealer] of [
    ["Vince", 1987, "raise", raise, false],
    ["Donnie", 3, "ante", ante, true],
  ] as const) it(who + " reserve " + kind + ", " + tier, async () => {
    // The other ante is Sal's. Without his giver his stack uses the world
    // flight while his hand is still waiting to pick it up.
    await readTheList();
    const seated = await seatThree(tier);
    const off = registerSalHandSteps(seated.men.Sal as never, config);
    try {
      const { engine } = startNight({ preset: "night.first", mode: "capture", seed, autoplay: true });
      const w = engine.world as World;
      let release = -1, longest = 0, since = -1;
      const prior = new Map<string, Box>(), incoming = new Map<string, number>();
      const hits: string[] = [], outside: string[] = [], sweep: string[] = [], props: string[] = [], held: string[] = [];
      const land = new Map<string, number>(), landed = new Set<string>(), touches = new Set<number>();
      const targets = new Map<string, THREE.Vector3>();
      let otherReady = false;
      while (!w.game.over) {
        engine.step(1);
        const t = w.tick, list = w.things.list;
        if (since < 0) {
          const first = list.find(o => o.id === ids[0] && o.data.mvSeat === who && o.data.mvKind === kind &&
            o.data.mvOf === ids.length && typeof o.data.mvSince === "number");
          if (!first || !stepsOnMove(list, first)) continue;
          if (dealer && !list.some(o => o.id === "stack.Vince.29" && o.where === "table")) continue;
          const all = list.filter(o => o.kind === "stack" && o.data.mvSeat === who && o.data.mvSince === first.data.mvSince)
            .sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
          if (all.length !== ids.length || all.some((o, i) => o.id !== ids[i])) continue;
          since = Number(first.data.mvSince);
          release = stepsOnMove(list, first)!.steps.letGo;
        }
        const group = ids.map(id => list.find(o => o.id === id)!);
        const before = ledger(w);
        const frame = new Map<string, Box>();
        for (const o of t < release ? group : list) {
          if (o.where === "away") continue;
          const d = drawnOnMove(w, o, t);
          if (d?.hidden || !d && o.where === "man") continue;
          const b = { id: o.id, center: new THREE.Vector3(...(d?.p ?? o.p)), turn: new THREE.Quaternion(...(d?.q ?? o.q)) };
          frame.set(o.id, b);
          if (dealer && o.id === "stack.Vince.29" && o.data.mvSeat === "Sal" && o.data.mvKind === "ante" &&
              Number(o.data.mvSince) > since && d?.part === "stands") otherReady = true;
          if (!group.includes(o)) continue;
          const on = stepsOnMove(list, o)!;
          expect(on.alone).toBeFalsy();
          if (t <= release) {
            expect(on.steps.letGo).toBe(release);
            expect(d?.part).toBe(t >= on.steps.touch ? "rides" : "stands");
            expect(d?.p).toEqual(placeOnMove(on.move, on.steps, t, config.clock.tickHz).p);
            touches.add(on.steps.touch);
            if (t === release) {
              land.set(o.id, landingTickOf(on.move, on.steps, config.clock.tickHz));
              targets.set(o.id, new THREE.Vector3(...on.move.to));
            }
          } else if (t < land.get(o.id)!) {
            expect(d?.part).toBe("goes");
          } else {
            expect(!d || d.part === "landed").toBe(true);
            expect(b.center.distanceTo(targets.get(o.id)!)).toBeLessThan(1e-6);
            landed.add(o.id);
          }
          const old = prior.get(o.id);
          if (!old) continue;
          const step = b.center.distanceTo(old.center);
          longest = Math.max(step, longest);
          if (t === release) incoming.set(o.id, step);
          if (t === release + 1) expect(step).toBeLessThanOrEqual(incoming.get(o.id)!);
        }
        for (const [i, id] of ids.entries()) {
          const a = frame.get(id)!;
          expect(a).toBeDefined();
          for (const o of list) {
            const b = frame.get(o.id);
            if (!b || group.indexOf(o) >= i) continue;
            const tag = t + " " + id + " / " + o.id;
            if (o.kind !== "stack") {
              if (propContact(a, b, o)) props.push(tag);
            } else {
              if (overlap(a, b)) (t <= release ? held : group.includes(o) ? hits : outside).push(tag);
              if (t > release && prior.has(o.id) && !clearThrough(prior.get(id)!, prior.get(o.id)!, a, b)) sweep.push(tag);
            }
          }
        }
        for (const o of group.reverse()) expect(drawnOnMove(w, o, t)?.p ?? o.p).toEqual(frame.get(o.id)!.center.toArray());
        expect(ledger(w)).toEqual(before);
        prior.clear();
        for (const [id, b] of frame) prior.set(id, b);
        if (landed.size === ids.length) break;
      }
      console.log({ tier, who, since, touches, release, land, longest, held, props, count: hits.length,
        hits: hits.slice(0, 4), outside, intervals: sweep.length, sweep: sweep.slice(-8) });
      expect(touches.size).toBe(dealer ? 1 : 2);
      if (dealer) expect(otherReady).toBe(true);
      expect(landed.size).toBe(ids.length);
      expect(longest).toBeLessThanOrEqual(.060);
      expect({ held, props, hits, outside, sweep }).toEqual({ held: [], props: [], hits: [], outside: [], sweep: [] });
    } finally { off?.(); seated.leave(); }
  }, 200_000);
}
