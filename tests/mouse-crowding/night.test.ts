import { beforeAll, expect, it } from "vitest";
import { readTheList } from "../../src/sound/testing/listread";
import { startNight } from "../../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../../src/capture/views";
import { config } from "../../src/core/config";
import type { HandSide, Thing, Vec3 } from "../../src/core/world";
import { clearances, underFelt } from "../../src/hands/bench";
import { HAND, handPoints } from "../../src/hands/skeleton";
import { reachOf } from "../../src/scenes/table/queries";
import { dist } from "../../src/hands/math";
import { SLEEVE, shoulderOf } from "../../src/hands/sleeve";
import { mouseHands, mouseKeys, type MouseDo } from "../../src/hands/sources/mouse";
import { moreOf } from "../../src/hands/system";
import { tablePort } from "../../src/hands/table-port";
import { CIGAR, cigarEndsOf } from "../../src/shop/cigar";

const ARM_M = SLEEVE.upperArmM + SLEEVE.forearmM;
const STEP_M = 0.055;
const seatHead: Vec3 = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const code = (what: MouseDo) => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const SIDES = ["left", "right"] as const;
beforeAll(async () => { await readTheList(); });

// Same look/lean/carry inputs as hands.mouse-cigar; observations never feed a pose into play.
const played = () => {
  const night = startNight({ preset: "night.later", seed: 1987, mode: "live", byHands: true, autoplay: false });
  const world = night.engine.world;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  // the page's own picture (src/capture/api.ts, startGame)
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  night.setSource(mouse);
  /** Every tick: the two wrists at their nearest, the largest step of a wrist. */
  const read = { apartLeast: Infinity, stepMost: 0, last: { left: null, right: null } as Record<HandSide, Vec3 | null> };
  const arm = (sd: HandSide): number => {
    const head = world.hands.head.p;
    const S = shoulderOf(sd, config);
    return dist(world.hands[sd].wrist.p, [S[0] + head[0] - seatHead[0], S[1] + head[1] - seatHead[1], S[2] + head[2] - seatHead[2]]);
  };
  let phase = "sit", target = "", held = "", last = "";
  const log: Record<string, number | string> = {};
  const watch = new Map<string, Vec3>();
  const payments: number[] = [];
  const moves: unknown[] = [];
  const mark = (label: string, id = "") => { phase = label; target = id; };
  const low = (name: string, gap: number) => {
    if (gap < Number(log[name] ?? Infinity)) {
      log[name] = gap;
      log[name + "@"] = phase + ":" + world.tick;
    }
  };
  const observe = () => {
    const w = world;
    if (w.hands.autoplay || w.hands.presses.length || w.shop.serve) log["wrong:input"] = w.tick;
    for (const e of w.game.happenings) {
      if (e.kind === "ante_paid" && e.seat === "You") payments.push(e.dollars);
      if (e.kind === "money_spent" || e.kind === "move_refused") log["wrong:" + e.kind] = w.tick;
    }
    moves.push(...w.hands.moves);
    if (phase !== "ante" && (moves.length || payments.length)) log["wrong:early"] = w.tick;
    const g = clearances(w);
    low("hands", g.hands); low("head", g.head); low("felt", -underFelt(w, { port: tablePort }));
    const ids = SIDES.map(s => w.hands[s].holds ?? "").join("/");
    if (last !== ids) { log[w.tick] = phase + ":" + ids; last = ids; }
    for (const sd of SIDES) {
      const h = w.hands[sd];
      low("arm", ARM_M - arm(sd));
      low(phase + ":" + sd, ARM_M - arm(sd));
      if (!h.tracked || h.holds && h.holds !== target && !(target === "new" && w.things.list.some(t => t.id === h.holds && t.kind === "cigar"))) log["wrong:" + phase] = ids;
      if (held && h.holds !== held && w.hands[sd === "left" ? "right" : "left"].holds !== held) log["lost:" + phase] = w.tick;
      const b = handPoints(sd, h.wrist, h.pinch, h.curl, moreOf(w)[sd].around ?? 0);
      if (phase === "sit" || phase === "waiting") continue;
      for (const t of w.things.list) {
        if (t.where !== "table") continue;
        const check = (p: Vec3, r: number) => {
          const gap = reachOf(t, p) - r;
          if (gap < 0) low(sd + ":" + t.id, gap);
        };
        check(b.wrist, HAND.wristRadius);
        for (const p of b.knuckles) check(p, HAND.knuckleRadius);
        for (const p of b.tips) check(p, HAND.tipRadius);
      }
    }
    for (const [id, p] of watch) {
      const t = w.things.list.find(t => t.id === id)!;
      if (t.data.byX !== undefined || t.data.byZ !== undefined) log["wrong:push:" + id] = w.tick;
      if (t.where !== "table" || dist(t.p,p) > 1e-6) {
        if (!log["first:" + id]) log["first:" + id] = JSON.stringify([w.tick,p,t.p,t.v,t.data.byX,t.data.byZ]);
        if (t.kind === "cigar" && t.where === "table" && phase === "release:cigar") low("settle:" + id, -dist(t.p,p));
        else low("shift:" + id, -dist(t.p,p));
      }
    }
  };
  const keep = (id: string) => { held = id; };
  const step = (k: number) => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      observe();
      for (const sd of SIDES) {
        const p = world.hands[sd].wrist.p;
        const was = read.last[sd];
        if (was) read.stepMost = Math.max(read.stepMost, dist(p, was));
        read.last[sd] = [p[0], p[1], p[2]];
      }
      read.apartLeast = Math.min(read.apartLeast, dist(world.hands.left.wrist.p, world.hands.right.wrist.p));
    }
  };
  let x = 0;
  let y = -0.2;
  const to = (sx: number, sy: number, ticks: number) => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((sx - x0) * i) / ticks;
      y = y0 + ((sy - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const on = (p: Readonly<Vec3>): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    return !!s && Math.abs(s[0]) < 0.85 && Math.abs(s[1]) < 0.85;
  };
  /** The pointer goes to where the place is in the picture, over `ticks`; false where the place is not in the picture. */
  const point = (p: Readonly<Vec3>, ticks: number): boolean => {
    const s = mouse.screenOf([p[0], p[1], p[2]]);
    if (!s || Math.abs(s[0]) > 1 || Math.abs(s[1]) > 1) return false;
    to(s[0], s[1], ticks);
    return true;
  };
  const key = (what: MouseDo, down: boolean) => mouse.push(world.tick, { type: "key", code: code(what), down });
  const tap = (what: MouseDo, after: number) => {
    key(what, true);
    step(2);
    key(what, false);
    step(after);
  };
  const down = () => mouse.push(world.tick, { type: "down" });
  const up = () => mouse.push(world.tick, { type: "up" });
  const looking = (): boolean => (mouse.save() as { s?: { looking?: boolean } }).s?.looking === true;
  /** One look: a drag on empty space, by `by` across and `dy` up the picture. */
  const look = (by: number, dy: number): boolean => {
    const ys = dy < 0 ? [0.95, 0.9, 0.8] : dy > 0 ? [0.0, 0.1, -0.1] : [0.9, 0.95, 0.8];
    const xs = [-by / 2 - 0.1, -by / 2, -by / 2 + 0.1];
    for (let k = 0; k < 3; k++) {
      to(xs[k]!, ys[k]!, 20);
      step(5);
      down();
      step(2);
      if (!looking()) {
        up();
        step(20);
        continue;
      }
      to(xs[k]! + by, ys[k]! + dy, 40);
      step(5);
      up();
      step(20);
      return true;
    }
    return false;
  };
  /** He looks until the place is in the picture; the looks it took. */
  const see = (p: Readonly<Vec3>): number => {
    let n = 0;
    while (n < 6 && !on(p)) {
      const s = mouse.screenOf([p[0], p[1], p[2]]);
      if (!s) break;
      if (!look(s[0] > 0.85 ? 0.75 : s[0] < -0.85 ? -0.75 : 0, s[1] < -0.85 ? -0.5 : s[1] > 0.85 ? 0.5 : 0)) break;
      n++;
    }
    return n;
  };
  /** The thing in the hand is carried to a place: straight there where it is in the picture, else left where it is (Tab), looked to, and followed again. */
  const bring = (p: Vec3) => {
    if (!on(p)) {
      tap("switch", 10);
      up();
      step(20);
      see(p);
      tap("switch", 10);
      down();
      step(10);
    }
    expect(point(p, 60), "the place is in the picture").toBe(true);
    step(60);
  };
  /** A press on a thing with a lean to it (E), held: the hand that has it after `ticks`, or null. */
  const take = (t: Thing, ticks = 150): HandSide | null => {
    see(t.p);
    expect(point(t.p, 24), `${t.kind} is in the picture`).toBe(true);
    step(10);
    key("lean", true);
    step(60);
    point(t.p, 10);
    step(5);
    down();
    step(ticks);
    return world.hands.right.holds === t.id ? "right" : world.hands.left.holds === t.id ? "left" : null;
  };
  const kinds = (k: string): Thing[] => world.things.list.filter((t) => t.kind === k && t.where !== "away");
  /** A held thing's middle as the hand holds it on this tick. */
  const inHand = (sd: HandSide): Vec3 => {
    const t = moreOf(world)[sd].thing!;
    return [t.p[0], t.p[1], t.p[2]];
  };
  const cigarNow = () => (world.shop as { cigar?: { thing: string; cut: boolean; lit: boolean; litTick: number | null; drawTick: number | null } } | undefined)?.cigar ?? null;
  step(120);
  return { mark, keep, watch, log, payments, moves, world, step, point, see, bring, take, key, tap, down, up, kinds, inHand, cigarNow, read };
};

