// THE CARDS OF AN EXCHANGE: THE HAND THAT GIVES EACH ONE AGAINST THE SEAT IT REALLY GOES TO, AND ITS ARRIVAL (the
// lead's B8467 and B8471, Dec 16, 2026: "check whether the real exchange deal destinations match Sal's draw variants
// 1, 2, 3 in his file"; "restore your small reading as an independent regression for correct hand stamps vs actual
// destination and arrival").
//
// What it reads: a night played by the engine alone (startNight, autoplay, the sound's list read) with the three men
// seated as on the page (seatThree, rough; Sal's own giver registered). For every card the table stamps to the
// dealer's hand as dealt (`mvKind` "deal") inside "deal the draw" or "dealer draws":
//   1. THE STAMP. His action and variant as stamped; the performance that plays for them (the men's `playedFor`);
//      the tick his hand lets the card go (the giver's steps, `stepsOnMove`); and the card leave of that performance
//      in his file (record.seated.film.json, `cardLeaves`) at that step: which seat the file says that leave is to.
//   2. THE DESTINATION. The seat whose row the card comes to lie in (the thing's own `seat` and `spot` at rest), and
//      where (the way's landing, `toX`, `toZ`).
//   3. THE ARRIVAL. The tick it is first drawn off his hand, the tick it lies at rest, and at the let go: where his
//      two holds are (the built man drawn at the tick the game draws him), the way his right hold points from his
//      left, and how far off that the landing place is.
// What it holds (asserted):
//   a. every such card has a hand's steps, none goes alone, and the performance has a leave at its let go;
//   b. that leave is to the seat the card really goes to (RED on d2e14ac8b8 with the men's 00212607b1: seed 11, 62
//      cards, see the print; MEASURED before by a scratch of this reading on seeds 1987 and 11: 37 of 144 the same,
//      Vince 0 of 39, Sal 0 of 34; every action is one seat with 1 to 3 cards and variant 0, number 1, plays);
//   c. it comes to rest in that seat's row (or that seat takes it up from its way: printed apart), and is not
//      drawn off his hand before the let go (RED too: his action ends before the leaves of the second and third
//      card, and the table lets a card go when his action ends).
// Printed, not asserted: the angles and distances of 3 (no bar is made up here for them).
// What it does not show: the look of anything; a night played by a person's hands; the film tier.
// Ticks are counted; nothing waits on wall time. Env: SEED (11), MOST_TICKS (41000), PRESET (night.first), SAY_MOST
// (rows printed, 12). MEASURED in Node; nothing here is read in a headset (Headset: UNKNOWN).
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import type { Thing, Vec3, World } from "../src/core/world";
import { config } from "../src/core/config";
import { seatThree, type SeatedMen } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { performanceAt, playedFor } from "../src/scenes/sal/built/played";
import record from "../src/scenes/sal/built/record.seated.film.json";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 1_500_000 });
type Leave = { card: number; step: number; node: string; to: string; pose: string };
type Perf = { name: string; steps: number; cardLeaves?: Leave[] };
const PERFS = ((record as unknown as { actions?: { performances?: Perf[] } }).actions?.performances ?? []).filter((p) => p && typeof p.name === "string");
const NAMES = new Set(PERFS.map((p) => p.name));
const ACTIONS = new Set(["deal the draw", "dealer draws"]);
const deg = (r: number) => (r * 180) / Math.PI;
/** 0 = to the player (+z), + = to Donnie (+x). */
const bearing = (from: readonly number[], to: readonly number[]) => deg(Math.atan2(to[0]! - from[0]!, to[2]! - from[2]!));
const wrap = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;
const mm = (a: readonly number[]) => `(${a.map((x) => (x * 1000).toFixed(0)).join(", ")})`;

type Row = {
  id: string; sent: number; action: string; variant: number; nth: number; of: number; plays: string | null;
  steps: "none" | "alone" | "hand"; since: number; letGo: number; leave: Leave | null; leaveStep: number;
  to: Vec3 | null; from: Vec3; left: number; rest: number; seat: string | null; spot: string | null;
  holdR: Vec3 | null; holdL: Vec3 | null; aim: number; off: number; holdToLanding: number; until: number; cut: number | null;
};

