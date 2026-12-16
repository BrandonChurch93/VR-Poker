// Frozen on 56e29789c. Marking an entry built must never remove its test.
// A shop preset proves a response to a dispatched event, not the player's ability
// to make every hit. For ownership changes and guards, use the table's real objects.
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { noTurn, type Vec3, type World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { leftCashPoseAt } from "../src/scenes/men/cashhold";
import { bendAt, FOLD } from "../src/scenes/men/dip";
import { gestureAt } from "../src/scenes/men/gesture";
import { jacketReachShare } from "../src/scenes/men/jacketreach";
import { linePoseAt, type LinePose } from "../src/scenes/men/lineplay";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { directionFor, eyesOnly } from "../src/scenes/men/physicals";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { hold, makeThing, release } from "../src/scenes/table";
import { isPastTheLine, moneyOf } from "../src/scenes/table/money";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { PEANUT_REPLY, peanutsOf } from "../src/scenes/table/peanut";
import { halfOf } from "../src/scenes/table/things";
import { vinceHeldStill } from "../src/scenes/vince/still";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers().tickHz / clockNumbers().puppetStepHz;
const NIGHT = { preset: "night.later", seed: 1987, autoplay: false } as const;
type Man = "Donnie" | "Vince";
let seated: SeatedMen;

function draw(w: World, man: Man) {
  const shown = seated.men[man].drawAt(w, w.tick) as { order: string[]; now?: { name: string; step: number } };
  expect(shown.order).toContain("applyBody");
  expect(shown.order).toContain("applyFace");
  return shown;
}
// Independent expected identifiers, not a lookup in the implementation.
const routes: Record<string, string> = {
  "vince.act.A12.04": "A12.04",
  "vince.act.H1.14": "H1.14",
  "vince.answer.use.lighter.flame.vince": "C9.04",
  "donnie.answer.use.lighter.flame.donnie": "heat.donnie",
  "vince.answer.use.ball.hit.vince": "bounce.vince",
  "donnie.answer.use.ball.hit.donnie": "bounce.donnie",
  "vince.answer.use.quarters.hit.vince": "change.vince",
  "vince.answer.use.camera.shot.vince": "G3.15",
  "donnie.answer.use.camera.shot.donnie": "G3.16",
  "vince.answer.use.hairspray.spray.vince": "spray.vince",
  "donnie.answer.use.hairspray.spray.donnie": "G4.03",
  "vince.answer.use.hairspray.fire.vince": "G4.09",
  "donnie.answer.use.hairspray.fire.donnie": "G4.10",
  "vince.answer.use.firecrackers.single.vince": "pop.vince",
  "donnie.answer.use.firecrackers.single.donnie": "pop.donnie",
  "vince.answer.use.extinguisher.blast.vince": "G4.23",
  "donnie.answer.use.extinguisher.blast.donnie": "G4.24",
  "donnie.answer.use.clippers.mullet.donnie": "G5.03",
  "donnie.answer.use.clippers.mustache.donnie": "G5.05",
  "vince.answer.use.clippers.hair.vince": "G5.06",
  "vince.answer.use.clippers.skin.vince": "cheek.vince",
  "donnie.answer.use.clippers.skin.donnie": "cheek.donnie",
  "donnie.answer.use.tonic.grow.donnie": "G5.11",
  "vince.answer.use.tonic.grow.vince": "G5.12",
  "donnie.answer.use.tonic.nothing.donnie": "G5.16",
  "vince.answer.use.tonic.nothing.vince": "G5.17",
  "vince.answer.hands.slap.vince": "H1.02",
  "donnie.answer.hands.slap.donnie": "H1.03",
  "vince.answer.hands.fist.vince": "H1.05",
  "donnie.answer.hands.fist.donnie": "H1.06",
  "vince.answer.hands.pat.vince": "H1.08",
  "donnie.answer.hands.pat.donnie": "H1.09",
  "vince.answer.hands.drink.vince": "H1.11",
  "donnie.answer.hands.drink.donnie": "H1.12",
  "donnie.answer.hands.hair.donnie": "H1.13",
  "vince.answer.hands.hair.vince": "H1.14",
  "vince.answer.hands.jacket.vince": "C14.07",
  "vince.answer.hands.peanut.vince": "C6.10",
  "donnie.answer.hands.peanut.donnie": "C6.11",
  "vince.answer.hands.cards.vince": "cards.vince",
  "donnie.answer.hands.cards.donnie": "cards.donnie",
  "vince.answer.hands.cash.vince": "C10.05",
  "donnie.answer.hands.cash.donnie": "hands.cash.donnie",
  "vince.answer.hands.throw.vince": "brush.vince",
  "donnie.answer.hands.throw.donnie": "brush.donnie",
  "vince.answer.hands.cutter.vince": "away.vince",
  "donnie.answer.hands.cutter.donnie": "away.donnie",
  "vince.answer.hands.grab.toothpick.vince": "toothpick.vince",
  "donnie.answer.hands.grab.chain.donnie": "H1.17",
  "vince.answer.hands.grab.glass.vince": "glass.vince",
  "donnie.answer.hands.grab.glass.donnie": "glass.donnie",
  "vince.answer.hands.grab.cards.vince": "B8.01",
  "donnie.answer.hands.grab.cards.donnie": "B8.06",
  "vince.answer.hands.grab.money.vince": "B9.07",
  "donnie.answer.hands.grab.money.donnie": "B9.11",
  "vince.answer.temper.vince.2": "H2.04",
  "donnie.answer.temper.donnie.2": "H2.06",
};

function atTable(man: Man, event: string, lead = 30) {
  const grab = /^hands\.grab\.(cards|money|glass)\./.exec(event)?.[1];
  const cash = event.startsWith("hands.cash.");
  if (!grab && !cash) return startNight({ ...NIGHT, gag: event });
  const n = startNight(NIGHT);
  const w = n.engine.world;
  const hands = scriptedHands(config, tablePort, n.engine.ctx.random);
  n.setSource(hands);
  n.engine.step(lead);
  if (cash) {
    const [x, , z] = tablePort.layout(w).menEyes[man];
    hands.add([{ do: "take", hand: "left", thing: "stack.You.14" },
      { do: "toss", hand: "left", toward: [x, z] }, { do: "rest", hand: "left" }]);
    return n;
  }
  if (grab === "cards") {
    w.hands.autoplay = true;
    for (let i = 0; i < 3000; ++i) {
      const dealt = w.things.list.filter(t => t.kind === "card" && t.owner !== null && t.where !== "away");
      if (dealt.length >= 20 && dealt.every(c => c.where === "table" && c.asleep)) break;
      n.engine.step(1);
    }
    w.hands.autoplay = false;
  }
  const candidates = grab === "money" ? moneyOf(w.things, man)
    .filter(t => t.kind === "stack" && !isPastTheLine([t.p[0], t.p[2]]))
    .sort((a,b) => b.p[1] - a.p[1] || a.id.localeCompare(b.id)) :
    w.things.list.filter(t => grab === "cards" ?
      t.kind === "card" && t.owner === man && t.where === "table" && t.asleep : t.id === "glass." + man);
  if (grab === "cards") expect(candidates).toHaveLength(5);
  const thing = candidates[grab === "cards" ? 2 : 0]!;
  expect(thing, event).toBeDefined();
  hands.add([{ do: "take", hand: "left", thing: thing.id }, { do: "rest", hand: "left" }]);
  return n;
}

const eyeTargets: Record<string, string[]> = {
  "H1.08": ["your-hand", "You"], "G4.03": ["You", "show-left"],
  "G5.06": ["show-right"], "H1.14": ["cards"],
};
const stillLines = new Set(["G4.09", "G4.23", "H1.02", "H1.11"]);
const twoHands = new Set(["G3.16", "G4.24", "G5.03", "G5.05", "G5.11", "H1.13"]);

function fullPose(p: LinePose | null, id: string) {
  expect(p?.id).toBe(id);
  expect(!!p!.L).toBe(twoHands.has(id));
  for (const arm of [p!.R, p!.L]) if (arm) {
    expect([...arm.at, ...arm.along, arm.share].every(Number.isFinite)).toBe(true);
    expect(arm.share).toBeGreaterThan(0);
    expect(Math.hypot(...arm.along)).toBeGreaterThan(0);
  }
}

function answer(man: Man, event: string, id: string, lead = 30) {
  const { engine } = atTable(man, event, lead);
  const w = engine.world, s = w.men[man];
  const still = stillLines.has(id), cash = event.startsWith("hands.cash."), duck = id === "H1.06";
  if (!still && !cash && !duck && id !== "H1.05") expect(directionFor(event)).toBe(id);
  let receipt = -1, stamp = -1, first = -1, peak = -1, home = -1, said = -1, end = -1;
  let last = "", away = false, back = false, spends = 0, held = false, hit = false;
  let contacts = 0, withAnte = 0;
  const targets: string[] = [];
  for (let i = 0; i < 2600; ++i) {
    engine.step(1);
    const tick = w.tick;
    for (const h of w.game.happenings) {
      if (h.kind === "thing_done" && h.name === event && h.man === man && receipt < 0) {
        receipt = tick;
        stamp = h.happenedTick ?? h.tick;
        last = s.action + "@" + s.actionSince;
      }
      if (cash && h.kind === "money_spent") {
        expect([h.to, h.stacks]).toEqual([man, 1]);
        ++spends;
      }
    }
    if (cash && w.things.happened.some(h => h.id === "stack.You.14" && h.what === "hit" && h.on === man)) hit = true;
    if (receipt < 0) continue;
    const row = w.talk.started.find(l => l.lineId === id && l.speaker === man);
    if (row) { said = tick; end = row.endTick; }
    if (still) {
      if (end > 0 && tick >= end) { home = tick; break; }
      if (!held && vinceHeldStill(w, tick)) {
        held = true;
        expect(draw(w, man).order).not.toContain("line");
      }
      const action = s.action + "@" + s.actionSince;
      if (action !== last) expect(ACTIONS[s.action]?.kind === "game" || s.action === "idle", action).toBe(true);
      last = action;
      if (s.gesture?.event === event) throw new Error("unwanted gesture at " + tick);
      continue;
    }
    const g = gestureAt(s, tick, k);
    const p = cash ? leftCashPoseAt(w, man, tick, k) : null;
    const active = cash ? p?.id === id : duck ? s.dip?.id === id && s.dip.since != null : g?.id === id;
    if (!active) {
      if (first >= 0 && home < 0) {
        home = tick;
        expect(linePoseAt(w, man, tick, k)?.id).not.toBe(id);
        if (duck) expect(bendAt(s, tick, k)).toBe(0);
      }
      if (home >= 0 && ((id !== "H1.14" && id !== "C10.05") || said >= 0)) break;
      continue;
    }
    if (first < 0) {
      first = tick;
      if (!duck && !cash && id !== "H1.05") {
        expect(s.gesture?.event).toBe(event);
        expect(s.gesture?.cue).toBe(stamp);
      }
    }
    if (s.lookAt && targets.at(-1) !== s.lookAt) targets.push(s.lookAt);
    const share = cash ? p!.R.share : duck ? bendAt(s, tick, k) / FOLD : g!.share;
    if (cash && (tick - first) % k === 0) {
      const { order } = draw(w, man);
      expect(order).toContain("cash");
      expect(order).not.toContain("line");
      if (s.action === "ante" && order.includes("reach")) ++withAnte;
      if (share === 1) {
        const stack = w.things.list.find(t => t.id === "stack.You.14")!;
        expect([stack.owner, stack.data.keptBy]).toEqual([man, man]);
        const tip = seated.men[man].root.getObjectByName("index_3_L")!.getWorldPosition(new Vector3());
        const top = new Vector3(stack.p[0], stack.p[1] + halfOf(stack), stack.p[2]);
        expect(tip.distanceTo(top), man + " index at " + tick).toBeLessThan(0.001);
        ++contacts;
      }
    }
    if (share > 0 && share < 1) {
      if (peak < 0) away = true;
      else back = true;
    }
    if (share !== 1 || peak >= 0) continue;
    peak = tick;
    const { order } = draw(w, man);
    if (duck) {
      expect(bendAt(s, tick, k)).toBeCloseTo(-1.704, 6);
      expect(order).toContain("dip");
    } else if (eyesOnly(id)) expect(linePoseAt(w, man, tick, k)).toBeNull();
    else if (cash) fullPose(p, id);
    else {
      fullPose(linePoseAt(w, man, tick, k), id);
      expect(order, event + " at " + tick).toContain("line");
    }
  }
  const ticks = JSON.stringify({ event, id, stamp, receipt, first, peak, home, said, end, contacts, withAnte });
  expect(receipt, ticks).toBeGreaterThan(0);
  expect(stamp, ticks).toBeGreaterThanOrEqual(0);
  if (still) {
    expect(held, ticks).toBe(true);
    expect(said, ticks).toBeGreaterThanOrEqual(receipt);
    expect(home, ticks).toBeGreaterThan(said);
    expect(home, ticks).toBe(end);
  } else {
    expect(first, ticks).toBeGreaterThanOrEqual(stamp);
    expect(peak, ticks).toBeGreaterThan(first);
    expect(home, ticks).toBeGreaterThan(peak);
    expect([away, back], ticks).toEqual([true, true]);
    if (eyeTargets[id]) expect(targets, ticks).toEqual(eyeTargets[id]);
    if (id === "H1.14" || id === "C10.05") expect(said, ticks).toBeGreaterThanOrEqual(receipt);
    if (cash) {
      expect([hit, spends], ticks).toEqual([true, 1]);
      expect(contacts, ticks).toBeGreaterThan(10);
      if (lead === 30) expect(withAnte, ticks).toBeGreaterThan(0);
    }
  }
  console.log("MEASURED response", ticks);
}

describe("Two acts and 55 answers at the table", () => {
  beforeAll(async () => {
    await readTheList();
    // Registers the same hand givers as the page. Without them a test sees
    // the world flight only and can never prove the stack rides his palm.
    seated = await seatThree("rough");
  }, 90_000);
  afterAll(() => seated?.leave());
  it("keeps all 57 IDs even after the parts register changes", () => {
    expect(Object.keys(routes)).toHaveLength(57);
    expect(Object.keys(routes).filter(id => id.includes(".answer."))).toHaveLength(55);
    expect(routes["vince.act.H1.14"]).toBe(routes["vince.answer.hands.hair.vince"]);
    expect(routes["vince.answer.hands.peanut.vince"]).toBe("C6.10");
    expect(routes["donnie.answer.hands.peanut.donnie"]).toBe("C6.11");
  });
  // The separate peanut tests below follow the actual thrown object. The
  // H1.14 test requires BOTH the timed stroke and the spoken act.
  for (const [part, id] of Object.entries(routes)) {
    if (part.includes(".act.") || part.includes(".hands.peanut.")) continue;
    const event = part.split(".answer.")[1]!;
    it(part + " -> " + id, () => answer(part.startsWith("vince.") ? "Vince" : "Donnie", event, id), 60_000);
  }
  it("Donnie also catches money thrown during the later opening", () =>
    answer("Donnie", "hands.cash.donnie", "hands.cash.donnie", 560), 60_000);
  it("Vince also catches money after his own ante", () =>
    answer("Vince", "hands.cash.vince", "C10.05", 560), 60_000);

  it("vince.act.A12.04 comes from the first real top up, with the money carried out of his jacket", () => {
    const { engine } = startNight({ preset: "night.first", seed: 1987, autoplay: true });
    const w: World = engine.world;
    let paid = -1, spoke = -1, began = -1, touched = -1, released = -1, finished = -1;
    const clip = "vince.action.top-up-his-money.1";
    for (let i = 0; i < 140_000 && !w.game.over; ++i) {
      engine.step(1);
      if (paid < 0) {
        const event = w.game.happenings.find(e => e.kind === "man_tops_up" && e.man === "Vince");
        if (!event || event.kind !== "man_tops_up") continue;
        expect(event.firstTonight).toBe(true);
        paid = w.tick;
      }
      const s = w.men.Vince;
      if (w.talk.started.some(l => l.lineId === routes["vince.act.A12.04"] && l.speaker === "Vince")) spoke = w.tick;
      if (s.action === "top up") {
        began = s.actionSince;
        const step = (w.tick - began) / k;
        if (step === 9) {
          const shown = draw(w, "Vince");
          expect([shown.now?.name, shown.now?.step]).toEqual([clip, step]);
          expect(shown.order).toContain("reach");
          const wad = w.things.list.filter(t => t.kind === "stack" && t.data.mvSeat === "Vince" &&
            Number(t.data.mvFirst) >= paid && t.data.mvKind === "top_up");
          expect(wad.length).toBeGreaterThan(0);
          expect(wad.every(t => drawnOnMove(w, t, w.tick)?.part === "rides")).toBe(true);
          expect(jacketReachShare(clip, step)).toBe(1);
          touched = w.tick;
        }
        if (step === 13 && jacketReachShare(clip, step) === 0) released = w.tick;
      } else if (began >= 0) { finished = w.tick; break; }
      if (w.tick - paid > 180) break;
    }
    expect(paid).toBeGreaterThan(0);
    expect(began).toBeGreaterThanOrEqual(paid);
    expect(spoke).toBeGreaterThanOrEqual(began);
    expect(spoke).toBeLessThan(finished);
    expect(touched).toBeGreaterThan(began);
    expect(released).toBeGreaterThan(touched);
    expect(finished).toBeGreaterThan(released);
    console.log("MEASURED A12.04", { paid, spoke, began, touched, released, finished });
  }, 240_000);

  it("B8615 real peanut release into Donnie proves C6.11 body/played return throw to the felt", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const e = night.engine;
    e.step(300);

    const w = e.world;
    const { p: eye } = w.hands.head;
    const from: Vec3 = [eye[0] * 0.5, eye[1] - 0.2, eye[2] - 0.35];
    const to = w.men.Donnie.headDrawn!.p;
    const T = 0.35;
    const v: Vec3 = [(to[0] - from[0]) / T, (to[1] - from[1]) / T + (9.81 * T) / 2, (to[2] - from[2]) / T];
    const nut = makeThing(w.things, "peanut", from, { owner: "You" });
    expect(hold(w.things, nut.id, "right", { p: from, q: noTurn() })).toBeTruthy();
    release(w.things, nut.id, v);
    w.hands.more.right.lastHeld = nut.id;
    w.hands.more.right.letGoAt = w.tick;

    const totalTicks = 48 + (PEANUT_REPLY.Donnie + PEANUT_REPLY.recover) * 4;
    let hitTick = -1;
    let landing: { tick: number; at: Vec3 } | null = null;
    let c611First = -1;
    let c611Last = -1;
    let c611Steps = 0;
    let c611PeakShare = 0;
    let air = 0;
    let caught = 0;

    for (let i = 0; i < totalTicks; i++) {
      const tick = e.world.tick;
      e.step(1);
      const now = e.world;
      if (nut.where === "man") caught++;
      if (caught && nut.where === "air") air++;
      const pose = linePoseAt(now, "Donnie", now.tick, k);
      if (pose?.id === "C6.11" && pose.R && pose.R.share > 0) {
        if (c611First < 0) c611First = now.tick;
        c611Last = now.tick;
        c611Steps++;
        if (pose.R.share > c611PeakShare) c611PeakShare = pose.R.share;
      }
      for (const h of now.things.happened) {
        if (h.id !== nut.id) continue;
        if (h.what === "hit" && h.on === "Donnie" && hitTick < 0) hitTick = tick;
        if (h.what === "landed" && h.on === "felt" && hitTick >= 0 && !landing) landing = { tick, at: h.at };
      }
    }

    expect(hitTick).toBeGreaterThanOrEqual(0);
    expect(caught).toBeGreaterThan(20);
    expect(air).toBeGreaterThan(15);
    expect(c611First).toBeGreaterThanOrEqual(hitTick);
    expect(c611Steps).toBeGreaterThan(20);
    expect(c611PeakShare).toBeGreaterThan(0.9);
    expect(linePoseAt(e.world, "Donnie", e.world.tick, k)).toBeNull();
    expect(landing).not.toBeNull();
    expect(landing!.at[2]).toBeGreaterThan(0.25);
    expect(landing!.at[2]).toBeLessThan(0.4);
    expect(Math.abs(landing!.at[0])).toBeLessThan(0.1);
    expect(peanutsOf(e.world.things).map((t) => t.id)).toEqual([nut.id]);

    console.log(
      `MEASURED B8615 Donnie peanut body/played: hit=${hitTick} C6.11=${c611First}..${c611Last} ticks=${c611Steps} peakShare=${c611PeakShare.toFixed(3)} air=${air} landTick=${landing!.tick} landAt=[${landing!.at.map((n) => n.toFixed(3)).join(",")}]`,
    );
  });

  it("B8615 three real peanut releases into Vince prove 3rd catch/eat C6.10 at the body/played level", () => {
    const night = startNight({ preset: "night.later", seed: 1987 });
    const e = night.engine;
    e.step(300);

    const tossAtVince = (ticks: number) => {
      const w = e.world;
      const { p: eye } = w.hands.head;
      const from: Vec3 = [eye[0] * 0.5, eye[1] - 0.2, eye[2] - 0.35];
      const to = w.men.Vince.headDrawn!.p;
      const T = 0.35;
      const v: Vec3 = [(to[0] - from[0]) / T, (to[1] - from[1]) / T + (9.81 * T) / 2, (to[2] - from[2]) / T];
      const nut = makeThing(w.things, "peanut", from, { owner: "You" });
      expect(hold(w.things, nut.id, "right", { p: from, q: noTurn() })).toBeTruthy();
      release(w.things, nut.id, v);
      w.hands.more.right.lastHeld = nut.id;
      w.hands.more.right.letGoAt = w.tick;

      const s0 = w.sound.events.length;
      let hitTick = -1;
      let eatenTick = -1;
      let caught = 0;
      let c610First = -1;
      let c610Last = -1;
      let c610Steps = 0;
      let c610PeakShare = 0;

      for (let i = 0; i < ticks; i++) {
        const tick = e.world.tick;
        e.step(1);
        const now = e.world;
        if (nut.where === "man") caught++;
        const pose = linePoseAt(now, "Vince", now.tick, k);
        if (pose?.id === "C6.10" && pose.R && pose.R.share > 0) {
          if (c610First < 0) c610First = now.tick;
          c610Last = now.tick;
          c610Steps++;
          if (pose.R.share > c610PeakShare) c610PeakShare = pose.R.share;
        }
        for (const h of now.things.happened) {
          if (h.id !== nut.id) continue;
          if (h.what === "hit" && h.on === "Vince" && hitTick < 0) hitTick = tick;
          if (h.what === "eaten" && h.on === "Vince" && eatenTick < 0) eatenTick = tick;
        }
      }
      const crunch = e.world.sound.events.slice(s0).filter((s) => s.id === "peanut.crunch" && s.action === "play");
      return { nut, hitTick, eatenTick, caught, c610First, c610Last, c610Steps, c610PeakShare, crunchCount: crunch.length };
    };

    const first = tossAtVince(116);
    const second = tossAtVince(116);
    const third = tossAtVince(48 + (PEANUT_REPLY.Vince + PEANUT_REPLY.recover) * 4);

    expect(first.hitTick).toBeGreaterThanOrEqual(0);
    expect(second.hitTick).toBeGreaterThan(first.hitTick);
    expect(third.hitTick).toBeGreaterThan(second.hitTick);
    expect([first.caught, second.caught]).toEqual([0, 0]);
    expect([first.c610Steps, second.c610Steps]).toEqual([0, 0]);

    expect(third.caught).toBeGreaterThan(20);
    expect(third.c610First).toBeGreaterThanOrEqual(third.hitTick);
    expect(third.c610Steps).toBeGreaterThan(20);
    expect(third.c610PeakShare).toBeGreaterThan(0.9);
    expect(linePoseAt(e.world, "Vince", e.world.tick, k)).toBeNull();
    expect(third.eatenTick).toBeGreaterThan(third.hitTick);
    expect(third.nut.where).toBe("away");
    expect(third.crunchCount).toBe(1);

    console.log(
      `MEASURED B8615 Vince peanut body/played: hits=[${first.hitTick},${second.hitTick},${third.hitTick}] C6.10=${third.c610First}..${third.c610Last} ticks=${third.c610Steps} peakShare=${third.c610PeakShare.toFixed(3)} eaten=${third.eatenTick}`,
    );
  });
});
