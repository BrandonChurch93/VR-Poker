// Offline observation, not an admission rule. No edits to world, timings,
// sound, random streams or puppets. Only the deck and two legal inputs are
// supplied. No target is queued, no missing voice length is assumed.
import { expect, it } from "vitest";
import { config } from "../../src/core/config";
import { createEngine } from "../../src/core/engine";
import { makeSystems } from "../../src/core/systems";
import { stillInputs, type System, type World } from "../../src/core/world";
import { ACT_SECONDS, faceActsAt, firstRowSince } from "../../src/faces/acts";
import { SETTLE_SECONDS, SPACING_SECONDS, wordlessOf, wordlessWantedOf } from "../../src/faces/wordless";
import { freshDeck } from "../../src/game/cards";
import { gameNumbers } from "../../src/game/numbers";
import { cutByHisOwnLine } from "../../src/scenes/sal/puppet/system";
import { readTheList } from "../../src/sound/testing/listread";
import { hasLineFile, nextLineTick, sirenStartTick } from "../../src/talk/system";

const hands = {
  Donnie: ["4c", "5s", "6c", "7d", "8h"], You: ["2d", "4h", "6s", "8c", "12d"],
  Vince: ["9d", "9h", "3c", "11s", "14c"], Sal: ["10h", "11h", "12h", "13h", "14s"],
};
const n = gameNumbers(), hz = config.clock.tickHz;
const settle = Math.round(SETTLE_SECONDS * hz), spacing = Math.round(SPACING_SECONDS * hz);
const span = Math.round(ACT_SECONDS * hz), pad = Math.ceil(hz / config.clock.puppetStepHz);
const targets = ["F1.43", "F1.07", "F1.12"];
type Man = "Sal" | "Donnie";
type Edge = { id: string; man: Man; since: number; marked: boolean; lost: number | null; post: unknown };

function post(w: World, man: Man) {
  const s = w.men[man];
  return { action: s.action, busyUntil: s.busyUntil, line: s.lineId, face: s.faceLineId, tells: [...s.tells],
    quiet: w.game.view?.seats.Donnie.tellsShowing.includes("donnie_goes_quiet"),
    activeGesture: !!s.gesture && !s.gesture.done, dip: !!s.dip, counter: !!s.counter,
    catch: !!s.catchMotion, homing: !!s.homing, replies: s.replies?.waiting.length,
    carried: s.carried.length, queue: s.queue.length, awaits: s.awaits.length, hit: s.startledAt };
}

function before(w: World, man: Man, T: number) {
  const s = w.men[man], g = w.game;
  const log = wordlessOf(w);
  const prior = log.filter(l => l.man === man).at(-1)?.tick ?? null;
  const nextBusiness = Math.max(s.nextBusinessAt, s.action === "idle" ? T : s.actionUntil);
  return {
    action: s.action, variant: s.variant, actionUntil: s.actionUntil, business: s.nextBusinessAt,
    bodyDeadline: nextBusiness - pad,
    mouthBusy: s.action !== "idle" && T < s.actionUntil && cutByHisOwnLine(s.action, s.variant),
    line: nextLineTick(w), step: g.nextStepTick, nudge: g.nextNudgeTick,
    events: g.happenings.map(e => e.kind), siren: sirenStartTick(w),
    other: log.filter(l => l.endTick > T).map(l => l.id),
    wants: wordlessWantedOf(w).filter(r => r.man === man && r.until >= T).map(r => r.id),
    prior, speaking: [...new Set([...w.talk.speaking, ...w.talk.started]
      .filter(l => (l.cutTick === null || l.cutTick > T) && l.endTick > T).map(l => l.lineId))],
  };
}

