// A pose comparison, not a second game. No changes to engine state. Remove
// the receipt and startled stamp only on a separate counterfactual read.
import { createHash } from "node:crypto";
import { expect } from "vitest";
import type { World, Thing, ManState } from "../../src/core/world";
import { config } from "../../src/core/config";
import { seatSal } from "../../src/scenes/sal/built/man";
import { joinFromDisk } from "../../src/scenes/sal/built/testing";
import { noteDealHeadHit, headRecoil } from "../../src/scenes/sal/built/recoil";
import { samplesOf, verifyProxy } from "./proxy";

const event = "use.quarters.hit.sal";
const ball = "use.ball.head.sal";
const k = config.clock.tickHz / config.clock.puppetStepHz;
const angle = (x: number) => +(x * 180 / Math.PI).toFixed(5);
const receipt = (key: string, tick: number) => ({ seen: { [key]: tick }, waiting: [] });

function rigFor(tier: "rough" | "film", man: Awaited<ReturnType<typeof joinFromDisk>>) {
  seatSal(man, config);
  const sample = samplesOf(man);
  const pose = (frame: World, live: boolean) => {
    const { face } = man.drawAt(frame, frame.tick);
    man.root.updateMatrixWorld(true);
    return {
      sample: sample(frame, live),
      still: JSON.stringify([face.eyes, face.shapes, face.breath, man.body.holds.L.matrixWorld.elements,
        man.body.holds.R.matrixWorld.elements, man.root.getObjectByName("chest")!.matrixWorld.elements])
    };
  };
  const rows: { tick: number; on: ReturnType<typeof sample>; off: ReturnType<typeof sample>;
    isolated: boolean; degrees: number; contact: number }[] = [];
  return {
    measure(w: World) {
      const s = w.men.Sal;
      const seen = { ...s.replies?.seen };
      delete seen[event];
      const copy: ManState = { ...s, startledAt: null, replies: s.replies && { ...s.replies, seen } };
      const off = pose({ ...w, men: { ...w.men, Sal: copy } }, false);
      const on = pose(w, true);
      rows.push({ tick: w.tick, on: on.sample, off: off.sample, isolated: on.still === off.still,
        degrees: angle(on.sample.drawn.q.angleTo(off.sample.drawn.q)),
        contact: angle(on.sample.proxy.q.angleTo(off.sample.proxy.q)) });
    },
    controls(hit: number) {
      man.dispose();
      console.log("POSE", JSON.stringify({ tier, rows: rows.map(({tick, degrees, contact, isolated}) =>
        [tick, degrees, contact, isolated]) }));
      expect(rows.every(r => r.isolated)).toBe(true);
      expect(rows.length).toBeGreaterThanOrEqual(20);
      verifyProxy(tier, hit, rows);
      const first = hit + k - hit % k;
      const picked = [0, 1, 2, 3, 4].map(i => rows.find(r => r.tick === first + i*k)!);
      expect(rows.filter(r => r.tick < first || r.tick >= first + 4*k)
        .every(r => r.degrees < .001 && r.contact < .001)).toBe(true);
      return picked.map(r => r.degrees);
    }
  };
}

