// B14778. Follow the money first, then ask which hand moved it. No seek,
// replacement time, or matching by amount. Run every night through game.over.
import { Quaternion, Vector3 } from "three";
import { expect } from "vitest";
import { startNight } from "../../src/capture/worldtake";
import { config } from "../../src/core/config";
import type { Thing, World } from "../../src/core/world";
import { REACH } from "../../src/scenes/men/reach";
import { seatThree } from "../../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../../src/scenes/sal/built/handsteps";
import { hasGiver } from "../../src/scenes/table/handsteps";
import { carriedGlassOf } from "../../src/scenes/table/glasshold";
import { kindOf } from "../../src/scenes/table/kinds";
import { pileSpots, TABLE } from "../../src/scenes/table/layout";
import { drawnOnMove, stepsOnMove } from "../../src/scenes/table/onmove";
import { halfOf, tipped } from "../../src/scenes/table/things";
import { readTheList } from "../../src/sound/testing/listread";
import { seatMen, type Man, type Tier } from "../men.reach.helpers";
import { type Box, clearThrough, depth, glassGap, glassSweep, height, outlinesMeet, overlap, skinOf, width } from "./geometry";

// Coverage, NOT selection: hand / round / payment / source pile / stack count.
// Repeated calls in one round count separately. Any additional events are also
// measured. 2 = right rail; 3 = left. Both are distinct from home piles 0,1.
const required = {
  Donnie: [
    "11/after_draw/call/2/2", "12/-/ante/2/1", "12/before_draw/bet/2/1",
    "12/after_draw/bet/2/2", "12/after_draw/call/2/2", "13/-/ante/2/1",
    "13/before_draw/call/2/2", "13/after_draw/bet/3/2", "13/after_draw/call/3/2",
    "14/-/ante/2/1", "14/before_draw/raise/3/2", "14/before_draw/call/3/1",
    "14/after_draw/bet/3/2", "15/-/ante/3/1", "15/before_draw/bet/3/1", "15/before_draw/call/3/1",
  ],
  Vince: [
    "14/-/ante/2/1", "15/-/ante/2/1", "15/before_draw/call/2/1", "15/before_draw/call/2/1",
    "15/after_draw/call/2/2", "16/-/ante/2/1", "17/-/ante/2/1", "17/before_draw/bet/2/1",
    "17/after_draw/call/2/2", "18/-/ante/2/1", "19/-/ante/3/1", "19/before_draw/call/3/1",
    "19/after_draw/call/3/2", "20/-/ante/3/1", "20/before_draw/call/3/1", "20/after_draw/call/3/2",
  ],
};
const k = config.clock.tickHz / config.clock.puppetStepHz;
const box = (o: Thing, d: ReturnType<typeof drawnOnMove>): Box => ({
  id: o.id, center: new Vector3(...(d?.p ?? o.p)), turn: new Quaternion(...(d?.q ?? o.q)),
});
type Source = { pile: number; point: Vector3 };
type Row = {
  key: string; ids: string[]; first: number; action: string; since: number; end: number;
  touch: number; release: number; landed: Record<string, number>; held: number; gaps: number;
};

