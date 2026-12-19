// A DART AT A MAN WITH NO HAND FREE TO CATCH IT BOUNCES OFF HIM (the lead's B12242, Dec 18, 2026; kit/13-SHOP.md,
// `darts`: "A dart thrown at a man never sticks in him: he catches it, or it bounces off his jacket").
//
// The night plays itself (night.later of 1987, autoplay); the darts are bought by the shop's own press and one is
// taken and tossed by the scripted hands' own take and toss (as tests/shop.catch.test.ts does). Rows:
//   (1) Sal takes a price (his right hand) with FIVE CARDS in his left: the dart hits him 153 ticks into the take
//   (2) the same, the toss asked 110 ticks later (hit +263: the show of a caught dart would outlast the take)
//   (3) control, a catch that is allowed: Sal idle with five cards, his right hand free
//   (4) control, a catch that is allowed: Sal takes a price with NO card in his left hand: his left catches
//   (5) control: Vince, idle, catches it and it stands in the bull
//   (6) (7) the take's last two ticks; (8) the first tick after it when the next serve begins
//   (9) to (11) the shop's serve after the take has his hands (the lead's B12260): the reach under begun and his
//   body not yet in "serve", the reach under, the slide's last tick but one: the dart bounces
//   (12) (13) (15) his hand on its way home (the lead's B12317): the shop's serve over, the serve's own plan still
//   has his hand out (serveAfterOf, the predicate his body leaves "serve" by): the dart bounces. Before, "caught" as
//   it was, with a hand at the dart on 1 and on 13 of its 60 held ticks after a step of 185 and 183 mm
//   (14) (16) controls, catches that are allowed: idle after the serve, and the first tick the plan has him home
// Each row first proves its circumstances (his action, his cards, the tick of the hit against his take), then reads
// every tick off the engine's state and the men and table as drawn (sal_hold_L and sal_hold_R). No wall time.
// Every bar here is this builder's (T21), the lead's to move; the 60 mm of one tick is the lead's wrist limit.
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers, config } from "../src/core/config";
import { markStandIn } from "../src/core/parts";
import { createRandom } from "../src/core/random";
import type { Ctx, FrameInfo, InputSource, Stage, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { handFree } from "../src/scenes/men/gesture";
import { builtSal, builtState as builtSalState } from "../src/scenes/sal/built";
import { serveAfterOf } from "../src/scenes/sal/built/serve";
// B12327: the serve's plan after the shop's serve is one function in a file with nothing drawn in it
// (src/shop/serveafter.ts); his body's file gives the same one out again. Held below: it is the same function.
import { serveAfterOf as serveAfterShop } from "../src/shop/serveafter";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { joinFromDisk as joinSalFromDisk } from "../src/scenes/sal/built/testing";
import { SAL } from "../src/scenes/sal/character";
import { system as tableSystem } from "../src/scenes/table";
import { spotOf } from "../src/scenes/table/cards";
import { SHOP_DRAWN_PARTS } from "../src/scenes/table/draw";
import { hasKind, kindOf } from "../src/scenes/table/kinds";
import { owedStacksOf } from "../src/scenes/table/owed";
import { CATCH, dartsHeldOf, stuckDartsOf } from "../src/shop/stuck";
import { readTheList } from "../src/sound/testing/listread";

const hz = config.clock.tickHz;
const SHOW = Math.round(CATCH.salShowSeconds * hz);
/** The lead's wrist limit: a hold as drawn goes no farther than this in one tick, metres. */
const WRIST_M = 0.06;
/** His hand's way back after a caught dart's show, ticks (src/scenes/men/catch.ts: ten steps of four ticks). */
const DART_BACK = 40;
/** A hand "at" the dart it holds: a hold as drawn this near the held dart's middle, metres (measured 0.094 and 0.104 on the catches as they are). */
const AT_DART_M = 0.15;
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (m: number): string => (Number.isFinite(m) ? (m * 1000).toFixed(1) : "none");

/** `at`: the toss is asked this many ticks into his take (the hit comes 153 ticks after the asking, measured). `after`: the hit is to come after the take. */
type Row = { name: string; man: "Sal" | "Vince"; take: boolean; at: number; fan: number; want: "bounce" | "R" | "L" | "bull"; after?: boolean; act?: string; serve?: "reaching_under" | "sliding" | "none"; fanAtHit?: number; /** The serve's own plan has his hand home on the hit's tick (src/scenes/sal/built/serve.ts, serveAfterOf is null). */ home?: boolean; /** The shop's reach under begins in the step of the hit's own tick: no serve before it, the reach after it. */ begins?: boolean };
const ROWS: Row[] = [
  { name: "(1) Sal takes a price, five cards in his left: hit +153", man: "Sal", take: true, at: 0, fan: 5, want: "bounce" },
  { name: "(2) Sal takes a price, five cards in his left: the toss 110 ticks later", man: "Sal", take: true, at: 110, fan: 5, want: "bounce" },
  { name: "(3) control: Sal idle, five cards in his left: his right hand catches", man: "Sal", take: false, at: 0, fan: 5, want: "R" },
  { name: "(4) control: Sal takes a price, no card in his left: his left hand catches", man: "Sal", take: true, at: 0, fan: 0, want: "L" },
  { name: "(5) control: Vince idle: he catches it and it stands in the bull", man: "Vince", take: false, at: 0, fan: 5, want: "bull" },
  // THE END OF THE TAKE (a take is 300 ticks): the hit on its last tick but one, on its last tick, and on the first tick after it.
  { name: "(6) Sal takes a price, five cards: the hit on the take's last tick but one", man: "Sal", take: true, at: 145, fan: 5, want: "bounce" },
  { name: "(7) Sal takes a price, five cards: the hit on the take's last tick", man: "Sal", take: true, at: 146, fan: 5, want: "bounce" },
  { name: "(8) Sal has taken a price, five cards: the hit on the first tick after the take, the tick the shop's reach begins", man: "Sal", take: true, at: 147, fan: 5, want: "bounce", after: true, act: "idle", serve: "none", begins: true },
  // THE SHOP'S SERVE AFTER THE TAKE (the lead's B12260): from the tick after its reach under the table is begun to
  // the last tick of its slide the serve has his hands, his body in "serve" or not yet; no hand can take a dart.
  { name: "(9) Sal has taken a price, the reach under begun, his body not yet in the serve", man: "Sal", take: true, at: 148, fan: 5, want: "bounce", after: true, act: "idle", serve: "reaching_under" },
  { name: "(10) Sal serves, the reach under", man: "Sal", take: true, at: 155, fan: 5, fanAtHit: 0, want: "bounce", after: true, act: "serve", serve: "reaching_under" },
  { name: "(11) Sal serves, the slide's last tick but one", man: "Sal", take: true, at: 373, fan: 5, fanAtHit: 0, want: "bounce", after: true, act: "serve", serve: "sliding" },
  // HIS HAND ON ITS WAY HOME (the lead's B12317): the shop's serve is over and the serve's own plan, the one his body
  // leaves its "serve" by, still has his hand and his trunk out over the felt. No hand can take a dart until it has
  // him home; the hit on the first tick it does is caught, his body in "serve" for that one tick still.
  { name: "(12) Sal serves, the slide's last tick: the shop's serve over when a catch would begin, his hand not home", man: "Sal", take: true, at: 374, fan: 5, fanAtHit: 0, want: "bounce", after: true, act: "serve", serve: "sliding", home: false },
  { name: "(13) his body still in the serve, the shop's serve over, his hand not home", man: "Sal", take: true, at: 386, fan: 5, fanAtHit: 0, want: "bounce", after: true, act: "serve", serve: "none", home: false },
  { name: "(14) control: after the serve, idle: his right hand catches", man: "Sal", take: true, at: 447, fan: 5, fanAtHit: 0, want: "R", after: true, act: "idle", serve: "none", home: true },
  { name: "(15) his body still in the serve, the last tick the serve's plan has his hand out", man: "Sal", take: true, at: 433, fan: 5, fanAtHit: 0, want: "bounce", after: true, act: "serve", serve: "none", home: false },
  { name: "(16) control: his body still in the serve, the first tick the serve's plan has his hand home: his right hand catches", man: "Sal", take: true, at: 434, fan: 5, fanAtHit: 0, want: "R", after: true, act: "serve", serve: "none", home: true },
];

const play = async (row: Row): Promise<{ bad: string[]; open: string[]; told: string[] }> => {
  const bad: string[] = [];
  const open: string[] = [];
  const told: string[] = [];
  await readTheList();
  const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
  const root = new THREE.Group();
  const stage = { root, scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(50, 1, 0.05, 30), tier: "rough", standIn: (id: string, o: THREE.Object3D) => markStandIn(id, o) } as Stage;
  stage.scene.add(root);
  const sal = (await builtSal({
    standIn: (): never => {
      throw new Error("a stand-in was asked for: the built files did not load");
    },
    load: () => joinSalFromDisk("rough"),
  })(SAL, stage, ctx)) as unknown as { draw: (world: World, f: FrameInfo) => void };
  expect(builtSalState().drawn, "Sal is built").toBe("built");
  await tableSystem.build!(stage, ctx);

  const night = startNight({ preset: "night.later", seed: 1987, autoplay: true });
  const e = night.engine;
  const w = e.world as World;
  const hands = scriptedHands(config, tablePort, e.ctx.random);
  const buy = w.tick + 30;
  let second = -1;
  const source: InputSource & { gripBlend: number } = {
    name: "scripted",
    gripBlend: 1,
    at(tick, world) {
      const input = hands.at(tick, world);
      if (tick === buy) input.presses.push("shop.buy:darts");
      if (tick === second) input.presses.push("shop.buy:ball");
      return input;
    },
  };
  night.setSource(source);
  const before = new Set(w.things.list.map((t) => t.id));
  let id = "";
  for (let i = 0; i < 2400 && !id; i++) {
    e.step(1);
    const t = w.things.list.find((x) => x.kind === "dart" && !before.has(x.id));
    if (t?.asleep) id = t.id;
  }
  expect(id, "a dart delivered and lying").not.toBe("");
  e.step(120);
  const fanOf = (): number => w.things.list.filter((c) => c.kind === "card" && c.data.seat === "Sal" && spotOf(c) === "fan").length;
  const quiet = (): boolean => w.men.Sal.action === "idle" && !w.men.Sal.catchMotion && w.things.waitingDeal === null && !w.things.list.some((t) => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);
  for (let i = 0; i < 15000 && !(fanOf() === row.fan && quiet()) && !w.game.over; i++) e.step(1);
  expect(fanOf(), "the cards asked in his fan, idle and at rest").toBe(row.fan);
  const toss = (): void => {
    const [x, , z] = tablePort.layout(w).menEyes[row.man];
    hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [x, z] }, { do: "rest", hand: "left" }]);
  };
  const shopOf = (): { temper?: Record<string, number>; bought?: { item: string }[] } => w.shop as unknown as { temper?: Record<string, number>; bought?: { item: string }[] };
  const from = w.tick;
  const eventsBefore = night.set.shop.dispatchedEvents().length;
  const temper0 = shopOf().temper?.[row.man] ?? Number.NaN;
  let tossed = -1;
  if (row.take) second = w.tick + 1;
  else {
    toss();
    tossed = w.tick;
  }

  const at = new THREE.Vector3();
  let heard = w.sound.events.length;
  const sounds: { tick: number; id: string; source: string }[] = [];
  const lines: { tick: number; id: string; speaker: string; moment: string | null }[] = [];
  const acts: string[] = [];
  let act = "";
  let hit = -1;
  let hitAt: readonly number[] | null = null;
  let hitState = "";
  let takeSince = -1;
  let takeUntil = -1;
  const touched = new Set<string>();
  let temperWas = temper0;
  const temperSteps: string[] = [];
  let prev: { l: number[]; r: number[] } | null = null;
  let stepL = 0;
  let stepLAt = -1;
  let stepR = 0;
  let stepRAt = -1;
  // The same inside the dart's own time: from the hit to the end of a caught dart's show and his hand's way back.
  let dartL = 0;
  let dartLAt = -1;
  let dartR = 0;
  let dartRAt = -1;
  const spent = new Set<string>();
  let held = 0;
  let heldFirst = -1;
  let nearL = Infinity;
  let nearR = Infinity;
  let heldFar = -1;
  let atDart = 0;
  let atDartFirst = -1;
  const sides = new Set<string>();
  let away = 0;
  let fanAtTakeEnd = -1;
  let answer = 0;
  let answerFirst = -1;
  let undrawn = 0;
  const until = w.tick + 1500;
  while (w.tick < until && !w.game.over && (hit < 0 || w.tick < hit + 420)) {
    // What the shop's bridge reads of the serve when it decides a hit of this tick: the serve as the tick before left it.
    const serveBefore = w.shop.serve ? w.shop.serve.phase : "none";
    e.step(1);
    const tick = w.tick;
    const s = w.men.Sal;
    if (row.take && takeSince < 0 && s.action === TAKE_ACTION && s.actionSince > from) [takeSince, takeUntil] = [s.actionSince, s.actionUntil ?? -1];
    if (row.take && tossed < 0 && takeSince >= 0 && tick >= takeSince + row.at) {
      toss();
      tossed = tick;
    }
    if (takeSince >= 0 && fanAtTakeEnd < 0 && s.action !== TAKE_ACTION) fanAtTakeEnd = fanOf();
    const now = `${s.action}${s.action === "answer" ? ` ${String(s.args?.[0])}` : ""}`;
    if (now !== act) {
      act = now;
      acts.push(`${tick} "${now}"`);
    }
    if (hit >= 0 && s.action === "answer" && s.args?.[0] === "use.darts.hit.sal") {
      answer += 1;
      if (answerFirst < 0) answerFirst = tick;
    }
    const dart = w.things.list.find((t) => t.id === id)!;
    for (const h of w.things.happened) if (h.what === "hit" && h.id === id && h.on === row.man && hit < 0) {
      hit = tick;
      hitAt = [...dart.p];
      hitState = `his action "${s.action}" since ${s.actionSince} to ${String(s.actionUntil)}, his cards "${String(s.cards)}", his fan ${fanOf()}, carried ${JSON.stringify((s.carried ?? []).map((c) => c.hand))}, left free ${String(handFree(s, "L"))}, right free ${String(handFree(s, "R"))}, the shop's serve "${serveBefore}" before this tick's step and "${w.shop.serve ? w.shop.serve.phase : "none"}" after it`;
      if (row.man === "Sal") {
        if ((row.take && !row.after) !== (s.action === TAKE_ACTION)) bad.push(`the circumstances: the hit on ${tick} with ${hitState}`);
        if (fanOf() !== (row.fanAtHit ?? row.fan)) bad.push(`the circumstances: his fan ${fanOf()} cards at the hit, not ${row.fanAtHit ?? row.fan}`);
        if (row.act !== undefined && s.action !== row.act) bad.push(`the circumstances: his action at the hit "${s.action}", not "${row.act}"`);
        if (row.serve !== undefined && serveBefore !== row.serve) bad.push(`the circumstances: the shop's serve before the hit's tick "${serveBefore}", not "${row.serve}"`);
        // No hand for it: in a take his left is not free; past it the shop's serve has his hands (B12260: it had them
        // before this tick's step and still has them after it) or his right is not free.
        const serving = (serveBefore === "reaching_under" || serveBefore === "sliding") && w.shop.serve !== null;
        // B12317: past the shop's serve his hand is out until the serve's own plan has it home (the plan of this tick).
        const home = serveAfterOf(w.things.list, tick) === null;
        if (row.home !== undefined && home !== row.home) bad.push(`the circumstances: the serve's plan has his hand ${home ? "home" : "out"} on the hit's tick, not ${row.home ? "home" : "out"}`);
        // B12317 (B): the reach that begins in this very step (none published before it, the reach after it) has
        // his hands as any reach has.
        const begins = serveBefore === "none" && w.shop.serve?.phase === "reaching_under";
        if (row.begins !== undefined && begins !== row.begins) bad.push(`the circumstances: the shop's reach ${begins ? "begins" : "does not begin"} in the step of the hit's tick (before it "${serveBefore}", after it "${w.shop.serve ? w.shop.serve.phase : "none"}")`);
        const noHand = s.action === TAKE_ACTION ? !handFree(s, "L") : serving || begins || !home || !handFree(s, "R");
        if ((row.want === "bounce") !== noHand) bad.push(`the circumstances: ${hitState}`);
      }
    }
    for (const r of w.things.owedTakes ?? []) if (r.tick > from) touched.add(`${r.tick}:${r.what}:${r.n}`);
    for (const r of (w.shop as unknown as { spends?: { stacks: number; to: string; what: string }[] }).spends ?? []) spent.add(`${tick}:${r.what}:${r.stacks}:${r.to}`);
    for (; heard < w.sound.events.length; heard++) {
      const ev = w.sound.events[heard] as unknown as { id: string; action: string; source?: unknown };
      if (ev.action === "play" && (ev.id.startsWith("darts.") || ev.id.startsWith("catch."))) sounds.push({ tick, id: ev.id, source: String(ev.source ?? "") });
    }
    for (const l of w.talk.started) lines.push({ tick, id: l.lineId, speaker: l.speaker, moment: l.momentId });
    const t = shopOf().temper?.[row.man] ?? Number.NaN;
    if (t !== temperWas) {
      temperSteps.push(`${tick}: ${temperWas} to ${t}`);
      temperWas = t;
    }
    if (hit >= 0 && dart.where === "away") away += 1;
    if (hit < 0 && tossed < 0) continue;
    // Drawn from the toss on: his holds as drawn, and the dart he is said to hold against them.
    const f: FrameInfo = { tick, shutter: 0, next: null, frame: 0, seed: 1987, tier: "rough", diagnostic: "none", captions: false };
    sal.draw(w, f);
    try {
      tableSystem.draw!(w, f);
    } catch {
      try {
        tableSystem.draw!({ ...w, things: { ...w.things, list: w.things.list.filter((x) => !(hasKind(x.kind) && SHOP_DRAWN_PARTS.has(kindOf(x.kind).part))) } } as World, f);
      } catch {
        undrawn += 1;
      }
    }
    root.updateMatrixWorld(true);
    root.getObjectByName("sal_hold_L")!.getWorldPosition(at);
    const hl = [at.x, at.y, at.z];
    root.getObjectByName("sal_hold_R")!.getWorldPosition(at);
    const hr = [at.x, at.y, at.z];
    if (prev) {
      if (far(hl, prev.l) > stepL) [stepL, stepLAt] = [far(hl, prev.l), tick];
      if (far(hr, prev.r) > stepR) [stepR, stepRAt] = [far(hr, prev.r), tick];
      if (hit >= 0 && tick > hit && tick <= hit + SHOW + DART_BACK) {
        if (far(hl, prev.l) > dartL) [dartL, dartLAt] = [far(hl, prev.l), tick];
        if (far(hr, prev.r) > dartR) [dartR, dartRAt] = [far(hr, prev.r), tick];
      }
    }
    prev = { l: hl, r: hr };
    const mine = dartsHeldOf(w).find((d) => d.id === id && d.man === "Sal");
    if (mine) {
      held += 1;
      if (heldFirst < 0) heldFirst = tick;
      nearL = Math.min(nearL, far(mine.from, hl));
      nearR = Math.min(nearR, far(mine.from, hr));
      // Measured only (B12260): on how many of the held ticks a hold is at the dart, and from which tick.
      const nearer = Math.min(far(mine.from, hl), far(mine.from, hr));
      if (heldFar < 0) heldFar = nearer;
      if (nearer <= AT_DART_M) {
        atDart += 1;
        if (atDartFirst < 0) atDartFirst = tick;
      }
      if (s.catchMotion?.kind === "dart") sides.add(s.catchMotion.side);
    }
  }

  const dart = w.things.list.find((t) => t.id === id)!;
  const events = night.set.shop.dispatchedEvents().slice(eventsBefore).map((ev) => ({ event: ev.event, tick: ev.raisedTick }));
  const key = `use.darts.hit.${row.man.toLowerCase()}`;
  const uses = events.filter((ev) => ev.event === key);
  const bought = (shopOf().bought ?? []).map((b) => b.item);
  const owed = owedStacksOf(w.things);
  const touches = touched.size;
  const vinceHeld = dartsHeldOf(w).some((d) => d.id === id) ? 1 : 0;
  const stuck = stuckDartsOf(w).filter((r) => r.id === id);
  const gone = hitAt ? far(dart.p, hitAt) : Number.NaN;
  const offMan = sounds.filter((x) => x.source === row.man || x.tick <= hit + 1);
  told.push(`${row.name}`);
  told.push(`  the toss asked on ${tossed}${takeSince >= 0 ? `, his take ${takeSince} to ${takeUntil}` : ""}; the hit on ${hit}${takeSince >= 0 ? ` (+${hit - takeSince})` : ""}: ${hitState}`);
  told.push(`  sounds: ${sounds.map((x) => `${x.id}@${x.tick}[${x.source}]`).join(", ") || "none"}`);
  told.push(`  events: ${events.filter((ev) => ev.event.startsWith("use.")).map((ev) => `${ev.event}@${ev.tick}`).join(", ") || "none"}; the shop's temper of ${row.man}: ${temper0}, steps ${temperSteps.join("; ") || "none"}`);
  told.push(`  the dart: held by Sal on ${held} ticks${held ? ` from ${heldFirst} (side ${[...sides].join("/") || "none named"}; nearest sal_hold_L ${mm(nearL)} mm, sal_hold_R ${mm(nearR)} mm)` : ""}; away on ${away} ticks after the hit; at the end "${dart.where}", asleep ${String(dart.asleep)}, ${mm(gone)} mm from where it hit; rows in a board ${stuck.length}${stuck[0] ? ` (by ${String((stuck[0] as { by?: string }).by)})` : ""}; still held at the end ${vinceHeld}`);
  if (held) told.push(`  a hold at the dart (within ${mm(AT_DART_M)} mm) on ${atDart} of the ${held} held ticks${atDart ? `, first on ${atDartFirst}` : ""}; the nearer hold ${mm(heldFar)} mm from it on the first held tick`);
  told.push(`  his holds as drawn, one tick at most, from the hit to ${SHOW + DART_BACK} ticks past it: sal_hold_L ${mm(dartL)} mm (tick ${dartLAt}), sal_hold_R ${mm(dartR)} mm (tick ${dartRAt}); over all ${hit < 0 ? 0 : w.tick - tossed} ticks read: sal_hold_L ${mm(stepL)} mm (tick ${stepLAt}), sal_hold_R ${mm(stepR)} mm (tick ${stepRAt}); not drawn on ${undrawn} ticks`);
  told.push(`  his acts: ${acts.slice(0, 14).join(", ")}; his answer to the dart on ${answer} ticks${answer ? ` from ${answerFirst}` : ""}; his fan when the take ended ${fanAtTakeEnd}`);
  told.push(`  lines started: ${lines.map((l) => `${l.id}@${l.tick}[${l.speaker}, ${String(l.moment)}]`).join(", ") || "none"}`);
  told.push(`  paid: bought ${JSON.stringify(bought)}; the shop's spends [${[...spent].join(", ")}]; touches of his take ${touches} (${[...touched].join(", ")}); owed at the end ${owed}`);

  // EVERY ROW.
  if (hit < 0) bad.push("the dart did not hit him");
  if (uses.length !== 1) bad.push(`${key} raised ${uses.length} times, not once`);
  if (temperSteps.length !== 1 || !(temperWas === temper0 + 1)) bad.push(`the shop's temper of ${row.man} from ${temper0}: steps [${temperSteps.join("; ")}], not one step up`);
  if (dartL > WRIST_M || dartR > WRIST_M) bad.push(`a hold as drawn went ${mm(Math.max(dartL, dartR))} mm in one tick (tick ${dartL > dartR ? dartLAt : dartRAt}) in the dart's time (the wrist limit ${mm(WRIST_M)} mm)`);
  if (undrawn > 0) bad.push(`the table was not drawn on ${undrawn} ticks`);
  // The line of the moment, caught or not: once, after the hit (G3.m03 Sal's, G3.m04 Vince's).
  const said = lines.filter((l) => l.moment === (row.man === "Sal" ? "G3.m03" : "G3.m04") && l.tick > hit);
  if (said.length !== 1 || said[0]!.speaker !== row.man) bad.push(`the line of the dart at ${row.man} after the hit: [${said.map((l) => `${l.id}@${l.tick}`).join(", ")}], not one`);
  if (spent.size !== (row.take ? 1 : 0)) bad.push(`the shop's spends from the toss on: [${[...spent].join(", ")}], not ${row.take ? "the one price" : "none"}`);
  if (row.take && touches !== 1) bad.push(`his take touched the price ${touches} times, not once`);
  if (row.take && owed !== 0) bad.push(`${owed} still owed at the end`);
  if (row.take && fanAtTakeEnd !== row.fan) bad.push(`his fan ${fanAtTakeEnd} cards when the take ended, not ${row.fan}`);
  // NEVER A STUCK DART: a dart said to be in his hand has a hand of his at it.
  if (held > 0 && Math.min(nearL, nearR) > AT_DART_M) bad.push(`the dart is held by Sal on ${held} ticks with no hand at it: nearest sal_hold_L ${mm(nearL)} mm, sal_hold_R ${mm(nearR)} mm`);
  if (row.want === "bounce") {
    if (!offMan.some((x) => x.id === "darts.bounce" && x.source === "Sal")) bad.push("no darts.bounce off him");
    if (sounds.some((x) => x.id === "catch.palm")) bad.push("catch.palm is heard with no hand free to catch");
    if (held > 0) bad.push(`the dart is held by Sal on ${held} ticks with no hand free to catch`);
    if (away > 0 || dart.where === "away") bad.push(`the dart is away on ${away} ticks after the hit (at the end "${dart.where}")`);
    // It came off him and lies: at rest on the table or the floor, in no hand, not where it hit him.
    if (!(dart.asleep && dart.heldBy === null && (dart.where === "table" || dart.where === "floor") && gone > 0)) bad.push(`the dart at the end: "${dart.where}", asleep ${String(dart.asleep)}, held by ${String(dart.heldBy)}, ${mm(gone)} mm from where it hit him`);
    // No catch played that is not a catch: his answer to the dart (PLAYED.md: "he catches the dart in front of his
    // chest"). THE MEN'S, not the shop's: said apart (`open`), so that the shop's half stands by itself.
    if (answer > 0) open.push(`his answer to the dart (the catch as played) on ${answer} ticks from ${answerFirst} with no dart caught`);
  } else if (row.want === "R" || row.want === "L") {
    if (sounds.filter((x) => x.id === "catch.palm").map((x) => x.tick).join() !== String(hit + 1)) bad.push(`catch.palm on [${sounds.filter((x) => x.id === "catch.palm").map((x) => x.tick).join()}], not on ${hit + 1} alone`);
    if (offMan.some((x) => x.id === "darts.bounce")) bad.push("darts.bounce off him though he caught it");
    if (held !== SHOW) bad.push(`the dart held by Sal on ${held} ticks, not ${SHOW}`);
    if ([...sides].join() !== row.want) bad.push(`his catching side ${[...sides].join("/") || "none"}, not ${row.want}`);
    if (!((row.want === "R" ? nearR : nearL) <= AT_DART_M)) bad.push(`his ${row.want} hold came no nearer the dart than ${mm(row.want === "R" ? nearR : nearL)} mm`);
    if (dart.where !== "away") bad.push(`the caught dart is "${dart.where}" at the end`);
  } else {
    if (!sounds.some((x) => x.id === "catch.palm")) bad.push("no catch.palm of Vince's");
    if (!sounds.some((x) => x.id === "darts.board")) bad.push("no darts.board of Vince's dart");
    if (stuck.length !== 1 || (stuck[0] as { by?: string }).by !== "Vince") bad.push(`rows of the dart in the board: ${stuck.length}`);
    if (events.some((ev) => ev.event === "use.darts.bull")) bad.push("use.darts.bull raised for Vince's throw");
  }
  return { bad, open, told };
};

