// DONNIE'S HEAD DOWN TO THE TABLE (the script's F1.41; the lead's B8618, B8635 and B8659, Dec 16, 2026).
// What is held here: who is sent it and when (respond.ts, pot_ended), what the row says (actions.ts, lean
// back by its first argument), the way down and home by the numbers (src/scenes/men/headdown.ts), and on a
// whole night his drawn body through every one of them: steps of his head and wrists on step ticks, none
// off them, no bone moved from its parent, his way home when cut, the sum of his head against the drawing,
// and that no other row of the three men, no sound event and no thing moves against the night routed as before.
// NOT MET AND NOT CLAIMED: HIS HEAD DOES NOT TOUCH THE TABLE. It is a bounded slump: the 60 mm bar of a step
// leaves no more in the steps the action has. The test prints how far over the felt his head stops.
// A real headset: UNKNOWN. Seconds are printed as measures; the bars are ticks and millimetres.
import { beforeAll, describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { ManState, Vec3, World } from "../src/core/world";
import { faceActsAt } from "../src/faces/acts";
import { HEAD_ON_TABLE } from "../src/faces/head-on-table";
import { SILENT_REACTION } from "../src/faces/silent-reaction";
import type { GameEvent, ManName } from "../src/game/events";
import { DONNIE } from "../src/scenes/donnie/character";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { RESPONSES, respond, type Response } from "../src/scenes/sal/puppet/respond";
import { HEAD_DOWN_ANGLES, HEAD_DOWN_PIVOTS, headDownAt, headDownPoint, headDownTurn, noteHeadDown } from "../src/scenes/men/headdown";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { halfOf, radiusOf } from "../src/scenes/table/things";
import { readTheList } from "../src/sound/testing/listread";

const MEN: readonly ManName[] = ["Sal", "Vince", "Donnie"];
const STEP = 4;
const pot = (over: Record<string, unknown>): GameEvent =>
  ({ kind: "pot_ended", tick: 100, endedBy: "showdown", keysHand: false, winners: ["Sal"], lostAtTheEnd: ["Vince", "Donnie"], ...over }) as unknown as GameEvent;
const told = { seatsIn: ["You", "Sal", "Vince", "Donnie"] as const };
/** The routing as it stood before this change, for the night routed as before. */
const routedBefore = (e: Extract<GameEvent, { kind: "pot_ended" }>, me: ManName): Response[] => {
  if (e.winners.includes(me)) return [{ action: "laugh" }];
  return e.lostAtTheEnd.includes(me) ? [{ action: "lean back", look: e.winners[0] ?? "pot" }] : [{ look: e.winners[0] ?? "pot" }];
};

beforeAll(async () => {
  await readTheList();
});

describe("Donnie's head on the table: who is sent it and when", () => {
  it("is Donnie's alone, at a showdown he lost and does not deal; every other answer is as it was", () => {
    expect(HEAD_ON_TABLE.action).toBe("lean back");
    expect(HEAD_ON_TABLE.arg).not.toBe(SILENT_REACTION.arg);
    // An argument with a dot in it is read as the name of a thing done to him (system.ts).
    expect(HEAD_ON_TABLE.arg.includes(".")).toBe(false);
    expect(respond(pot({}), "Donnie", told)).toEqual([{ action: "lean back", args: ["head on the table"], look: "Sal" }]);
    for (const me of MEN) {
      for (const over of [{}, { endedBy: "everyone_folded" }, { winners: ["Donnie"], lostAtTheEnd: ["Sal", "Vince"] }, { winners: ["You"], lostAtTheEnd: ["Sal"] }, { winners: [], lostAtTheEnd: ["Donnie"] }]) {
        const e = pot(over) as Extract<GameEvent, { kind: "pot_ended" }>;
        const got = respond(e, me, told);
        const sent = me === "Donnie" && e.endedBy === "showdown" && e.lostAtTheEnd.includes("Donnie");
        if (!sent) expect(got).toEqual(routedBefore(e, me));
        else expect(got).toEqual(routedBefore(e, me).map((r) => ({ ...r, args: [HEAD_ON_TABLE.arg] })));
        // Never an action of the game, never a wait: a reaction, begun only when he is free.
        for (const r of got) expect(r.must ?? false).toBe(false);
      }
    }
    // The dealer has the pot to push: he keeps the plain lean back.
    const dealing = { ...config, game: { ...config.game, dealer: "Donnie" } } as typeof config;
    expect(respond(pot({}), "Donnie", told, dealing)).toEqual([{ action: "lean back", look: "Sal" }]);
  });

  it("the row: a reaction of the lean back's own length and draw, forward and down, held, with no hand and no face in it", () => {
    const def = ACTIONS[HEAD_ON_TABLE.action];
    expect(def.kind).toBe("react");
    expect(def.variants).toBe(3);
    expect([HEAD_ON_TABLE.downBy % STEP, HEAD_ON_TABLE.heldTo % STEP, HEAD_ON_TABLE.homeBy % STEP]).toEqual([0, 0, 0]);
    expect(HEAD_ON_TABLE.downBy).toBeLessThan(HEAD_ON_TABLE.heldTo);
    expect(HEAD_ON_TABLE.heldTo).toBeLessThan(HEAD_ON_TABLE.homeBy);
    const keys = [0, 1, 2].map((v) => def.keys(v, [HEAD_ON_TABLE.arg], DONNIE));
    expect(keys[1]).toEqual(keys[0]);
    expect(keys[2]).toEqual(keys[0]);
    expect(keys[0].map((k) => k.at)).toEqual([HEAD_ON_TABLE.downBy / HEAD_ON_TABLE.homeBy, HEAD_ON_TABLE.heldTo / HEAD_ON_TABLE.homeBy]);
    for (const k of keys[0]) {
      expect(Object.keys(k).sort()).toEqual(["at", "lean", "nod"]);
      expect(k.lean!).toBeGreaterThan(0);
      expect(k.nod!).toBeGreaterThan(0);
      expect(k).toEqual({ ...keys[0][0], at: k.at });
    }
    // The lean back with no argument and the silent reaction's lean back still go back.
    for (const args of [[], [SILENT_REACTION.arg]]) for (const v of [0, 1, 2]) for (const k of def.keys(v, args, DONNIE)) if (k.lean !== undefined) expect(k.lean).toBeLessThan(0);
  });
});

/** The lean back's own largest step of his head, mm: MEASURED on seed 2 and 1987 before his head went down in it. */
const CLIP_STEP_MM = 11.28;
const man = (headDown?: ManState["headDown"]): ManState => ({ ...(headDown ? { headDown } : {}) }) as ManState;
const mm = (a: readonly number[], b: readonly number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;

describe("Donnie's head down: the way down and home, by the numbers", () => {
  const { downBy, heldTo, homeBy } = HEAD_ON_TABLE;
  it("moves on whole steps alone: down by 44, held to 84, home by 128 ticks, never more than a tenth in a step", () => {
    const s = man({ since: 400 });
    const at = (t: number) => headDownAt(s, 400 + t, STEP);
    expect([at(-1), at(0), at(3)]).toEqual([0, 0, 0]);
    expect(at(4)).toBeGreaterThan(0);
    expect(at(downBy - 1)).toBeLessThan(1);
    for (let t = downBy; t < heldTo + STEP; t++) expect(at(t)).toBe(1);
    expect(at(heldTo + STEP)).toBeLessThan(1);
    expect(at(homeBy - 1)).toBeGreaterThan(0);
    expect([at(homeBy), at(homeBy + 1), at(9000)]).toEqual([0, 0, 0]);
    let most = 0;
    for (let t = 1; t <= homeBy + 8; t++) {
      const d = Math.abs(at(t) - at(t - 1));
      if (t % STEP !== 0) expect(d).toBe(0);
      most = Math.max(most, d);
      if (t <= downBy) expect(at(t)).toBeGreaterThanOrEqual(at(t - 1));
      if (t > heldTo) expect(at(t)).toBeLessThanOrEqual(at(t - 1));
    }
    expect(most).toBeLessThanOrEqual(0.1 + 1e-12);
    // No man without the note, no other step count of the body, moves anything.
    expect(headDownAt(man(), 450, STEP)).toBe(0);
    expect(headDownAt(man({ since: Number.NaN }), 450, STEP)).toBe(0);
  });

  it("the turns: four about one axis, 1.37 rad in all, and his head at rest no further than the bar less the clip's own step", () => {
    expect(HEAD_DOWN_ANGLES.length).toBe(4);
    expect(headDownTurn(1)).toBeCloseTo(HEAD_DOWN_ANGLES.reduce((a, b) => a + b, 0), 12);
    expect(headDownTurn(1)).toBeCloseTo(1.37, 12);
    expect(headDownTurn(0.5, 1)).toBeCloseTo((HEAD_DOWN_ANGLES[0]! + HEAD_DOWN_ANGLES[1]!) / 2, 12);
    const middle: Vec3 = [0.875, 1.265, -0.001];
    expect(headDownPoint(middle, 0)).toEqual(middle);
    const s = man({ since: 0 });
    let most = 0, mostTurn = 0;
    for (let t = STEP; t <= homeBy; t += STEP) {
      const a = headDownAt(s, t - STEP, STEP), b = headDownAt(s, t, STEP);
      most = Math.max(most, mm(headDownPoint(middle, a), headDownPoint(middle, b)));
      mostTurn = Math.max(mostTurn, Math.abs(headDownTurn(a) - headDownTurn(b)));
    }
    expect(most).toBeLessThanOrEqual(BAR_MM - CLIP_STEP_MM);
    // The turn of his head in one step: a tenth of the whole.
    expect(mostTurn).toBeLessThanOrEqual(0.137 + 1e-9);
    const low = headDownPoint(middle, 1);
    // Forward (the table is at -x of him) and down, and not sideways.
    expect(low[0]).toBeLessThan(middle[0] - 0.3);
    expect(low[1]).toBeLessThan(middle[1] - 0.1);
    expect(low[2]).toBe(middle[2]);
    // A turn of a bone where it is jointed: the joints keep their lengths.
    const joints = HEAD_DOWN_PIVOTS.map((_, i) => headDownPoint(HEAD_DOWN_PIVOTS[i]!, 1, [...HEAD_DOWN_PIVOTS.slice(0, i + 1), ...Array.from({ length: 3 - i }, () => HEAD_DOWN_PIVOTS[i]!)]));
    for (let i = 1; i < 4; i++) expect(mm(joints[i]!, joints[i - 1]!)).toBeCloseTo(mm(HEAD_DOWN_PIVOTS[i]!, HEAD_DOWN_PIVOTS[i - 1]!), 9);
    console.log(`[head down] MEASURED at rest: largest step of his head's middle ${most.toFixed(2)} mm (bar ${BAR_MM} less the clip's ${CLIP_STEP_MM}), largest turn in a step ${mostTurn.toFixed(4)} rad; middle at the lowest ${low.map((x) => x.toFixed(3)).join(", ")} m`);
  });

  it("cut by another action he goes home from where he was, a step at a time, never in one; sent again on the way it is not begun over", () => {
    for (const [cut, homeAt] of [[20, 40], [60, 104], [100, 128], [44, 88], [4, 8]] as const) {
      const s = man();
      noteHeadDown(s, HEAD_ON_TABLE.action, [HEAD_ON_TABLE.arg], 800);
      expect(s.headDown).toEqual({ since: 800 });
      const whole = (t: number) => headDownAt(man({ since: 800 }), 800 + t, STEP);
      noteHeadDown(s, "look", [], 800 + cut);
      expect(s.headDown).toEqual({ since: 800, left: 800 + cut });
      // A second start does not move the tick he was left on.
      noteHeadDown(s, "nod", [], 800 + cut + 8);
      expect(s.headDown!.left).toBe(800 + cut);
      const at = (t: number) => headDownAt(s, 800 + t, STEP);
      for (let t = 0; t <= cut; t++) expect(at(t)).toBe(whole(t));
      let most = 0;
      for (let t = cut + 1; t <= homeBy + 8; t++) {
        const d = at(t - 1) - at(t);
        expect(d).toBeGreaterThanOrEqual(0);
        if (t % STEP !== 0) expect(d).toBe(0);
        most = Math.max(most, d);
        expect(at(t)).toBeLessThanOrEqual(whole(cut));
      }
      expect(most).toBeLessThanOrEqual(0.1 + 1e-12);
      expect(at(homeAt - 1) > 0 || whole(cut) === 0).toBe(true);
      expect(at(homeAt)).toBe(0);
      // The lean back with the argument again before he is home: the way he is on is kept.
      noteHeadDown(s, HEAD_ON_TABLE.action, [HEAD_ON_TABLE.arg], 800 + cut + 12);
      expect(s.headDown).toEqual({ since: 800, left: 800 + cut });
      // Once home the note is dropped by the next start, and a new one begins.
      noteHeadDown(s, "look", [], 800 + cut + homeBy);
      expect(s.headDown).toBeUndefined();
      noteHeadDown(s, HEAD_ON_TABLE.action, [HEAD_ON_TABLE.arg], 2000);
      expect(s.headDown).toEqual({ since: 2000 });
    }
    // The plain lean back and the silent reaction's lean back note nothing.
    const plain = man();
    noteHeadDown(plain, HEAD_ON_TABLE.action, [], 40);
    noteHeadDown(plain, HEAD_ON_TABLE.action, [SILENT_REACTION.arg], 44);
    expect(plain.headDown).toBeUndefined();
  });
});

describe("Donnie's head down on a night", () => {
  it("seed 2: begun where his face's act begins; his drawn body inside the bars on every one; no other row, sound or thing moves against the night routed as before", async () => {
    const seats = await seatThree("rough", true);
    const built = seats.men.Donnie as unknown as { root: { getObjectByName(n: string): { position: { toArray(): number[] }; getWorldPosition(v: unknown): { toArray(): number[] } } | undefined; position: { clone(): unknown } }; drawAt(w: World, t: number): { order?: string[] } };
    const v = built.root.position.clone();
    const bone = (name: string) => built.root.getObjectByName(name)!;
    const at = (name: string): number[] => bone(name).getWorldPosition(v).toArray();
    const TRUNK = ["spine_1", "spine_2", "chest", "neck", "head"];
    const ARMS = ["upper_arm_L", "forearm_L", "hand_L", "upper_arm_R", "forearm_R", "hand_R"];
    const MOVED = ["head", "hand_L", "hand_R"];
    const feltY = config.seat.tableHeightM;
    const rows: Record<string, string[]> = {};
    const heads: Record<string, string[]> = {};
    const things: Record<string, string[]> = {};
    const sounds: Record<string, string> = {};
    const begun: { since: number; until: number; face: number | null; stage: string; pending: string | null; cards: string; cutAt: number | null }[] = [];
    const seen = { on: 0, onAt: "", off: 0, sum: 0, cutOn: 0, cutOff: 0, local: 0, arm: 0, drawn: [] as string[], lowest: 9, lowestAt: "", gap: 9, gapOf: "", glass: 9, near: new Set<string>(), offset: 0, offsetOff: 0, noted: 0 };
    let others = 0;
    const now = RESPONSES.pot_ended;
    try {
      for (const pass of ["before", "now"] as const) {
        (RESPONSES as { pot_ended: unknown }).pot_ended = pass === "before" ? routedBefore : now;
        const n = startNight({ preset: "night.first" as never, seed: 2, mode: "capture", autoplay: true } as never);
        const w = n.engine.world as World;
        expect(w.men.Donnie.headDown).toBeUndefined();
        const out: string[] = [], head: string[] = [], thing: string[] = [];
        let was = "";
        let open: (typeof begun)[number] | null = null;
        let window: { since: number; was: Record<string, number[]> | null; cutWas: Record<string, number[]> | null; first: number; last: number; ticks: number } | null = null;
        for (let i = 0; i < 200_000 && !w.game.over; i++) {
          n.engine.step(1);
          let line = "", hl = "";
          for (const m of MEN) {
            const s = w.men[m];
            const h = s.headDrawn?.p;
            line += `${s.action}|${s.variant}|${s.actionSince}|${s.actionUntil}|${s.lineId}|${s.cards};`;
            hl += `${h ? h.map((x) => x.toFixed(5)).join(",") : "-"};`;
            if (pass === "before" || m !== "Donnie") if (s.args?.[0] === HEAD_ON_TABLE.arg || s.headDown) others++;
          }
          out.push(line);
          head.push(hl);
          if (w.tick % 64 === 0) thing.push(w.things.list.map((t) => `${t.id}:${t.p.map((x) => x.toFixed(5)).join(",")}`).join(";"));
          if (pass !== "now") continue;
          const s = w.men.Donnie;
          if (s.headDown) seen.noted++;
          const key = `${s.action}|${(s.args ?? []).join(",")}|${s.actionSince}`;
          if (key !== was) {
            was = key;
            if (open && w.tick < open.until) open.cutAt = w.tick;
            open = null;
            if (s.action === HEAD_ON_TABLE.action && s.args?.[0] === HEAD_ON_TABLE.arg) {
              const act = faceActsAt(w, "Donnie", w.tick, config).find((a) => a.id === "F1.41");
              open = { since: s.actionSince, until: s.actionUntil, face: act ? act.since : null, stage: String(w.game.view?.stage), pending: w.game.pending?.what ?? null, cards: String(s.cards), cutAt: null };
              begun.push(open);
              expect(s.headDown).toEqual({ since: s.actionSince });
              window = { since: s.actionSince, was: null, cutWas: null, first: -1, last: -1, ticks: 0 };
            }
          }
          if (!window) continue;
          const t = w.tick - window.since;
          const kept = s.headDown;
          // 1. Drawn as if his head had not gone down: the same state less the note.
          delete s.headDown;
          built.drawAt(w, w.tick);
          const plain = { local: TRUNK.map((b) => bone(b).position.toArray()), arms: ARMS.map(at) };
          // 2. Drawn as if another action had cut it on tick 20 (the way down) of this one.
          const CUT = 20;
          s.headDown = { since: window.since, left: window.since + CUT };
          built.drawAt(w, w.tick);
          const cutNow: Record<string, number[]> = Object.fromEntries(MOVED.map((b) => [b, at(b)]));
          if (t > CUT && window.cutWas) for (const b of MOVED) {
            const d = mm(cutNow[b]!, window.cutWas[b]!);
            if (t % STEP === 0) seen.cutOn = Math.max(seen.cutOn, d);
            else seen.cutOff = Math.max(seen.cutOff, d);
          }
          window.cutWas = cutNow;
          // 3. Drawn as it is.
          if (kept) s.headDown = kept;
          else delete s.headDown;
          const d = built.drawAt(w, w.tick);
          const drawnNow: Record<string, number[]> = Object.fromEntries(MOVED.map((b) => [b, at(b)]));
          const sum = s.headDrawn!;
          drawnNow.sum = [...sum.p];
          if (d.order?.includes("head down")) {
            window.ticks++;
            if (window.first < 0) window.first = t;
            window.last = t;
          }
          if (window.was) for (const b of [...MOVED, "sum"]) {
            const step = mm(drawnNow[b]!, window.was[b]!);
            if (b === "sum") { if (t % STEP === 0) seen.sum = Math.max(seen.sum, step); }
            else if (t % STEP === 0) { if (step > seen.on) { seen.on = step; seen.onAt = `${b} at ${window.since}+${t}`; } }
            else seen.off = Math.max(seen.off, step);
          }
          window.was = drawnNow;
          // No bone of his trunk is moved from its parent, and his arms keep their lengths.
          TRUNK.forEach((b, j) => { seen.local = Math.max(seen.local, mm(bone(b).position.toArray(), plain.local[j]!)); });
          const arms = ARMS.map(at);
          for (const j of [0, 1, 3, 4]) seen.arm = Math.max(seen.arm, Math.abs(mm(arms[j]!, arms[j + 1]!) - mm(plain.arms[j]!, plain.arms[j + 1]!)));
          // The sum of his head (what a hand and a thrown thing meet) goes with the drawn bone.
          const off = mm(sum.p, drawnNow.head!);
          if (t <= 0) seen.offset = off;
          else seen.offsetOff = Math.max(seen.offsetOff, Math.abs(off - seen.offset));
          // Where the box of his head is lowest, and what lies under it.
          const share = headDownAt(s, w.tick, STEP);
          if (share > 0) {
            const [x, y, z, r] = sum.q;
            const R = [[1 - 2 * (y * y + z * z), 2 * (x * y - z * r), 2 * (x * z + y * r)], [2 * (x * y + z * r), 1 - 2 * (x * x + z * z), 2 * (y * z - x * r)], [2 * (x * z - y * r), 2 * (y * z + x * r), 1 - 2 * (x * x + y * y)]];
            const half = R.map((row) => row.reduce((a, c, j) => a + Math.abs(c) * sum.halfM[j]!, 0));
            const lowest = sum.p[1] - half[1]!;
            if (lowest < seen.lowest) { seen.lowest = lowest; seen.lowestAt = `${window.since}+${t}`; }
            // Every thing near him against the box of his head as it is turned: 24 points of the thing's round
            // (its top, middle and foot), each in the box's own axes; how far outside the box the nearest is.
            for (const th of w.things.list) {
              if (Math.hypot(th.p[0] - sum.p[0], th.p[2] - sum.p[2]) > 0.5) continue;
              const rad = radiusOf(th), hf = halfOf(th);
              let least = 9;
              for (const dy of [-hf, 0, hf]) for (let a = 0; a < 8; a++) {
                const pt = [th.p[0] + rad * Math.cos((a * Math.PI) / 4) - sum.p[0], th.p[1] + dy - sum.p[1], th.p[2] + rad * Math.sin((a * Math.PI) / 4) - sum.p[2]];
                const own = [0, 1, 2].map((c) => R[0]![c]! * pt[0]! + R[1]![c]! * pt[1]! + R[2]![c]! * pt[2]!);
                least = Math.min(least, Math.max(...own.map((c, k2) => Math.abs(c) - sum.halfM[k2]!)));
              }
              seen.near.add(th.kind);
              if (least < seen.gap) { seen.gap = least; seen.gapOf = `${th.id} at ${window.since}+${t}`; }
              if (th.kind === "glass" || th.kind === "card" || th.kind === "deck") seen.glass = Math.min(seen.glass, least);
            }
          }
          if (t >= HEAD_ON_TABLE.homeBy + 8) {
            seen.drawn.push(`${window.first} to ${window.last} (${window.ticks})`);
            window = null;
          }
        }
        rows[pass] = out;
        heads[pass] = head;
        things[pass] = thing;
        sounds[pass] = JSON.stringify(w.sound.events);
      }
    } finally {
      (RESPONSES as { pot_ended: unknown }).pot_ended = now;
    }
    expect(RESPONSES.pot_ended).toBe(now);
    expect(begun.length).toBeGreaterThan(0);
    expect(others).toBe(0);
    for (const b of begun) {
      expect(b.since % STEP).toBe(0);
      // The face's act begins on the tick the pot's wait is first drawn; his body begins on its next step.
      expect(b.face).not.toBeNull();
      expect(b.since - b.face!).toBeGreaterThanOrEqual(0);
      expect(b.since - b.face!).toBeLessThan(STEP);
      expect([b.stage, b.pending, b.cards]).toEqual(["pot", "push_pot", "shown"]);
    }
    // The game and the talk: not one row of the three men, not one sound event, not one thing is elsewhere.
    let differ = 0, headOut = 0, headIn = 0;
    const ticks = Math.max(rows.before!.length, rows.now!.length);
    const inWindow = (tick: number) => begun.some((b) => tick >= b.since && tick < b.since + HEAD_ON_TABLE.homeBy);
    for (let i = 0; i < ticks; i++) {
      if (rows.before![i] !== rows.now![i]) differ++;
      if (heads.before![i] !== heads.now![i]) { if (inWindow(i + 1)) headIn++; else headOut++; }
    }
    expect(rows.now!.length).toBe(rows.before!.length);
    expect(differ).toBe(0);
    expect(headOut).toBe(0);
    expect(headIn).toBeGreaterThan(0);
    expect(sounds.now).toBe(sounds.before);
    expect(things.now).toEqual(things.before);
    // His drawn body. Every one is drawn from its first step to the tick before it is home.
    expect(seen.drawn).toEqual(begun.map(() => `${STEP} to ${HEAD_ON_TABLE.homeBy - 1} (${HEAD_ON_TABLE.homeBy - STEP})`));
    expect(seen.on).toBeGreaterThan(CLIP_STEP_MM);
    expect(seen.on).toBeLessThanOrEqual(BAR_MM);
    expect(seen.off).toBeLessThanOrEqual(0.01);
    expect(seen.cutOn).toBeGreaterThan(0);
    expect(seen.cutOn).toBeLessThanOrEqual(BAR_MM);
    expect(seen.cutOff).toBeLessThanOrEqual(0.01);
    expect(seen.local).toBeLessThanOrEqual(1e-6);
    expect(seen.arm).toBeLessThanOrEqual(0.001);
    // The sum's middle on step ticks: the box of his head, a hand's breadth from the bone, goes further than the bone. Under the bar too.
    expect(seen.sum).toBeLessThanOrEqual(BAR_MM);
    // The sum against the drawing: 2 mm is this file's own bar (measured under 1).
    expect(seen.offsetOff).toBeLessThanOrEqual(2);
    // NOT A TOUCH: his head stays over the felt, and no thing that stands near him on this night (his glass, his
    // money, the cards, the bottle; the deck when it is there) is inside the box of his head. That is this night's
    // things where they stand: his head does not look for a thing in its way.
    expect(seen.lowest).toBeGreaterThan(feltY + 0.05);
    expect(seen.gap).toBeGreaterThan(0);
    expect(seen.glass).toBeGreaterThan(0.05);
    const cut = begun.filter((b) => b.cutAt !== null);
    console.log(`[head down] MEASURED: seed 2, ${ticks} ticks: begun ${begun.length} (${begun.map((b) => `${b.since} to ${b.until}, face ${b.face}`).join("; ")}); cut on the night ${cut.length}; drawn ${seen.drawn.join("; ")}; noted on ${seen.noted} ticks`);
    console.log(`[head down] MEASURED drawn: largest step on a step tick ${seen.on.toFixed(2)} mm (${seen.onAt}), off a step tick ${seen.off.toFixed(4)} mm; head's sum ${seen.sum.toFixed(2)} mm; cut on its tick 20: ${seen.cutOn.toFixed(2)} mm on a step tick, ${seen.cutOff.toFixed(4)} off; trunk bones from their parents ${seen.local.toExponential(1)} mm, arm lengths ${seen.arm.toFixed(4)} mm; sum against the drawn bone ${seen.offsetOff.toFixed(3)} mm`);
    console.log(`[head down] NOT A TOUCH: the box of his head is lowest ${seen.lowest.toFixed(3)} m (${seen.lowestAt}), the felt is ${feltY} m: ${((seen.lowest - feltY) * 1000).toFixed(0)} mm over it; nearest thing ${seen.gapOf}, ${(seen.gap * 1000).toFixed(0)} mm outside the box of his head; nearest glass or card ${(seen.glass * 1000).toFixed(0)} mm outside; kinds within 0.5 m: ${[...seen.near].sort().join(", ")}; head's sum differs from the night routed as before on ${headIn} ticks, all inside the ${begun.length} actions`);
  }, 1_200_000);
});
