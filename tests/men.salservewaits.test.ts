// HIS SERVE AND THE ANSWER THAT WAITED BEHIND HIS TAKE (the lead's B12246 and B12253, Dec 18, 2026: "Shop serves
// in a safe gap, not by cutting an answer just begun. No delay to poker turns, no repeated line or debit, no lost
// refund on exit, no answer on later hand, no indefinite starvation from repeated hits").
//
// The night: night.later, seed 1987, the three men seated as on the page (seatThree, rough, the givers; Sal's own
// hand steps registered), Sal drawn every tick. The ball is bought by the card's own press and thrown at Sal by
// the hands' own take and toss, as tests/men.salballtake.test.ts does. The ball's own price is taken before the
// ball is served, so a second thing (the lighter) is bought by its own press while the ball lies on the table:
// the take of its price is the one that is going when the ball comes, and its serve is the one that is due.
// No tick is written here: every tick asked is read from an earlier night of the same run, and every bar is one
// night against another of the same build.
import * as THREE from "three";
import { expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import type { BuiltSal } from "../src/scenes/sal/built/man";
import { handsPress } from "../src/shop/gags";
import { readTheList } from "../src/sound/testing/listread";
vi.setConfig({ testTimeout: 900_000 });

type Start = { action: string; arg: string; tick: number; until: number };
type Opts = { kind?: "ball" | "dart"; second: number | null; toss: ((asleepAt: number) => number) | null; poker: boolean; end: number; presses?: { step: number; press: string }[] };
type Night = { rows: string[]; starts: Start[]; hits: number[]; asleepAt: number; tossAsked: number; game: string[]; lines: string[]; piles: string; handStarts: number[]; drawn: Map<number, number[][]>; said: string[]; alone: number[]; done: string[]; prices: number[]; catches: number[]; catchInTake: boolean; queuedEver: boolean };
const EVENT = "use.ball.hit.sal";
const DART_EVENT = "use.darts.hit.sal";

const play = async (o: Opts): Promise<Night> => {
  const seated = await seatThree("rough", true);
  let off: (() => void) | null = null;
  try {
    const sal = seated.men.Sal as unknown as BuiltSal;
    off = registerSalHandSteps(sal as never, config);
    const night = startNight({ preset: "night.later", seed: 1987 });
    const world = night.engine.world as World;
    const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
    const extra: string[] = [];
    let n = 0;
    night.setSource({
      name: "scripted",
      gripBlend: 1,
      at(tick: number, w: Readonly<World>): Inputs {
        const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
        if (n === 30) inputs.presses.push(o.kind === "dart" ? "shop.buy:darts" : "shop.buy:ball");
        if (o.second !== null && n === o.second) inputs.presses.push("shop.buy:lighter");
        for (const p of o.presses ?? []) if (p.step === n) inputs.presses.push(p.press);
        if (extra.length > 0) inputs.presses.push(...extra.splice(0, extra.length));
        n++;
        return inputs;
      },
    } as unknown as InputSource);
    const before = new Set(world.things.list.map((t) => t.id));
    const count = (owner: string) => world.things.list.filter((t) => t && t.kind === "stack" && t.owner === owner && t.where !== "away").length;
    const rows: string[] = [], starts: Start[] = [], hits: number[] = [], game: string[] = [], handStarts: number[] = [];
    const lines = new Map<string, string>();
    const drawn = new Map<number, number[][]>();
    const said = new Set<string>(), alone: number[] = [], done: string[] = [], prices: number[] = [], catches = new Set<number>();
    let catchInTake = false, queuedEver = false;
    let id: string | null = null, asleepAt = -1, tossAsked = -1, was = world.men.Sal.actionSince, queued = "", wait = 0;
    let you = count("You"), his = count("Sal");
    rows.push(`start: You ${you}, Sal ${his}`);
    while (world.tick < o.end) {
      const pend = world.game.pending as unknown as { actor: string; what: string } | null;
      if (o.poker && wait <= 0 && pend && pend.actor === "You") {
        extra.push(pend.what === "draw" ? 'move:{"do":"knock"}' : pend.what === "ante" ? 'move:{"do":"push_stacks","stacks":1}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
        wait = 60;
      }
      wait--;
      night.engine.step(1);
      const tick = world.tick, s = world.men.Sal;
      if (id === null) {
        const t = world.things.list.find((x) => !before.has(x.id) && x.kind === (o.kind ?? "ball"));
        if (t && t.asleep) { id = t.id; asleepAt = tick; rows.push(`${tick} BALL lies still (${id})`); }
      } else if (o.toss && tossAsked < 0 && tick >= o.toss(asleepAt)) {
        const eyes = tablePort.layout(world).menEyes.Sal;
        (hands as unknown as { add(steps: unknown[]): void }).add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
        tossAsked = tick;
        rows.push(`${tick} YOU take and toss asked`);
      }
      for (const e of world.game.happenings as unknown as Record<string, unknown>[]) {
        const kind = String(e.kind);
        if (kind === "hand_started") handStarts.push(tick);
        if (kind === "thing_done") done.push(String(e.name));
        if (kind !== "thing_done" && kind !== "line_said") game.push(`${String(e.tick ?? tick)} ${kind} ${["seat", "to", "what", "stacks", "move"].filter((k) => e[k] !== undefined).map((k) => `${k}=${String(e[k])}`).join(" ")}`);
        if (/money|ante_paid|hand_started|hand_ended|thing_done|nudge/.test(kind)) rows.push(`${tick} GAME ${kind} ${["seat", "to", "what", "stacks", "name", "man"].filter((k) => e[k] !== undefined).map((k) => `${k}=${String(e[k])}`).join(" ")}`);
      }
      for (const h of world.things.happened as unknown as { what: string; id: string; on?: string; cue?: unknown }[]) {
        if (h.id === id && h.what === "hit") { rows.push(`${tick - 1} BALL hits ${String(h.on)}; Sal then: ${s.action} ${s.actionSince}-${s.actionUntil}`); if (h.on === "Sal") hits.push(tick - 1); }
        if (typeof h.cue === "string" && h.cue.startsWith("money.")) rows.push(`${tick - 1} SOUND ${h.cue}`);
        if (h.cue === "money.price") prices.push(tick - 1);
      }
      // The dart is caught by his other arm (as tests/men.salballtake.test.ts reads it): the catch, and whether it was in the take.
      const cm = (s as unknown as { catchMotion?: { id: string; since: number; side: string; release?: unknown } | null }).catchMotion;
      if (cm && cm.id === id) { catches.add(cm.since); if (s.action === TAKE_ACTION && cm.side === "L" && !cm.release) catchInTake = true; }
      if (s.queue.some((x) => x.action === "answer" && x.args[0] === DART_EVENT)) queuedEver = true;
      const q = JSON.stringify(s.queue.map((x) => [x.action, ...x.args]));
      if (s.actionSince !== was) {
        was = s.actionSince;
        const arg = typeof s.args[0] === "string" ? s.args[0] : "";
        starts.push({ action: s.action, arg, tick: s.actionSince, until: s.actionUntil });
        if (s.action !== "idle") rows.push(`${tick} SAL begins ${s.action}${arg ? `(${arg})` : ""} ${s.actionSince}-${s.actionUntil}`);
      }
      if (q !== queued) { queued = q; if (/answer|lean/.test(q) || (tossAsked >= 0 && tick < tossAsked + 700)) rows.push(`${tick} SAL queue ${q} (in ${s.action})`); }
      for (const l of world.talk.speaking) said.add(`${l.speaker} ${l.lineId}@${l.startTick}`);
      // The thing bought slides only with his hand: a tick the shop's order slides and his action is not "serve".
      if ((world.shop as unknown as { serve?: { phase?: string } | null } | undefined)?.serve?.phase === "sliding" && s.action !== "serve") alone.push(tick);
      for (const l of world.talk.speaking) if (l.speaker === "Sal") lines.set(`${l.lineId}@${l.startTick}`, `${l.lineId}@${l.startTick}:${l.endTick}${l.cutTick !== null ? ` cut ${l.cutTick}` : ""}`);
      sal.stepped = false;
      sal.drawAt(world, tick);
      sal.root.updateMatrixWorld(true);
      const hd = world.men.Sal.headDrawn as unknown as { p: number[] } | undefined;
      drawn.set(tick, [...["hand_L", "hand_R"].map((b) => sal.root.getObjectByName(b)!.getWorldPosition(new THREE.Vector3()).toArray()), hd ? [hd.p[0]!, hd.p[1]!, hd.p[2]!] : sal.root.getObjectByName("head")!.getWorldPosition(new THREE.Vector3()).toArray()]);
      const y = count("You"), h = count("Sal");
      if (y !== you || h !== his) { rows.push(`${tick} PILES You ${you}->${y}, Sal ${his}->${h}`); you = y; his = h; }
    }
    const owed = ((world.things as unknown as { owed?: { hand: string; stacks: number }[] }).owed ?? []).filter((r) => r.hand === "Sal" && r.stacks > 0).length;
    rows.push(`end ${world.tick}: You ${you}, Sal ${his}; rows still owed to his hand ${owed}; ${EVENT} sent by the shop ${night.set.shop.dispatchedEvents().filter((r) => r.event === EVENT).length} time(s)`);
    return { rows, starts, hits, asleepAt, tossAsked, game, lines: [...lines.values()], piles: `You ${you}, Sal ${his}`, handStarts, drawn, said: [...said].map((x) => x.split("@")[0]!).sort(), alone, done, prices, catches: [...catches], catchInTake, queuedEver };
  } finally { off?.(); seated.leave(); }
};

const met = (n: Night, quiet: Night | null): string[] => {
  const out: string[] = [];
  const takes = n.starts.filter((s) => s.action === TAKE_ACTION), answers = n.starts.filter((s) => s.arg === EVENT);
  out.push(`takes ${takes.map((t) => `${t.tick}-${t.until}`).join(", ")}; hits on Sal ${n.hits.join(", ") || "none"}; his answers to the ball ${answers.map((t) => `${t.action} ${t.tick}-${t.until}`).join(", ") || "none"}`);
  for (const a of [...takes, ...answers]) {
    const cut = n.starts.find((s) => s.tick > a.tick && s.tick < a.until);
    out.push(`${a.action} ${a.tick}-${a.until}: ${cut ? `CUT on ${cut.tick} by ${cut.action}` : "whole"}`);
  }
  for (const h of n.hits) {
    const going = n.starts.filter((s) => s.tick <= h && h < s.until).at(-1);
    const next = answers.find((a) => a.tick >= h);
    const hs = n.handStarts.find((t) => t > h);
    out.push(`hit ${h}: his action then ${going ? `${going.action} ${going.tick}-${going.until}` : "none"}; answer ${next ? `begins ${next.tick} (${next.tick - h} ticks after the hit)` : "never begun"}; next hand start ${hs ?? "none in the night played"}${next && hs !== undefined ? (next.tick < hs ? ", the answer begins before it" : ", THE ANSWER BEGINS AFTER IT") : ""}`);
  }
  if (quiet) {
    const firstDiff = (a: string[], b: string[]) => { for (let i = 0; i < Math.max(a.length, b.length); i++) if (a[i] !== b[i]) return `first differs at row ${i}: "${a[i] ?? "none"}" against quiet "${b[i] ?? "none"}"`; return "the same"; };
    out.push(`game happenings against the night with no toss (${n.game.length} against ${quiet.game.length}): ${firstDiff(n.game, quiet.game)}`);
    out.push(`Sal's lines against the night with no toss: ${firstDiff(n.lines, quiet.lines)}`);
    out.push(`piles at the end: ${n.piles}; with no toss: ${quiet.piles}`);
  }
  return out;
};

const show = (name: string, n: Night, quiet: Night | null): void => console.log(`MEASURED BALL AND TAKE, ${name}\n${n.rows.join("\n")}\nLINES ${n.lines.join(", ")}\nMET ${name}:\n${met(n, quiet).join("\n")}`);

// The drawn step: how far his left wrist, right wrist and head went from one tick's drawing to the next (mm).
const PARTS = ["left wrist", "right wrist", "head"] as const;
const stepsOf = (n: Night, from: number, to: number): { tick: number; mm: number[] }[] => {
  const out: { tick: number; mm: number[] }[] = [];
  for (let t = from; t <= to; t++) {
    const a = n.drawn.get(t - 1), b = n.drawn.get(t);
    if (a && b) out.push({ tick: t, mm: b.map((p, i) => Math.hypot(p[0]! - a[i]![0]!, p[1]! - a[i]![1]!, p[2]! - a[i]![2]!) * 1000) });
  }
  return out;
};
const longestOf = (n: Night, from: number, to: number): string => PARTS.map((part, i) => { const best = stepsOf(n, from, to).reduce((m, r) => (r.mm[i]! > m.mm ? { mm: r.mm[i]!, tick: r.tick } : m), { mm: 0, tick: -1 }); return `${part} ${best.mm.toFixed(1)} mm (tick ${best.tick})`; }).join(", ");

const K = Math.round(config.clock.tickHz / config.clock.puppetStepHz);
const EVERY: Opts = { second: null, toss: null, poker: false, end: 0 };
const answerOf = (n: Night) => n.starts.find((s) => s.action === "answer" && s.arg === EVENT);
const wholeOf = (n: Night, a: Start) => !n.starts.some((s) => s.tick > a.tick && s.tick < a.until);
const moreThanOnce = (n: Night, quiet: Night): string[] => [...new Set(n.said)].filter((id) => n.said.filter((x) => x === id).length > Math.max(1, quiet.said.filter((x) => x === id).length));
let base: Promise<{ hit: number; lead: number; second: number; quiet: Night; tossed: Night }> | null = null;
const baseOf = () => (base ??= (async () => {
  await readTheList();
  const stock = await play({ ...EVERY, toss: (a) => a + 120, end: 1300 });
  const hit = stock.hits[0]!;
  const second = hit - 200 - 6;
  const quiet = await play({ ...EVERY, second, end: 1900 });
  const tossed = await play({ ...EVERY, second, toss: (a) => a + 120, end: 1900 });
  return { hit, lead: hit - stock.tossAsked, second, quiet, tossed };
})());

it("his serve begins when the answer that waited behind his take is over, and nothing else moves", async () => {
  const { quiet, tossed } = await baseOf();
  const take = tossed.starts.filter((s) => s.action === TAKE_ACTION).at(-1)!, qTake = quiet.starts.filter((s) => s.action === TAKE_ACTION).at(-1)!;
  const answer = answerOf(tossed)!;
  const serve = tossed.starts.find((s) => s.action === "serve" && s.tick >= answer.tick)!, qServe = quiet.starts.find((s) => s.action === "serve" && s.tick >= qTake.until)!;
  console.log(`MEASURED SERVE AFTER ANSWER: hit ${tossed.hits.join(", ")}; take ${take.tick}-${take.until}; answer ${answer.tick}-${answer.until} ${wholeOf(tossed, answer) ? "whole" : "CUT"}; serve ${serve.tick}-${serve.until} (no ball: ${qServe.tick}-${qServe.until}); things done ${tossed.done.join(", ")} (no ball: ${quiet.done.join(", ")}); piles ${tossed.piles} (no ball: ${quiet.piles}); ticks the thing slid with no serve of his ${tossed.alone.length}; lines said more often than once ${moreThanOnce(tossed, quiet).join(", ") || "none"}; longest drawn step ${answer.tick} to ${serve.until}: ${longestOf(tossed, answer.tick, serve.until)}; no ball ${qServe.tick} to ${qServe.until}: ${longestOf(quiet, qServe.tick, qServe.until)}\nROWS\n${tossed.rows.filter((r) => Number(r.split(" ")[0]) >= take.tick - 60).join("\n")}`);
  // The hit is in the take, and the take is the one of the night with no ball, whole.
  expect(tossed.hits.length).toBe(1);
  expect(tossed.hits[0]!).toBeGreaterThan(take.tick);
  expect(tossed.hits[0]!).toBeLessThan(take.until);
  expect([take.tick, take.until]).toEqual([qTake.tick, qTake.until]);
  expect(wholeOf(tossed, take)).toBe(true);
  // His answer begins on the step the take is over and is played whole; the serve begins within two of his steps of its end.
  expect(answer.tick).toBe(take.until);
  expect(wholeOf(tossed, answer)).toBe(true);
  expect(serve.tick).toBeGreaterThanOrEqual(answer.until);
  expect(serve.tick).toBeLessThanOrEqual(answer.until + 2 * K);
  // The game's own happenings (money, antes, hands, nudges: all but things done and lines), tick for tick as with no ball.
  expect(tossed.game).toEqual(quiet.game);
  // The thing bought is served once, slides only with his hand, the piles end the same, no line is said twice.
  expect(tossed.done.filter((d) => d === "buy.lighter").length).toBe(1);
  expect(tossed.done.filter((d) => d === EVENT).length).toBe(1);
  expect(tossed.alone).toEqual([]);
  expect(tossed.piles).toBe(quiet.piles);
  expect(moreThanOnce(tossed, quiet)).toEqual([]);
});

it("the player leaves while the serve waits: the money ends as it does with no ball", async () => {
  const { second, tossed } = await baseOf();
  const answer = answerOf(tossed)!;
  const presses = [{ step: answer.tick + 20, press: 'move:{"do":"leave"}' }];
  const quiet = await play({ ...EVERY, second, end: answer.tick + 1500, presses });
  const left = await play({ ...EVERY, second, toss: (a) => a + 120, end: answer.tick + 1500, presses });
  const money = (n: Night) => n.game.filter((g) => /money|refund|night_ended|left/.test(g)).map((g) => g.replace(/^\d+ /, ""));
  console.log(`MEASURED LEFT WHILE THE SERVE WAITS (leave pressed on step ${answer.tick + 20}): with the ball: piles ${left.piles}; money and end happenings ${left.game.filter((g) => /money|refund|night_ended|left/.test(g)).join(" | ")}; Sal's starts after ${left.starts.filter((s) => s.tick >= answer.tick && s.action !== "idle").map((s) => `${s.action}(${s.arg}) ${s.tick}-${s.until}`).join(", ")}; things done ${left.done.join(", ")}\nwith no ball: piles ${quiet.piles}; ${quiet.game.filter((g) => /money|refund|night_ended|left/.test(g)).join(" | ")}; Sal's starts after ${quiet.starts.filter((s) => s.tick >= answer.tick && s.action !== "idle").map((s) => `${s.action}(${s.arg}) ${s.tick}-${s.until}`).join(", ")}; things done ${quiet.done.join(", ")}`);
  expect(left.game.some((g) => /night_ended/.test(g))).toBe(true);
  expect(left.piles).toBe(quiet.piles);
  expect(money(left)).toEqual(money(quiet));
  expect(left.starts.some((s) => s.action === "answer" && s.tick > answer.tick)).toBe(false);
});

it("hands laid on him again and again while the serve waits do not hold it longer", async () => {
  const { second, tossed } = await baseOf();
  const answer = answerOf(tossed)!;
  const presses = Array.from({ length: 30 }, (_, i) => ({ step: answer.tick + 8 + i * 12, press: handsPress({ kind: "slap", man: "Sal" } as never) }));
  const n = await play({ ...EVERY, second, toss: (a) => a + 120, end: 1900, presses });
  const serve = n.starts.find((s) => s.action === "serve" && s.tick >= answer.tick);
  console.log(`MEASURED SLAPPED WHILE THE SERVE WAITS (30 presses from step ${answer.tick + 8}, 12 apart): Sal's starts from ${answer.tick}: ${n.starts.filter((s) => s.tick >= answer.tick && s.action !== "idle").map((s) => `${s.action}(${s.arg}) ${s.tick}-${s.until}`).join(", ")}; things done ${n.done.join(", ")}; longest drawn step ${answer.tick} to ${serve ? serve.until : answer.until}: ${longestOf(n, answer.tick, serve ? serve.until : answer.until)}; ticks with a step over 60 mm: ${stepsOf(n, answer.tick, serve ? serve.until : answer.until).filter((r) => Math.max(...r.mm) > 60).map((r) => `${r.tick} (${r.mm.map((v) => v.toFixed(1)).join(", ")})`).join("; ") || "none"}`);
  expect(serve).toBeDefined();
  expect(serve!.tick).toBeLessThanOrEqual(answer.until + 2 * K);
  expect(n.done.filter((d) => d === "buy.lighter").length).toBe(1);
  expect(n.alone).toEqual([]);
});

it("in a hand played: no turn of the game moves, and no answer begins after a later hand's start", async () => {
  const { lead } = await baseOf();
  const pq0 = await play({ ...EVERY, poker: true, end: 1500 });
  const second = pq0.asleepAt + 300;
  const quiet = await play({ ...EVERY, second, poker: true, end: 3600 });
  const take = quiet.starts.filter((s) => s.action === TAKE_ACTION && s.tick >= second).at(0);
  if (!take) { console.log(`NO take after step ${second}: ${quiet.starts.filter((s) => s.tick >= second).map((s) => `${s.action} ${s.tick}`).join(", ")}`); expect(take).toBeDefined(); return; }
  const n = await play({ ...EVERY, second, toss: () => take.tick + 100 - lead, poker: true, end: 3600 });
  const answers = n.starts.filter((s) => s.action === "answer" && s.arg === EVENT);
  const firstDiff = n.game.findIndex((g, i) => g !== quiet.game[i]);
  console.log(`MEASURED IN A HAND PLAYED (lighter pressed on step ${second}; take ${take.tick}-${take.until} with no ball): hits ${n.hits.join(", ") || "none"}; Sal's starts from the take: ${n.starts.filter((s) => s.tick >= take.tick && s.action !== "idle").slice(0, 12).map((s) => `${s.action}(${s.arg}) ${s.tick}-${s.until}`).join(", ")}; with no ball: ${quiet.starts.filter((s) => s.tick >= take.tick && s.action !== "idle").slice(0, 12).map((s) => `${s.action}(${s.arg}) ${s.tick}-${s.until}`).join(", ")}; game happenings ${n.game.length} against ${quiet.game.length}, ${firstDiff < 0 && n.game.length === quiet.game.length ? "the same" : `first differs at row ${firstDiff}: "${n.game[firstDiff]}" against "${quiet.game[firstDiff]}"`}; hand starts ${n.handStarts.join(", ")}; piles ${n.piles} (no ball ${quiet.piles}); things done ${n.done.join(", ")} (no ball ${quiet.done.join(", ")}); slid alone ${n.alone.length}; said more than once ${moreThanOnce(n, quiet).join(", ") || "none"}`);
  expect(n.hits.length).toBeGreaterThan(0);
  expect(n.game).toEqual(quiet.game);
  expect(n.piles).toBe(quiet.piles);
  for (const a of answers) { const hs = n.handStarts.find((t) => t > n.hits[0]!); expect(hs === undefined || a.tick < hs).toBe(true); }
  expect(n.done.filter((d) => d === "buy.lighter").length).toBe(quiet.done.filter((d) => d === "buy.lighter").length);
  expect(n.alone).toEqual([]);
  expect(moreThanOnce(n, quiet)).toEqual([]);
});

it("a dart thrown at him in the take is caught by his other arm, once, and the serve is not held", async () => {
  await readTheList();
  const DART: Opts = { ...EVERY, kind: "dart" };
  const stock = await play({ ...DART, toss: (a) => a + 120, end: 1300 });
  expect(stock.hits.length).toBeGreaterThan(0);
  const second = stock.hits[0]! - 200 - 6;
  const quiet = await play({ ...DART, second, end: 1900 });
  const n = await play({ ...DART, second, toss: (a) => a + 120, end: 1900 });
  const take = n.starts.filter((s) => s.action === TAKE_ACTION).at(-1)!, qTake = quiet.starts.filter((s) => s.action === TAKE_ACTION).at(-1)!;
  const serve = n.starts.find((s) => s.action === "serve" && s.tick >= take.until), qServe = quiet.starts.find((s) => s.action === "serve" && s.tick >= qTake.until);
  console.log(`MEASURED DART IN THE TAKE (lighter pressed on step ${second}): hits ${n.hits.join(", ")}; take ${take.tick}-${take.until} (no dart thrown ${qTake.tick}-${qTake.until}); catches begun on ${n.catches.join(", ") || "none"}, in the take ${n.catchInTake}; a dart answer in his queue ${n.queuedEver}; his answers ${n.starts.filter((s) => s.action === "answer").map((s) => `${s.arg} ${s.tick}-${s.until}`).join(", ") || "none"}; serve ${serve?.tick}-${serve?.until} (no dart thrown ${qServe?.tick}-${qServe?.until}); money.price on ${n.prices.join(", ")} (no dart thrown ${quiet.prices.join(", ")}); piles ${n.piles} (no dart thrown ${quiet.piles}); things done ${n.done.join(", ")}; slid alone ${n.alone.length}; game happenings ${n.game.length} against ${quiet.game.length}, ${JSON.stringify(n.game) === JSON.stringify(quiet.game) ? "the same" : "not the same"}\nROWS\n${n.rows.filter((r) => Number(r.split(" ")[0]) >= take.tick - 60).join("\n")}`);
  // The hit is in the take, and the take is the one of the night with no dart thrown, whole.
  expect(n.hits[0]!).toBeGreaterThan(take.tick);
  expect(n.hits[0]!).toBeLessThan(take.until);
  expect([take.tick, take.until]).toEqual([qTake.tick, qTake.until]);
  expect(n.starts.some((s) => s.tick > take.tick && s.tick < take.until)).toBe(false);
  // One catch, by the other arm while he takes; never queued, never answered a second way.
  expect(n.catchInTake).toBe(true);
  expect(n.catches.length).toBe(1);
  expect(n.queuedEver).toBe(false);
  expect(n.starts.filter((s) => s.action === "answer" && s.arg === DART_EVENT)).toEqual([]);
  expect(n.done.filter((d) => d === DART_EVENT).length).toBe(1);
  // The price is taken as often as with no dart thrown, the piles end the same, and the serve begins on its own step.
  expect(n.prices.length).toBe(quiet.prices.length);
  expect(n.piles).toBe(quiet.piles);
  expect(serve?.tick).toBe(qServe?.tick);
  expect(n.done.filter((d) => d === "buy.lighter").length).toBe(1);
  expect(n.alone).toEqual([]);
});