describe("a dart at a man with no hand free to catch it bounces off him (B12242, B12260, B12317)", () => {
  const played = new Map<string, ReturnType<typeof play>>();
  const once = (row: Row): ReturnType<typeof play> => {
    if (!played.has(row.name)) played.set(row.name, play(row));
    return played.get(row.name)!;
  };
  it("the shop asks his body's own plan of the serve's way home: one function, not a copy (B12327)", () => {
    expect(serveAfterShop).toBe(serveAfterOf);
  });
  for (const row of ROWS) {
    it(row.name, async () => {
      const got = await once(row);
      console.log(`MEASURED ${got.told.join("\n")}\n  ${got.bad.length ? `RED: ${got.bad.join(" | ")}` : "green"}${got.open.length ? `\n  OPEN (the men's): ${got.open.join(" | ")}` : ""}`);
      expect(got.bad, got.told.join("\n")).toEqual([]);
    }, 600_000);
  }
  // THE MEN'S HALF: after a bounce no catch is played (src/scenes/sal/puppet/system.ts, the rule "A dart already
  // caught by the free arm"). Said apart from the shop's rows above; the same runs.
  for (const row of ROWS.filter((r) => r.want === "bounce")) {
    it(`the men's half: ${row.name}: no catch is played for a dart that was not caught`, async () => {
      const got = await once(row);
      expect(got.open, got.told.join("\n")).toEqual([]);
    }, 600_000);
  }
});