describe("the cards of an exchange: the hand's leave against the seat the card goes to", () => {
  it(`${process.env.PRESET ?? "night.first"}, seed ${process.env.SEED ?? 11}`, async () => {
    const seed = Number(process.env.SEED ?? 11);
    const MOST = Number(process.env.MOST_TICKS ?? 41000);
    const SAY = Number(process.env.SAY_MOST ?? 12);
    await readTheList();
    const seated: SeatedMen = await seatThree("rough");
    const offSal = registerSalHandSteps(seated.men.Sal as never, config);
    const k = Math.max(1, Math.round(config.clock.tickHz / (config.clock as { puppetStepHz?: number }).puppetStepHz!));
    const engine = startNight({ preset: process.env.PRESET ?? "night.first", seed, mode: "capture", autoplay: true } as never).engine;
    const world = engine.world as World;
    const rows = new Map<string, Row>();
    const v = new THREE.Vector3();
    const nodeAt = (name: string): Vec3 | null => {
      const o = seated.men.Sal.root.getObjectByName(name);
      if (!o) return null;
      o.getWorldPosition(v);
      return [v.x, v.y, v.z];
    };
    let scopeEnd = -1;
    for (let n = 0; ; n++) {
      if (scopeEnd < 0 && (n >= MOST || (world.game as { over?: boolean }).over === true)) scopeEnd = world.tick;
      // The tail: the cards stamped in the run are followed to their rest (400 ticks at most); none is left out.
      if (scopeEnd >= 0 && (![...rows.values()].some((r) => r.rest < 0) || world.tick >= scopeEnd + 400)) break;
      engine.step(1);
      const tick = world.tick - 1;
      // The tick the game draws the world it has after a step (the frame's tick).
      const shown = world.tick;
      const list = world.things.list as Thing[];
      for (const t of list) {
        if (!t || t.kind !== "card" || !t.data) continue;
        if (t.data.mvSeat !== "Sal" || t.data.mvKind !== "deal" || typeof t.data.mvFirst !== "number" || typeof t.data.mvKnown !== "number") continue;
        if (!ACTIONS.has(String(t.data.mvAction))) continue;
        const key = `${t.id}@${String(t.data.mvFirst)}`;
        if (rows.has(key) || (scopeEnd >= 0 && tick > scopeEnd)) continue;
        const action = String(t.data.mvAction), variant = Number(t.data.mvVariant);
        rows.set(key, {
          id: t.id, sent: tick, action, variant, nth: Number(t.data.mvNth), of: Number(t.data.mvOf), plays: playedFor(action, variant, NAMES).name,
          steps: "none", since: Number(t.data.mvSince), letGo: -1, leave: null, leaveStep: -1,
          to: null, from: [Number(t.data.mvFx), Number(t.data.mvFy), Number(t.data.mvFz)], left: -1, rest: -1, seat: null, spot: null,
          holdR: null, holdL: null, aim: NaN, off: NaN, holdToLanding: NaN, until: Number(t.data.mvUntil), cut: null,
        });
      }
      for (const [key, r] of rows) {
        if (r.rest >= 0) continue;
        const t = list.find((x) => x && x.id === r.id);
        if (!t || `${t.id}@${String(t.data.mvFirst)}` !== key || tick > r.sent + 400) {
          r.rest = shown;
          if (t) { r.seat = typeof t.data.seat === "string" ? t.data.seat : null; r.spot = typeof t.data.spot === "string" ? t.data.spot : null; }
          continue;
        }
        const sm = stepsOnMove(list, t);
        const d = drawnOnMove(world, t, shown);
        if (typeof t.data.mvCut === "number") r.cut = t.data.mvCut;
        if (sm) {
          r.steps = sm.alone ? "alone" : "hand";
          if (!sm.alone) {
            r.letGo = sm.steps.letGo;
            r.to = [sm.move.to[0], sm.move.to[1], sm.move.to[2]];
            if (shown === r.letGo) {
              // Read the live pose on this very tick. A source-file key is
              // not a game beat: the game asks for one seat at a time.
              const pose = performanceAt(world.men.Sal, shown, k, NAMES);
              r.leaveStep = pose.step;
              const perf = PERFS.find((p) => p.name === pose.name);
              r.leave = pose.as === "PLAYS" && pose.name === r.plays && world.men.Sal.actionSince === r.since
                ? perf?.cardLeaves?.find((l) => l.step === pose.step && l.node === "sal_hold_R") ?? null : null;
              seated.men.Sal.drawAt(world, shown);
              seated.men.Sal.root.updateMatrixWorld(true);
              r.holdR = nodeAt("sal_hold_R");
              r.holdL = nodeAt("sal_hold_L");
              if (r.holdR && r.holdL && r.to) {
                r.aim = bearing(r.holdL, r.holdR);
                r.off = wrap(bearing(r.holdL, r.to) - r.aim);
                r.holdToLanding = Math.hypot(r.to[0] - r.holdR[0], r.to[2] - r.holdR[2]) * 1000;
              }
            }
          }
        }
        // Drawn off his hand: shown, and going its own way (not standing where it lay, not riding in his hold).
        if (r.left < 0 && d && !d.hidden && (d.part === "goes" || d.part === "landed")) r.left = shown;
        const lies = t.where === "table" && t.data.path !== true && t.heldBy === null && tick > r.sent + 1;
        if (lies && (!sm || sm.alone || (shown > sm.steps.letGo && (!d || d.part === "landed")))) {
          r.rest = shown;
          r.seat = typeof t.data.seat === "string" ? t.data.seat : null;
          r.spot = typeof t.data.spot === "string" ? t.data.spot : null;
        }
      }
    }
    offSal();
    seated.leave();

    const all = [...rows.values()];
    const say = (r: Row) =>
      `${r.id} sent ${r.sent} "${r.action}" variant ${r.variant}, card ${r.nth + 1} of ${r.of}: plays ${String(r.plays)}; steps ${r.steps}, let go ${r.letGo < 0 ? "-" : `+${r.letGo - r.sent}`} (step ${r.leaveStep.toFixed(2)}); the file's leave there ${r.leave ? `card ${r.leave.card} (${r.leave.pose}) to ${r.leave.to}` : "none"}; his action ends +${r.until - r.sent}${r.cut === null ? "" : `, cut +${r.cut - r.sent}`}; it goes to ${String(r.seat)} (${String(r.spot)}), landing ${r.to ? mm([r.to[0], r.to[2]]) : "-"}; drawn off his hand ${r.left < 0 ? "-" : `+${r.left - r.sent}`}, at rest +${r.rest - r.sent}; at the let go hold R ${r.holdR ? mm(r.holdR) : "-"}, hold L ${r.holdL ? mm(r.holdL) : "-"}, R points from L at ${r.aim.toFixed(0)} deg, the landing is off that by ${r.off.toFixed(0)} deg, ${r.holdToLanding.toFixed(0)} mm from hold R`;
    console.log(`DRAWTO seed ${seed}: the run to tick ${scopeEnd}, its tail to tick ${world.tick}: cards of an exchange stamped to the dealer's hand ${all.length}`);
    const groups = new Map<string, { n: number; same: number }>();
    for (const r of all) {
      const g = `"${r.action}" to ${String(r.seat)}, card ${r.nth + 1} of ${r.of}: variant ${r.variant} plays ${String(r.plays)}, the file's leave to ${r.leave ? r.leave.to : "none"}`;
      const o = groups.get(g) ?? { n: 0, same: 0 };
      o.n++;
      if (r.leave && r.leave.to === r.seat) o.same++;
      groups.set(g, o);
    }
    for (const [g, o] of [...groups].sort()) console.log(`DRAWTO ${o.n} x ${g}: ${o.same === o.n ? "SAME" : o.same === 0 ? "OTHER" : `SAME ${o.same}, OTHER ${o.n - o.same}`}`);
    const other = all.filter((r) => !r.leave || r.leave.to !== r.seat);
    console.log(`DRAWTO cards whose hand's leave is to the seat the card goes to: ${all.length - other.length} of ${all.length}; by seat: ${["Donnie", "You", "Vince", "Sal"].map((s) => `${s} ${all.filter((r) => r.seat === s && r.leave?.to === s).length} of ${all.filter((r) => r.seat === s).length}`).join(", ")}`);
    const offs = all.filter((r) => Number.isFinite(r.off));
    for (const s of ["Donnie", "You", "Vince", "Sal"]) {
      const mine = offs.filter((r) => r.seat === s);
      if (mine.length) console.log(`DRAWTO at the let go, cards to ${s} (${mine.length}): the landing is off the way R points from L by ${Math.min(...mine.map((r) => Math.abs(r.off))).toFixed(0)} to ${Math.max(...mine.map((r) => Math.abs(r.off))).toFixed(0)} deg; from hold R to the landing ${Math.min(...mine.map((r) => r.holdToLanding)).toFixed(0)} to ${Math.max(...mine.map((r) => r.holdToLanding)).toFixed(0)} mm`);
    }
    for (const r of other.slice(0, SAY)) console.log(`DRAWTO OTHER ${say(r)}`);
    for (const r of all.filter((x) => !other.includes(x)).slice(0, Math.min(SAY, 4))) console.log(`DRAWTO SAME ${say(r)}`);
    const early = all.filter((r) => r.steps === "hand" && r.left >= 0 && r.left < r.letGo);
    for (const r of early.slice(0, Math.min(SAY, 4))) console.log(`DRAWTO EARLY ${say(r)}`);
    // One the seat took up from its way (his row went up into his fan while the card was in the air) never lay in the
    // row: it is with the seat it was for all the same. Printed apart.
    const takenUp = all.filter((r) => r.spot === "fan" && r.seat !== null);
    for (const r of takenUp.slice(0, SAY)) console.log(`DRAWTO TAKEN UP FROM ITS WAY, never lay in the row: ${say(r)}`);
    const astray = all.filter((r) => (r.spot !== "row" && r.spot !== "fan") || r.seat === null);
    for (const r of astray.slice(0, SAY)) console.log(`DRAWTO NOT WITH A SEAT ${say(r)}`);
    const cut = all.filter((r) => r.cut !== null);
    console.log(`DRAWTO his action: lasts ${[...new Set(all.map((r) => `${r.until - r.since} ticks ("${r.action}", ${r.of} cards)`))].join(", ")}; cards let go after it ends: ${all.filter((r) => r.letGo >= r.until).length} of ${all.length}; cards drawn off his hand before the let go: ${early.length}; cards with a cut stamped: ${cut.length}`);

    expect(all.length, "cards of an exchange stamped to the dealer's hand").toBeGreaterThan(0);
    expect.soft(all.filter((r) => r.letGo >= r.until || r.left < 0).map(say), "no release in the action window").toEqual([]);
    // Each is asked on its own (soft), so that one red does not hide the others.
    // a. A hand's steps for every one, and a leave of the performance at its let go.
    expect.soft(all.filter((r) => r.steps !== "hand").map(say), "cards of an exchange with no hand's steps").toEqual([]);
    expect.soft(all.filter((r) => r.steps === "hand" && !r.leave).map(say), "cards of an exchange let go at no leave of the performance that plays").toEqual([]);
    // c. The arrival.
    expect.soft(astray.map(say), "cards of an exchange not at rest in a seat's row, nor taken up by that seat").toEqual([]);
    expect.soft(early.map((r) => `${r.id} sent ${r.sent} "${r.action}" card ${r.nth + 1} of ${r.of}: drawn off his hand +${r.left - r.sent}, let go +${r.letGo - r.sent}, his action ends +${r.until - r.sent}`), "cards of an exchange drawn off his hand before its let go").toEqual([]);
    // b. The leave is to the seat the card goes to.
    expect.soft(other.filter((r) => r.leave).map((r) => `${r.id} sent ${r.sent} "${r.action}" card ${r.nth + 1} of ${r.of}: ${String(r.plays)} leave to ${r.leave!.to}, the card goes to ${String(r.seat)}`), "cards of an exchange whose hand's leave is to another seat than the card goes to").toEqual([]);
  });
});