for (const side of SIDES) it(side + ": take and lay, cut, return to chips", () => {
  const n = played(), w = n.world, y = tablePort.layout(w).feltY;
  const cutter = n.kinds("cigar_cutter")[0]!, box = n.kinds("cigar_box")[0]!;
  const glass = w.things.list.find(t => t.id === "glass.You")!;
  for (const t of [glass, box]) n.watch.set(t.id, [...t.p]);
  const lay = (t: Thing, x: number, z: number, sitBack = false) => {
    n.mark("carry:" + t.kind, t.id); n.keep(t.id);
    n.key("lean", false);
    if (sitBack) n.step(60);
    n.bring([x, y, z]);
    n.mark("release:" + t.kind, t.id); n.keep(""); n.up();
    const adjacent = w.things.list.filter(o => o.where === "table" && o.id !== t.id && o.asleep &&
      (o.owner === "You" || o.kind === "cigar_box" || o.kind === "cigar_cutter")).map(o => ({ o, p: [...o.p] as Vec3 }));
    for (let i = 0; i < 90; i++) {
      n.step(1);
      for (const {o, p} of adjacent) {
        if (o.where !== "table" || dist(o.p, p) > 1e-6) n.log["shift:adjacent:" + o.id] = w.tick;
      }
      if (!n.watch.has(t.id) && t.where === "table" && !w.hands.left.holds && !w.hands.right.holds) {
        n.watch.set(t.id, [...t.p]);
        n.log["drop" + w.tick] = JSON.stringify([t.id,t.p,w.hands.head.p,w.hands.left.wrist.p,w.hands.right.wrist.p]);
      }
    }
    expect(t.where).toBe("table");
    expect(n.watch.has(t.id)).toBe(true);
    if (t.kind === "cigar") {
      expect(t.asleep).toBe(true);
      n.watch.set(t.id, [...t.p]);
    }
  };
  const take = (t: Thing, sd: HandSide) => {
    n.mark("take:" + t.kind, t.id); n.watch.delete(t.id);
    expect(n.take(t), t.id).toBe(sd);
  };
  try {
    take(cutter, "right"); lay(cutter, 0, .4);
    n.mark("box", "new");
    const top: Vec3 = [box.p[0], box.p[1] + .025, box.p[2]];
    n.see(top); expect(n.point(top, 24)).toBe(true); n.step(10);
    expect(n.kinds("cigar")).toHaveLength(0); n.down();
    for (let i = 0; i < 300 && !w.hands.right.holds; i++) n.step(1);
    const cigar = n.kinds("cigar")[0]!;
    expect(w.hands.right.holds).toBe(cigar.id); n.keep(cigar.id); n.step(40);
    lay(cigar, .2, .35);
    if (side === "left") n.tap("switch", 20);
    take(cigar, side); lay(cigar, .2, .35);
    take(cutter, side); n.keep(cutter.id);
    n.mark("away", cutter.id); n.tap("tip", 40);
    expect(n.cigarNow()?.cut).toBe(false);
    n.mark("meet", cutter.id); n.see(cigar.p); expect(n.point(cigar.p, 40)).toBe(true); n.step(60);
    n.log.meet = JSON.stringify([n.inHand(side), cigarEndsOf(w, cigar)!.mouth,w.hands.head.p,w.hands.left.wrist.p,w.hands.right.wrist.p]);
    if (side === "left") {
      // The original left meet remains RED in the separate diagnostic.
      // At this distance on the resting right hand’s side a press
      // there must NOT cut. Move the cigar back and try from the left.
      expect(dist(n.inHand(side), cigarEndsOf(w, cigar)!.mouth)).toBeGreaterThan(CIGAR.cutReachM);
      n.tap("tip", 60); expect(n.cigarNow()?.cut).toBe(false);
      lay(cutter, .12, .39);
      take(cigar, side); lay(cigar, .075, .37, true);
      take(cutter, side); n.keep(cutter.id);
      n.mark("retry", cutter.id); n.bring([...cigar.p]);
      expect(w.hands.left.holds).toBe(cutter.id);
    }
    n.log.cutGap = dist(n.inHand(side), cigarEndsOf(w, cigar)!.mouth);
    expect(n.log.cutGap).toBeLessThanOrEqual(CIGAR.cutReachM);
    expect(n.cigarNow()?.cut).toBe(false);
    n.tap("tip", 60); expect(n.cigarNow()?.cut).toBe(true);
    lay(cutter, .12, .39);
    n.mark("waiting");
    for (let j = 0; j < 4800 && w.game.pending?.actor !== "You"; ++j) n.step(1);
    n.step(120);
    expect(w.game.pending).toEqual({ actor: "You", what: "ante" });
    n.mark("poker", "stack.You.14");
    const stack = w.things.list.find(t => t.id === "stack.You.14")!;
    n.see(stack.p); expect(n.point(stack.p, 28)).toBe(true); n.step(18);
    n.down(); n.step(90);
    expect(w.hands.left.holds ?? w.hands.right.holds).toBe(stack.id);
    n.keep(stack.id);
    for (const p of [[.115,y,.19],[-.04,y,.09]] as Vec3[]) {
      expect(n.point(p,28)).toBe(true); n.step(18);
    }
    n.mark("ante", stack.id); n.keep(""); n.up(); n.step(360);
    expect(n.moves).toEqual([{ do: "push_stacks", stacks: 1 }]);
    expect(n.payments).toEqual([10]);
    expect(w.game.view!.seats.You.dollars).toBe(190);
    expect(w.game.view!.potDollars).toBe(40);
    expect(n.read.stepMost).toBeLessThan(STEP_M);
    expect(n.log["settle:" + cigar.id] ?? 0).toBeGreaterThanOrEqual(-.005);
    expect(Object.keys(n.log).filter(k => /^(wrong|lost|shift):/.test(k))).toEqual([]);
    for (const k of ["hands", "head", "arm", "felt"]) expect(n.log[k], k).toBeGreaterThanOrEqual(-1e-6);
  } finally {
    console.log(JSON.stringify({ side, tick: w.tick, step: n.read.stepMost, apart: n.read.apartLeast, payments: n.payments, moves: n.moves, cash: w.game.view?.seats.You.dollars, pot: w.game.view?.potDollars, metricsM: n.log }));
  }
}, 120000);