it("measures one first-round double raise without injecting a cue", async () => {
  const list = await readTheList();
  const deck = freshDeck();
  const top = [0, 1, 2, 3, 4].flatMap(i => n.order.map(seat => {
    const at = deck.findIndex(c => String(c.rank) + c.suit === hands[seat][i]);
    if (at < 0) throw Error("duplicate or bad card");
    return deck.splice(at, 1)[0]!;
  }));
  const set = makeSystems({ stackedDeck: () => top.concat(deck), namedMoveReplay: true });
  const samples: Record<Man, Map<number, ReturnType<typeof before>>> = { Sal: new Map(), Donnie: new Map() };
  const systems: System[] = [];
  for (const sys of set.systems) {
    const m = sys.name === "sal" ? "Sal" : sys.name === "donnie" ? "Donnie" : null;
    if (m) systems.push({ name: "observe-" + m, slot: "men", init() {},
      step(w, _inputs, t) { samples[m].set(t + 1, before(w, m, t + 1)); } });
    systems.push(sys);
  }
  expect(systems.length).toBe(set.systems.length + 2);
  const inputs: { tick: number; what: string; stacks: number }[] = [];
  const engine = createEngine({ systems, seed: 1987, mode: "capture", preset: "night.first", autoplay: false,
    source: { name: "scripted", at(t, w) {
      const i = stillInputs(t, config), g = w.game, p = g.pending;
      if (p?.actor === "You" && t - g.waitingSince >= Math.round(config.game.commitSeconds * hz) &&
          ((p.what === "ante" && !inputs.length) || (p.what === "turn" && inputs.length === 1))) {
        const stacks = p.what === "ante" ? n.anteStacks : g.view!.toCallStacks;
        i.presses.push("move:" + JSON.stringify({ do: "push_stacks", stacks }));
        inputs.push({ tick: t, what: p.what, stacks });
      }
      return i;
    } },
  });
  const w = engine.world, edges: Edge[] = [], forbidden: string[] = [];
  const moves: unknown[] = [], dialogue: World["talk"]["started"][number][] = [];
  let stop = 9000, raises = 0;
  while (w.tick < stop && !w.game.over) {
    engine.step(1);
    const T = w.tick;
    for (const e of w.game.happenings) {
      if (e.kind === "move_refused") throw Error(JSON.stringify(e));
      if (e.kind !== "move") continue;
      moves.push([e.tick, e.seat, e.move, e.raisedWhose]);
      if (e.move !== "raise" || (e.raisedWhose !== "Donnie" && e.raisedWhose !== "Sal")) continue;
      const man = e.raisedWhose, id = man === "Sal" ? "F1.07" : "F1.43";
      const a = w.men[man].witness;
      edges.push({ id, man, since: T, marked: a?.id === id && a.since === T && a.cut == null, lost: null, post: post(w, man) });
      if (++raises === 2) stop = Math.min(stop, T + 180);
    }
    const puff = faceActsAt(w, "Sal", T, config).find(a => a.id === "F1.12" && a.fadeFrom === undefined);
    if (puff?.since === T) edges.push({ id: puff.id, man: "Sal", since: T, marked: true, lost: null, post: post(w, "Sal") });
    for (const edge of edges) {
      if (!edge.marked || edge.lost !== null || T >= edge.since + span) continue;
      const a = w.men[edge.man].witness;
      const active = edge.id === "F1.12" ? puff?.since === edge.since :
        a?.id === edge.id && a.since === edge.since && a.cut == null;
      if (!active || firstRowSince(w, edge.man, edge.since, T) !== null) {
        edge.lost = T;
        console.log(JSON.stringify({ id: edge.id, since: edge.since, lost: T, post: post(w, edge.man) }));
      }
    }
    dialogue.push(...w.talk.started);
    for (const r of wordlessWantedOf(w)) if (targets.includes(r.id)) forbidden.push(r.id);
    if (w.game.view?.stage === "draw" || w.game.view?.round === "after_draw") throw Error("first betting round exceeded");
  }
  const starts = wordlessOf(w);
  for (const r of [...starts, ...w.sound.events]) if (targets.includes(r.id)) forbidden.push(r.id);
  for (const r of dialogue) if (targets.includes(r.lineId)) forbidden.push(r.lineId);
  console.log(JSON.stringify({ list: list.said, seed: w.seed, inputs, moves, stop: w.tick, span, settle, spacing, pad,
    unobserved: targets.filter(id => !edges.some(e => e.id === id)), files: targets.map(id => [id, hasLineFile(w, id)]),
    forbidden, starts, dialogue: dialogue.map(l => [l.lineId, l.speaker, l.startTick, l.endTick, l.cutTick]) }));

  for (const e of edges) {
    const rows = samples[e.man], gates = new Map<string, number[]>(), possible: [number, number][] = [];
    // Read a freshly confirmed, uncut marker on the following tick. Bound
    // duration by known commitments AND what actually followed in this
    // slice. The last observed tick is a censor, not a promise of quiet.
    const admit = e.since + 1, earliest = admit + settle;
    const gate = (name: string, t: number) => {
      if (!gates.has(name)) gates.set(name, []);
      gates.get(name)!.push(t);
    };
    const at = rows.get(admit);
    const clear = at && !at.wants.length && !at.other.length;
    let lastVoice = -Infinity, best = 0;
    const changes: unknown[] = [];
    let previous = "";
    for (let t = Math.max(1, e.since - settle); t < e.since + span && t <= w.tick; t++) {
      const r = rows.get(t)!;
      if (r.speaking.length) lastVoice = t;
      if (t < e.since) continue;
      const key = JSON.stringify(r);
      if (key !== previous) { changes.push([t, r]); previous = key; }
      if (t < earliest) continue;
      const reasons: string[] = [];
      if (!e.marked) reasons.push("no marker");
      if (e.lost !== null && t >= e.lost) reasons.push("cut or expired");
      if (!clear) reasons.push("prior commitment at admission");
      if (t - lastVoice < settle) reasons.push("speech settle");
      if (r.wants.length || r.other.length) reasons.push("other wordless");
      if (r.prior !== null && t - r.prior < spacing) reasons.push("spacing");
      if (r.siren !== null) reasons.push("siren");
      if (r.events.length) reasons.push("happening");
      if (r.mouthBusy) reasons.push("mouth");
      let end = Math.min(w.tick, r.bodyDeadline, r.line ?? Infinity, r.step ?? Infinity, r.nudge ?? Infinity);
      if (end <= t) reasons.push("body or booking");
      for (const l of dialogue) {
        if (l.startTick < t && Math.min(l.cutTick ?? Infinity, l.endTick) > t) end = t;
        if (l.startTick >= t) end = Math.min(end, l.startTick);
      }
      for (const l of starts) if (l.tick >= t) end = Math.min(end, l.tick);
      if (end <= t) reasons.push("no observed headroom");
      for (const why of reasons) gate(why, t);
      if (!reasons.length) { possible.push([t, end - t]); best = Math.max(best, end - t); }
    }
    console.log(JSON.stringify({ edge: e, admit, earliest, admittedForObservation: !!clear && e.marked &&
      (e.lost === null || e.lost > admit), gates: Object.fromEntries(gates), changes, projectedStartAndTicks: possible,
      maxObservedTicks: w.tick < earliest ? null : best, truncated: w.tick < e.since + span - 1 }));
  }
  expect(inputs.map(i => i.what)).toEqual(["ante", "turn"]);
  expect(edges.filter(e => e.id !== "F1.12").map(e => e.id)).toEqual(["F1.43", "F1.07"]);
  expect(forbidden).toEqual([]);
  expect(targets.some(id => hasLineFile(w, id))).toBe(false);
}, 45_000);