export async function audit(who: Man, seed: number, tier: Tier, rig: "partial" | "full") {
  const seat = rig === "full" ? await seatThree(tier) : await seatMen(tier);
  // seatThree registers only Sal's fine, not his ordinary money giver.
  const off = "Sal" in seat.men ? registerSalHandSteps(seat.men.Sal as Parameters<typeof registerSalHandSteps>[0], config) : null;
  try {
    const givers = () => [hasGiver("Sal"), hasGiver("Vince"), hasGiver("Donnie")];
    const registered = givers();
    expect(registered).toEqual([rig === "full", true, true]);
    const list = await readTheList();
    const { engine } = startNight({ preset: "night.first", mode: "capture", seed, autoplay: true });
    const w = engine.world as World;
    const man = seat.men[who], skin = skinOf(man.root), wrist = man.root.getObjectByName("hand_R")!;
    const spots = pileSpots(who);
    const source = new Map<string, Source>(), hands = new Map<number, Vector3>();
    const missing = [...required[who]], rows: Row[] = [];
    const misses: Record<string, number> = {}, earliest: Record<string, unknown> = {};
    const maxima = { wristM: 0, stackM: 0, padM: 0, holdM: 0, gapErrorM: 0 };
    const glass = { size: kindOf("glass").size, stack: kindOf("stack").size, endpoints: 0, intervals: 0,
      heldHits: 0, releaseHits: 0, laterHits: 0, interiorHits: 0, unresolved: 0, evidence: [] as unknown[] };
    const salAtLanding: unknown[] = [];
    let at = "", stacks = 0, landed = 0, held = 0, gaps = 0, releaseProps = 0, postPairs = 0;
    const check = (ok: boolean, reason: string, detail?: unknown) => {
      if (ok) return;
      misses[reason] = (misses[reason] ?? 0) + 1;
      earliest[reason] ??= { tick: w.tick, at, detail };
    };
    const measure = (metric: keyof typeof maxima, value: number, limit: number) => {
      maxima[metric] = Math.max(maxima[metric], value);
      check(value <= limit, metric, value);
    };
    const observe = (row: Row, starts: Map<string, Source>) => {
      const prior = new Map<string, Box>(), stride = new Map<string, number>();
      return () => {
        const t = w.tick;
        at = row.key + " " + row.ids.join(",");
        const group = w.things.list.filter(o => row.ids.includes(o.id)).sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
        check(group.length === row.ids.length, "lost stack");
        if (!group.length) return true;
        const d = group[0]!.data;
        if (!row.since) {
          if (typeof d.mvSince !== "number") {
            check(d.mvFirst === row.first, "lost stamp");
            return false;
          }
          row.since = d.mvSince;
          expect(givers()).toEqual(registered);
          row.end = Number(d.mvUntil);
          const on = stepsOnMove(w.things.list, group[0]!);
          check(!!on && row.since <= t && t <= on.steps.touch && on.steps.touch < on.steps.letGo &&
            on.steps.letGo <= row.end, "missing or late action", [row.since, t, on?.steps.touch, on?.steps.letGo, row.end]);
          if (!on) return true;
          row.touch = on.steps.touch;
          row.release = on.steps.letGo;
          check(w.men[who].action === row.action && w.men[who].actionSince === row.since &&
            w.men[who].actionUntil === row.end, "actor");
        }
        const hand = hands.get(t)!, last = hands.get(t - 1), before = hands.get(t - k);
        check(!!last && !!before, "no wrist history");
        if (last && before) {
          measure("wristM", Math.max(hand.distanceTo(last), hand.distanceTo(before)), REACH.stepMostM);
          if ((t - row.since) % k && t < row.end) check(hand.distanceTo(last) < 1e-6, "wrist off beat");
        }
        if (Object.keys(row.landed).length === row.ids.length) return t >= row.end + k;
        const rides = t >= row.touch && t <= row.release;
        const pads = rides ? skin() : [], boxes: Box[] = [];
        for (const [i, o] of group.entries()) {
          const on = stepsOnMove(w.things.list, o), draw = drawnOnMove(w, o, t);
          const b = box(o, draw), p = b.center, prev = prior.get(o.id)?.center ?? starts.get(o.id)!.point;
          boxes.push(b);
          const step = p.distanceTo(prev);
          measure("stackM", step, REACH.stepMostM);
          check(o.owner === null && o.data.spot === "pot" && o.data.mvSince === row.since &&
            o.data.mvAction === row.action && o.data.mvNth === i && o.data.mvOf === group.length &&
            o.data.mvFirst === row.first && o.id === row.ids[i], "identity", o.id);
          check(!!on, "missing steps", o.id);
          if (!on) continue;
          if (t <= row.release) {
            check(!on.alone && on.steps.touch === row.touch && on.steps.letGo === row.release, "handoff", o.id);
            if (!rides) check(p.distanceTo(starts.get(o.id)!.point) < 1e-8, "early movement", o.id);
          }
          if (rides) {
            row.held++; held++;
            check(draw?.part === "rides" && draw.hidden === false, "not riding", o.id);
            measure("holdM", p.distanceTo(new Vector3(...on.steps.holdAt(t))), 0.03);
            measure("padM", Math.min(...pads.map(v => v.distanceTo(p))), 0.03);
            if (t === row.release) {
              check(p.clone().sub(prev).dot(new Vector3(...on.move.to).sub(p)) > 0, "release direction", o.id);
              stride.set(o.id, step);
            }
          } else if (t > row.release) {
            if (t === row.release + 1) check(step <= stride.get(o.id)!, "release acceleration", o.id);
            if (!draw || draw.part === "landed") {
              check(p.distanceTo(new Vector3(...on.move.to)) < 1e-6, "landing position", o.id);
              if (!row.landed[o.id]) { row.landed[o.id] = t; landed++; }
            }
          }
        }
        if (rides) {
          boxes.sort((a, b) => b.center.y - a.center.y);
          if (who === "Vince" && t === row.release)
            check(Math.abs(boxes.at(-1)!.center.y - height / 2 - TABLE.feltY) < 5e-7, "release height", boxes.at(-1)!.center.y);
          for (let i = 1; i < boxes.length; i++)
            check(Math.abs(boxes[i - 1]!.center.y - boxes[i]!.center.y - height) < 5e-8, "layer spacing");
          const top = boxes[0]!, inverse = top.turn.clone().invert();
          const over = pads.map(v => v.sub(top.center).applyQuaternion(inverse))
            .filter(v => Math.abs(v.x) <= width / 2 && Math.abs(v.z) <= depth / 2);
          check(over.length > 0, "missing fingertip");
          const error = Math.abs(Math.min(...over.map(v => v.y)) - height / 2 - REACH.clearM);
          row.gaps++; gaps++;
          maxima.gapErrorM = Math.max(maxima.gapErrorM, error);
          check(error < 5e-6, "top gap", error);
        }
        if (t >= row.touch) {
          for (let i = 0; i < boxes.length; i++) for (let j = 0; j < i; j++) {
            const a = boxes[i]!, b = boxes[j]!;
            if (rides) check(!overlap(a, b), "held overlap");
            else {
              if (overlap(a, b)) postPairs++;
              if (who === "Donnie") {
                check(!overlap(a, b), "post overlap");
                check(clearThrough(prior.get(a.id)!, prior.get(b.id)!, a, b), "reversal");
              }
            }
          }
        }
        // Original outside-stack gate applies to Donnie. Do not count
        // contacts against props on the release tick as slide failures.
        if (who === "Donnie" && t >= row.touch) for (const o of w.things.list) {
          if (t < row.release && o.id !== "glass.Donnie") continue;
          if (group.includes(o) || o.where === "away") continue;
          const draw = drawnOnMove(w, o, t);
          if (draw?.hidden || (!draw && o.where === "man")) continue;
          const b = box(o, draw), { shape, size } = kindOf(o.kind);
          for (const a of boxes) {
            const pair = [a.id, b.id];
            if (o.kind === "stack" && o.data.mvSeat === "Sal" && o.data.mvKind === "ante" &&
                Number(o.data.mvSince) > row.since && row.landed[a.id] === t)
              salAtLanding.push({ t, pair, since: o.data.mvSince, part: draw?.part ?? o.where, center: b.center.toArray() });
            if (o.id === "glass.Donnie") {
              const upright = (v: Box) => Math.abs(v.turn.x) + Math.abs(v.turn.z) < 1e-7;
              check(!carriedGlassOf(w, o, t) && !tipped(o) && upright(a) && upright(b), "unsupported glass or stack tilt", pair);
              const gap = glassGap(a, b);
              glass.endpoints++;
              if (gap.hit) {
                if (t < row.release) glass.heldHits++;
                else if (t === row.release) glass.releaseHits++;
                else glass.laterHits++;
              }
              const previous = prior.get(b.id);
              let witness: number | string | null = null;
              if (t > row.touch && previous) {
                glass.intervals++;
                witness = glassSweep(prior.get(a.id)!, previous, a, b);
                if (typeof witness === "number") glass.interiorHits++;
                if (witness === "unresolved") glass.unresolved++;
              }
              if (gap.hit || (witness !== null && witness !== "clear") || (t >= row.release - 1 && t <= row.release + 2)) {
                glass.evidence.push({ pair, t, release: row.release, gap, witness, stack: a.center.toArray(),
                  turn: a.turn.toArray(), glass: b.center.toArray(), glassTurn: b.turn.toArray() });
              }
              if (t < row.release) continue;
            }
            if (o.kind === "stack" && t > row.release && prior.has(b.id))
              check(clearThrough(prior.get(a.id)!, prior.get(b.id)!, a, b), "outside sweep", pair);
            if (Math.abs(a.center.y - b.center.y) >= height / 2 + halfOf(o) - 1e-9) continue;
            const local = b.center.clone().sub(a.center).applyQuaternion(a.turn.clone().invert());
            const radial = Math.hypot(Math.max(0, Math.abs(local.x) - width / 2), Math.max(0, Math.abs(local.z) - depth / 2));
            const hit = shape === "disc" || tipped(o)
              ? radial < (tipped(o) ? Math.hypot(size[1], size[2]) : size[0]) / 2 - 1e-9
              : outlinesMeet(a, b, size[0], size[2]);
            if (!hit) continue;
            if (o.kind === "stack") check(false, "outside overlap", pair);
            else if (t === row.release) releaseProps++;
            else check(false, "post prop", pair); // no grandfathered wall-clock exception
          }
          if (o.kind === "stack" || o.id === "glass.Donnie") prior.set(b.id, b);
        }
        for (const b of boxes) prior.set(b.id, b);
        if (t < row.end + k) return false;
        check(Object.keys(row.landed).length === row.ids.length, "unfinished landing", row.landed);
        return true;
      };
    };

    let active: ReturnType<typeof observe> | undefined;
    while (!w.game.over) {
      // Copy actual prior-tick state: the transfer erases pile and ownership.
      source.clear();
      for (const o of w.things.list) if (o.kind === "stack" && o.owner === who && o.data.spot === "pile" &&
          (o.data.pile === 2 || o.data.pile === 3)) {
        source.set(o.id, { pile: o.data.pile, point: new Vector3(...o.p) });
      }
      engine.step(1);
      const t = w.tick;
      if (!source.size && !active) continue;
      man.drawAt(w, t);
      man.root.updateMatrixWorld(true);
      hands.set(t, wrist.getWorldPosition(new Vector3()));
      hands.delete(t - k - 1);
      const group = w.things.list.filter(o => source.has(o.id) && o.data.spot === "pot")
        .sort((a, b) => Number(a.data.mvNth) - Number(b.data.mvNth));
      if (group.length) {
        const first = group[0]!, pile = source.get(first.id)!.pile;
        const events = w.game.happenings.filter(e => (e.kind === "ante_paid" || e.kind === "move") && e.seat === who && e.stacks > 0);
        const e = events[0];
        at = who + " " + group.map(o => o.id).join(",");
        check(events.length === 1 && !active, "unmatched transfer", events);
        if (e && (e.kind === "ante_paid" || e.kind === "move")) {
          const move = e.kind === "ante_paid" ? "ante" : e.move;
          const key = [e.hand, e.kind === "move" ? e.round : "-", move, pile, e.stacks].join("/");
          const action = move === "bet" ? "push a bet" : move;
          const row: Row = { key, ids: group.map(o => o.id), first: t, action, since: 0, end: 0,
            touch: 0, release: 0, landed: {}, held: 0, gaps: 0 };
          rows.push(row);
          stacks += group.length;
          check(e.hand === w.game.view?.handNumber && e.stacks === group.length &&
            e.dollars === group.length * config.game.stackValue, "ledger", key);
          for (const o of group) {
            const d = o.data, from = source.get(o.id)!, [x, z] = spots[pile]!.at;
            check(d.mvSeat === who && d.mvKind === move && d.mvFirst === t && o.owner === null &&
              from.pile === pile && Math.hypot(from.point.x - x, from.point.z - z) <= REACH.pileM &&
              from.point.distanceTo(new Vector3(Number(d.mvFx), Number(d.mvFy), Number(d.mvFz))) < 1e-8,
              "source or stamp", [o.id, from, d.mvSeat, d.mvKind, d.mvFirst]);
          }
          const index = missing.indexOf(key);
          if (index >= 0) missing.splice(index, 1);
          active = observe(row, new Map(source));
        }
      }
      if (active?.()) active = undefined;
    }
    at = "night end";
    if (who === "Donnie") check(glass.endpoints > 0 && glass.intervals > 0 && !glass.laterHits && !glass.unresolved,
      "glass post-release or coverage", [glass.laterHits, glass.unresolved]);
    check(!active && !missing.length && stacks === landed, "coverage", { missing, stacks, landed });
    for (const row of rows) {
      const duration = row.release - row.touch + 1;
      check(row.touch > row.since && row.gaps === duration && row.held === duration * row.ids.length &&
        Object.keys(row.landed).length === row.ids.length, "incomplete observation", row.key);
    }
    if (who === "Donnie") console.log("GLASS", JSON.stringify({ rig, tier, salAtLanding, glass }));
    console.log("RESERVE", JSON.stringify({ who, seed, tier, rig, registered, list: list.said, end: w.tick, groups: rows.length,
      stacks, held, gaps, landed, releaseProps, postPairs, maxima, missing, misses, earliest, rows }));
    expect(misses, JSON.stringify(earliest)).toEqual({});
  } finally { off?.(); seat.leave(); }
}