function guards(w: World, coin: Thing, hit: number) {
  const s = w.men.Sal;
  const valid = w.game.happenings.find(e => e.kind === "thing_done" && e.name === event);
  if (valid?.kind !== "thing_done") throw Error("missing game event");
  const check = (t: Thing, happenings = [valid], since = s.actionSince) => {
    const Sal: ManState = { ...s, actionSince: since, replies: undefined };
    noteDealHeadHit({ ...w, men: { ...w.men, Sal }, game: { ...w.game, happenings },
      things: { ...w.things, list: w.things.list.map(x => x === coin ? t : x) } });
    expect(Sal.replies?.seen[event]).toBeUndefined();
  };
  check(coin, []);
  check(coin, [{ ...valid, happenedTick: hit - 1 }]);
  check(coin, [{ ...valid, tick: hit + 2 }]);
  check(coin, [{ ...valid, name: ball }]);
  check(coin, [valid], hit + 1);
  check({ ...coin, heldBy: "right" });
  check({ ...coin, where: "man" });
  const invalid: Thing["data"][] = [{ quarterAt: -1 }, { quarterAt: hit + 1 }, { lastHitOn: "Vince" },
    { lastHitTick: hit - 1 }, { from: "absent" }, { made: "" }];
  for (const data of invalid)
    check({ ...coin, data: { ...coin.data, ...data } });

  // Existing die and ball guards are distinct. These are pure reads, not
  // injected launches. Confirm the unchanged four beats and restoration.
  const base = { ...s, replies: undefined };
  const die = { kind: "die", id: "pair", heldBy: null, where: "air",
    data: { bought: "pair", throwTick: hit - 10, lastHitOn: "Sal", lastHitTick: hit } };
  const armed = { ...s, replies: receipt(ball, hit) };
  for (const [i, weight] of [.72,1,.55,.18,0].entries()) {
    const at = hit - hit % k + (i+1)*k;
    const wanted = weight ? { x: -.13*weight, z: .065*weight } : null;
    expect(headRecoil(base, [die], at, k)).toEqual(wanted);
    expect(headRecoil(armed, [], at, k)).toEqual(wanted);
    expect(headRecoil({ ...s, replies: receipt(event, hit-1) }, [coin], at, k)).toBeNull();
    expect(headRecoil({ ...s, replies: receipt(event, hit), actionSince: hit+1 }, [coin], at, k)).toBeNull();
  }
}

export async function createProbe() {
  const rigs = [rigFor("rough", await joinFromDisk("rough", { stepped: false })),
    rigFor("film", await joinFromDisk("film", { stepped: false }))];
  const audit = createHash("sha256");
  let hit = -1, since = -1, checked = false;
  const answers = new Set<number>();
  return {
    visit(w: World, uid: string, tick: number) {
      const s = w.men.Sal;
      if (s.action === "answer" && s.args.includes(event)) answers.add(s.actionSince);
      audit.update(JSON.stringify([tick, w.game.happenings, w.game.pending, w.game.stepNumber,
        w.talk.speaking, s.action, s.actionSince, s.actionUntil, s.lineId, s.lineSince, s.lineUntil,
        w.things.list.filter(t => ["card","stack","roll","bill"].includes(t.kind))
          .map(t => [t.id,t.where,t.heldBy,t.p,t.q])]));
      if (uid && hit < 0 && w.things.happened.some(h => h.id === uid && h.what === "hit" && h.on === "Sal")) {
        hit = tick;
        since = s.actionSince;
      }
      if (hit < 0 || w.tick > hit + 21) return;
      const coin = w.things.list.find(t => t.id === uid)!;
      if (tick === hit || tick === hit + 1) {
        console.log("CONTACT", JSON.stringify({ tick, hit, since, action: s.action, startled: s.startledAt,
          held: coin.heldBy, where: coin.where, data: coin.data, from: w.things.list.find(t => t.id === coin.data.from)?.data,
          cue: s.replies?.seen[event] }));
        expect(coin).toMatchObject({ kind:"quarter", owner:"You", heldBy:null,
          data: { lastHitTick:hit, lastHitOn:"Sal" } });
        expect(Number(coin.data.quarterAt)).toBeGreaterThanOrEqual(0);
        expect(Number(coin.data.quarterAt)).toBeLessThan(hit);
      }
      expect(s.action).toBe("deal");
      expect(s.actionSince).toBe(since);
      expect(since).toBeLessThan(hit);
      expect(s.startledAt).toBe(hit);
      if (tick === hit + 1) { guards(w, coin, hit); checked = true; }
      for (const rig of rigs) rig.measure(w);
    },
    finish(impact: number, action: {name: string; since: number}) {
      expect(hit).toBe(impact);
      expect(checked).toBe(true);
      expect(action.name).toBe("answer");
      expect([...answers]).toEqual([action.since]);
      expect(action.since).toBeGreaterThan(hit + 20);
      const poses = rigs.map(r => r.controls(hit));
      console.log("CONTROL_PASS", JSON.stringify({hit, since, answers:[...answers], poses, audit: audit.digest("hex")}));
      for (const degrees of poses) {
        expect(degrees[0], "immediate occupied Sal flinch in degrees").toBeGreaterThan(1);
        expect(degrees[1]).toBeLessThan(8.4);
        [.72,1,.55,.18,0].forEach((weight, i) => expect(degrees[i]).toBeCloseTo(weight*degrees[1], 3));
      }
    }
  };
}
