// AFTER A MAN LETS GO OF HIS MATCH, AND AFTER THE DEALER LETS GO OF THE POT: ARE THE STACKS DRAWN IN ONE ANOTHER?
// (the lead's B10009, Dec 17, 2026: "Lead the after-release pile crossings problem on the actual P6 base ...
// tests/reproduction ... Separate the award and the matches, report even if red"; B10003: "isolate .14 crossing, the
// disjoint flight after +53"). A REPRODUCTION: it is written as the requirement and is RED where the fault is.
//
// THE NIGHT is tests/engine.keys-endings' "the last lighter at the ante" (seed 7, $10, one stack, no roll, the same
// deck): the three men have paid their ante when the player buys the lighter with his last $10, so each man matches
// the keys with FOUR stacks and his ante, the fifth, lies in the pot already (the lead's 9046a48543). THE CONTROL is
// the same night with the lighter bought on tick 1, before the hand: a fresh keys hand, each man matches with FIVE.
// The three bodies are seated as tests/table.awardride seats them (the rough tier), so each move has its hand's steps.
//
// WHAT IS READ, every tick, as the page draws it (`drawnOnMove` at the world's own tick): every stack of a man's
// "call" (his match) and of the dealer's "pot" (the award) that is drawn on its move and is not standing where it lay.
// THE THREE QUESTIONS are tests/table.awardride's own, word for word in their numbers (IN ANOTHER and PILE ORDER there,
// asked there of a return; no number is new here):
//   IN ANOTHER   two stacks of one move nearer in the flat than a stack is wide (63 mm) and less than a stack's
//                height (6 mm) apart in height by more than 0.5 mm. Two that ride a stack's height apart are the
//                hand's column and are not counted.
//   THROUGH      two of one move that lay in one pile: on two ticks running both are drawn over one another (nearer
//                than 63 mm in the flat) and the one that was higher is the lower.
//   TURNED OVER  two of one move that lay in one pile come to lie in one pile and the one that lay lower lies higher.
// And tests/table.awardride's STEP, by its own bar (`STEPS.stepMostM`, 60 mm): no stack is drawn farther than that
// from where it was drawn the tick before, its last step to where it lies too. Each stack's longest step and the
// highest it is drawn are written to the ledger (RC_OUT), so a change of the way is seen in them.
// THE MATCHES and THE AWARD are asked apart, and the four apart from the five.
// What is NOT asked here: a hand's nearness to a stack (tests/table.awardride prints it), any count of money (the
// felt is the game's count on every event of this night: read, tests/engine.keys-endings holds the game's side).
// CONSTRUCTED: the deck, the scripted presses, the still player. NOT HELD: the film tier, a page, a headset.
import { writeFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { scriptedSource } from "../src/core/inputs";
import { makeSystems } from "../src/core/systems";
import type { Thing, World } from "../src/core/world";
import { freshDeck } from "../src/game/cards";
import type { Card } from "../src/game/events";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { STEPS } from "../src/scenes/table/handsteps";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { drawnOnMove, stepsOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 600_000 });

const RANKS: Record<string, Card["rank"]> = { "2": 2, "3": 3, "4": 4, "5": 5, "6": 6, "7": 7, "8": 8, "9": 9, T: 10, J: 11, Q: 12, K: 13, A: 14 } as never;
const parse = (s: string): Card[] => s.split(" ").map((tok) => ({ rank: RANKS[tok[0]!]!, suit: tok[1]!.toLowerCase() as Card["suit"] }));
const dealDeck = (hands: Record<"Donnie" | "You" | "Vince" | "Sal", string>): Card[] => {
  const out: Card[] = [];
  for (let i = 0; i < 5; i++) for (const seat of ["Donnie", "You", "Vince", "Sal"] as const) out.push(parse(hands[seat])[i]!);
  const used = new Set(out.map((c) => `${c.rank}${c.suit}`));
  return [...out, ...freshDeck().filter((c) => !used.has(`${c.rank}${c.suit}`))];
};
/** tests/engine.keys-endings' deck: Donnie wins the hand. */
const LOSE_H1 = dealDeck({ Donnie: "AS KS QS JS TS", You: "2C 4D 6H 8S 9C", Vince: "3C 5D 7H 9S TC", Sal: "2D 4H 6S 8C TD" });
const MEN = ["Donnie", "Vince", "Sal"] as const;

type V3 = [number, number, number];
/** `leaves`: the first tick the world has it off the place it lay at; `rest`: the first tick the world has it at rest on the table; `own`: its owner on the tick it is sent. */
type Move = { id: string; man: string; kind: string; sent: number; nth: number; of: number; from: V3; own: string; touch?: number; letGo?: number; leaves?: number; rest?: number; to?: V3 };
/** `at`: where it is drawn; `lies`: where the world has it on that tick. */
type Pose = { id: string; man: string; kind: string; sent: number; part: string; at: V3; lies: V3 };
type Rec = {
  which: string;
  /** the game's keys_matched: [man, stacks, tick] */
  matched: [string, number, number][];
  pushed: number;
  /** the felt against the game on every event read: the lines that differ */
  countOff: string[];
  moves: Move[];
  poses: [tick: number, row: Pose[]][];
};

const play = async (which: "four" | "five"): Promise<Rec> => {
  await readTheList();
  const cfg = structuredClone(config);
  cfg.game.startMoney = 10;
  cfg.game.startRolls = 0;
  cfg.game.startStacks = 1;
  const set = makeSystems({ config: cfg, playerByHands: false, stackedDeck: () => LOSE_H1 });
  const engine = createEngine({ seed: 7, mode: "live", config: cfg, systems: set.systems, autoplay: false });
  const w = engine.world as World;
  const seated = await seatThree("rough");
  const offSal = registerSalHandSteps(seated.men.Sal as never, config);
  const rec: Rec = { which, matched: [], pushed: -1, countOff: [], moves: [], poses: [] };
  const moves = new Map<string, Move>();
  const was = new Map<string, V3>();
  let pressed = which === "five";
  let offered = -1;
  if (pressed) engine.setSource(scriptedSource([{ tick: w.tick + 1, presses: ["shop.buy:lighter"] }], cfg));
  for (let i = 0; i < 20000 && !w.game.over && !(rec.pushed >= 0 && w.tick > rec.pushed + 400); i++) {
    engine.step(1);
    const T = w.tick;
    if (!pressed && w.game.pending?.actor === "You" && w.game.pending.what === "ante") {
      pressed = true;
      engine.setSource(scriptedSource([{ tick: T + 1, presses: ["shop.buy:lighter"] }], cfg));
    }
    for (const e of w.game.happenings) {
      const x = e as unknown as Record<string, unknown>;
      if (x.kind === "keys_offered") { offered = T; engine.setSource(scriptedSource([{ tick: T + 10, moves: [{ do: "stake_keys" }] }], cfg)); }
      if (x.kind === "keys_staked") w.hands.autoplay = true;
      if (x.kind === "keys_matched") rec.matched.push([String(x.man), Number(x.stacks), T]);
      if (x.kind === "pot_pushed" && offered >= 0 && rec.pushed < 0) rec.pushed = T;
      if (["ante_paid", "keys_offered", "keys_staked", "keys_matched", "deal_done", "pot_pushed"].includes(String(x.kind))) {
        const felt = [...MEN.map((m) => worthOf(moneyOf(w.things, m))), worthOf(potOf(w.things))].join();
        const game = [...MEN.map((m) => w.game.view!.seats[m].stacks), w.game.view!.potStacks].join();
        if (felt !== game) rec.countOff.push(`${T} ${String(x.kind)}: felt ${felt}, game ${game}`);
      }
    }
    const row: Pose[] = [];
    for (const t of w.things.list as Thing[]) {
      if (!t || t.kind !== "stack") continue;
      const d = t.data as Record<string, unknown>;
      const key = `${t.id}@${String(d.mvFirst)}`;
      if (offered >= 0 && typeof d.mvSeat === "string" && typeof d.mvFirst === "number" && (d.mvKind === "call" || d.mvKind === "pot") && !moves.has(key)) {
        moves.set(key, { id: t.id, man: d.mvSeat, kind: String(d.mvKind), sent: T, nth: Number(d.mvNth), of: Number(d.mvOf), from: was.get(t.id) ?? [t.p[0], t.p[1], t.p[2]], own: String(t.owner) });
      }
      const m = moves.get(key);
      if (m && m.to === undefined) {
        if (m.touch === undefined) { const s = stepsOnMove(w.things.list, t); if (s && !s.alone) { m.touch = s.steps.touch; m.letGo = s.steps.letGo; } }
        if (m.leaves === undefined && (t.p[0] !== m.from[0] || t.p[1] !== m.from[1] || t.p[2] !== m.from[2])) m.leaves = T;
        if (m.rest === undefined && T > m.sent + 1 && d.path !== true && t.where === "table") m.rest = T;
        const drawn = t.where === "away" ? null : drawnOnMove(w, t, T);
        if (drawn && !drawn.hidden && drawn.part !== "stands") row.push({ id: m.id, man: m.man, kind: m.kind, sent: m.sent, part: String(drawn.part), at: [drawn.p[0], drawn.p[1], drawn.p[2]], lies: [t.p[0], t.p[1], t.p[2]] });
        // It lies and is drawn where it lies: its move is over, and that is its place.
        if (m.rest !== undefined && !drawn && m.letGo !== undefined && T > m.letGo) m.to = [t.p[0], t.p[1], t.p[2]];
      }
      was.set(t.id, [t.p[0], t.p[1], t.p[2]]);
    }
    if (row.length) rec.poses.push([T, row]);
  }
  offSal();
  seated.leave();
  rec.moves = [...moves.values()];
  return rec;
};

const flat = (a: V3, b: V3): number => Math.hypot(a[0] - b[0], a[2] - b[2]);
const WIDE = 0.063, HIGH = 0.006, DEEP = 0.0005;
const short = (id: string): string => id.replace("stack.", "");

/** The three questions of one kind of move ("call" or "pot") of a night's record. It reads the record and nothing else. */
const askOf = (rec: Rec, kind: "call" | "pot") => {
  const moves = new Map(rec.moves.filter((m) => m.kind === kind).map((m) => [`${m.id}@${m.sent}`, m]));
  const poses = rec.poses.map(([tick, row]): [number, Pose[]] => [tick, row.filter((p) => p.kind === kind)]).filter(([, row]) => row.length > 0);
  const at = new Map(poses);
  const inAnother = new Map<string, { n: number; a: number; b: number; deepest: number; nearest: number; parts: Set<string> }>();
  const through: string[] = [];
  // STEP: each stack's drawn places in a row, and where it lies after the last.
  const steps = new Map<string, { last: V3; lastTick: number; most: number; at: number; high: number }>();
  for (const [tick, row] of poses) for (const p of row) {
    const k = `${p.id}@${p.sent}`;
    const o = steps.get(k);
    if (!o) { steps.set(k, { last: p.at, lastTick: tick, most: 0, at: tick, high: p.at[1] }); continue; }
    const d = Math.hypot(p.at[0] - o.last[0], p.at[1] - o.last[1], p.at[2] - o.last[2]);
    if (tick === o.lastTick + 1 && d > o.most) { o.most = d; o.at = tick; }
    o.last = p.at; o.lastTick = tick; o.high = Math.max(o.high, p.at[1]);
  }
  for (const [k, o] of steps) {
    const m = moves.get(k);
    if (!m?.to) continue;
    const d = Math.hypot(m.to[0] - o.last[0], m.to[1] - o.last[1], m.to[2] - o.last[2]);
    if (d > o.most) { o.most = d; o.at = o.lastTick + 1; }
  }
  const turned = new Set<string>();
  let mates = 0;
  const seen = new Set<string>();
  for (const [tick, row] of poses) {
    const next = at.get(tick + 1) ?? [];
    for (let i = 0; i < row.length; i++) for (let j = i + 1; j < row.length; j++) {
      const A = row[i]!, B = row[j]!;
      if (A.sent !== B.sent || A.man !== B.man) continue;
      const key = `${A.man} sent ${A.sent} ${short(A.id)}/${short(B.id)}`;
      const apart = flat(A.at, B.at);
      const deep = HIGH - Math.abs(A.at[1] - B.at[1]);
      if (apart < WIDE && deep > DEEP) {
        const o = inAnother.get(key) ?? { n: 0, a: tick - A.sent, b: tick - A.sent, deepest: 0, nearest: Infinity, parts: new Set<string>() };
        o.n++; o.b = tick - A.sent; o.deepest = Math.max(o.deepest, deep); o.nearest = Math.min(o.nearest, apart); o.parts.add(`${A.part}/${B.part}`);
        inAnother.set(key, o);
      }
      const mA = moves.get(`${A.id}@${A.sent}`)!, mB = moves.get(`${B.id}@${B.sent}`)!;
      if (flat(mA.from, mB.from) > 0.001) continue;
      if (!seen.has(key)) { seen.add(key); mates++; }
      if (mA.to && mB.to && flat(mA.to, mB.to) < WIDE && (mA.to[1] - mB.to[1]) * (mA.from[1] - mB.from[1]) < 0) {
        turned.add(`${key}: lay at ${(mA.from[1] * 1000).toFixed(0)} / ${(mB.from[1] * 1000).toFixed(0)} mm, lie at ${(mA.to[1] * 1000).toFixed(0)} / ${(mB.to[1] * 1000).toFixed(0)} mm`);
      }
      const A2 = next.find((x) => x.id === A.id && x.sent === A.sent), B2 = next.find((x) => x.id === B.id && x.sent === B.sent);
      if (!A2 || !B2) continue;
      const near = apart < WIDE && flat(A2.at, B2.at) < WIDE;
      const d1 = A.at[1] - B.at[1], d2 = A2.at[1] - B2.at[1];
      if (near && Math.abs(d1) > DEEP && Math.abs(d2) > DEEP && d1 * d2 < 0) through.push(`${key} +${tick - A.sent} to +${tick + 1 - A.sent}: ${(d1 * 1000).toFixed(1)} to ${(d2 * 1000).toFixed(1)} mm`);
    }
  }
  // PATH (the ledger only): each pair named above, tick by tick while both are drawn on a move, as drawn.
  const named = new Set<string>();
  for (const k of inAnother.keys()) named.add(k);
  for (const l of through) named.add(l.split(" +")[0]!);
  for (const l of turned) named.add(l.split(":")[0]!);
  const paths: string[] = [];
  const mmOf = (v: V3): string => `(${v.map((x) => (x * 1000).toFixed(1)).join(", ")})`;
  for (const [tick, row] of poses) {
    for (let i = 0; i < row.length; i++) for (let j = i + 1; j < row.length; j++) {
      const A = row[i]!, B = row[j]!;
      if (A.sent !== B.sent || A.man !== B.man) continue;
      const key = `${A.man} sent ${A.sent} ${short(A.id)}/${short(B.id)}`;
      if (!named.has(key)) continue;
      const apart = flat(A.at, B.at), dy = A.at[1] - B.at[1];
      paths.push(`${key} +${tick - A.sent}: ${A.part} ${mmOf(A.at)} | ${B.part} ${mmOf(B.at)}; flat ${(apart * 1000).toFixed(1)} mm, height ${(dy * 1000).toFixed(1)} mm${apart < WIDE && HIGH - Math.abs(dy) > DEEP ? `, IN ANOTHER ${((HIGH - Math.abs(dy)) * 1000).toFixed(1)} mm` : ""}`);
    }
  }
  return {
    paths,
    moves: [...moves.values()],
    parts: [...new Set(poses.flatMap(([, row]) => row.map((p) => p.part)))].sort(),
    mates,
    inAnother: [...inAnother].map(([k, o]) => `${k}: ${o.n} ticks +${o.a} to +${o.b}, deepest ${(o.deepest * 1000).toFixed(1)} mm, nearest ${(o.nearest * 1000).toFixed(1)} mm in the flat, ${[...o.parts].join(" ")}`),
    through,
    turned: [...turned],
    steps,
    longStep: [...steps].filter(([, o]) => o.most > STEPS.stepMostM + 0.00005).map(([k, o]) => `${short(k)}: ${(o.most * 1000).toFixed(1)} mm at +${o.at - Number(k.split("@")[1])}`),
  };
};

/**
 * THE WORLD UNDER THE DRAWING (the lead's B10080, Dec 17, 2026: "bare-world top-before-under checks"; "red test of
 * early world vs actual drawn release"). It reads the record and nothing else: the ticks the world itself has each
 * stack off its place and at rest, against the ticks the hand is at it and lets it go, and how far from where
 * the world has it each is drawn.
 */
const worldOf = (rec: Rec, kind: "call" | "pot") => {
  const moves = rec.moves.filter((m) => m.kind === kind);
  const underFirst: string[] = [];
  for (const U of moves) for (const L of moves) {
    if (U === L || U.sent !== L.sent || U.man !== L.man) continue;
    // One pile: their middles nearer than half a stack's short side, the one a stack's height or more over the other.
    if (flat(U.from, L.from) >= WIDE / 2 || U.from[1] - L.from[1] < HIGH - DEEP) continue;
    if (L.leaves !== undefined && (U.leaves === undefined || L.leaves < U.leaves)) {
      underFirst.push(`${U.man} sent ${U.sent} ${short(L.id)} under ${short(U.id)}: the under one leaves +${L.leaves - L.sent}, the upper +${(U.leaves ?? NaN) - U.sent}`);
    }
  }
  const off = (m: Move, k?: number): string => (k === undefined ? "never" : `+${k - m.sent}`);
  const beforeTouch = moves.filter((m) => m.rest !== undefined && m.touch !== undefined && m.rest < m.touch)
    .map((m) => `${short(m.id)}: at rest in the world ${off(m, m.rest)}, the hand is at it ${off(m, m.touch)}`);
  const beforeLetGo = moves.filter((m) => m.rest !== undefined && m.letGo !== undefined && m.rest < m.letGo)
    .map((m) => `${short(m.id)}: at rest in the world ${off(m, m.rest)}, the hand lets it go ${off(m, m.letGo)}`);
  const leftBeforeTouch = moves.filter((m) => m.leaves !== undefined && m.touch !== undefined && m.leaves < m.touch)
    .map((m) => `${short(m.id)}: off its place in the world ${off(m, m.leaves)}, the hand is at it ${off(m, m.touch)}`);
  // How far from where the world has it a stack is drawn, and for how long after the world has it at rest.
  let far = 0, farAt = "", lastDrawn = -1, tower = 0;
  const key = new Map(moves.map((m) => [`${m.id}@${m.sent}`, m]));
  for (const [tick, row] of rec.poses) for (const p of row) {
    if (p.kind !== kind) continue;
    const m = key.get(`${p.id}@${p.sent}`);
    if (!m) continue;
    const d = Math.hypot(p.at[0] - p.lies[0], p.at[1] - p.lies[1], p.at[2] - p.lies[2]);
    if (d > far) { far = d; farAt = `${short(p.id)} +${tick - p.sent} (${p.part})`; }
    lastDrawn = Math.max(lastDrawn, tick - p.sent);
    tower = Math.max(tower, p.at[1]);
  }
  const span = (f: (m: Move) => number | undefined): string => {
    const v = moves.map((m) => { const k = f(m); return k === undefined ? NaN : k - m.sent; }).filter((x) => Number.isFinite(x));
    return v.length ? `+${Math.min(...v)} to +${Math.max(...v)}` : "none";
  };
  return {
    moves, underFirst, beforeTouch, beforeLetGo, leftBeforeTouch,
    line: `RELEASE ${rec.which} ${kind} WORLD: ${moves.length} stacks; owners on the tick sent ${[...new Set(moves.map((m) => m.own))].join("/")}; the world has them off their places ${span((m) => m.leaves)}, at rest ${span((m) => m.rest)}; the hand is at them ${span((m) => m.touch)}, lets go ${span((m) => m.letGo)}; UNDER BEFORE UPPER ${underFirst.length}; OFF ITS PLACE BEFORE THE TOUCH ${leftBeforeTouch.length}; AT REST BEFORE THE TOUCH ${beforeTouch.length}; AT REST BEFORE THE LET GO ${beforeLetGo.length}; drawn farthest from where the world has it ${(far * 1000).toFixed(1)} mm, ${farAt}; last drawn on its move +${lastDrawn}; highest drawn ${(tower * 1000).toFixed(1)} mm`,
  };
};
const sayWorld = (rec: Rec, kind: "call" | "pot", a: ReturnType<typeof worldOf>): void => {
  const lines = [a.line,
    ...a.underFirst.map((l) => `RELEASE ${rec.which} ${kind} WORLD UNDER BEFORE UPPER ${l}`),
    ...a.leftBeforeTouch.map((l) => `RELEASE ${rec.which} ${kind} WORLD OFF ITS PLACE BEFORE THE TOUCH ${l}`),
    ...a.beforeTouch.map((l) => `RELEASE ${rec.which} ${kind} WORLD AT REST BEFORE THE TOUCH ${l}`),
    ...a.beforeLetGo.map((l) => `RELEASE ${rec.which} ${kind} WORLD AT REST BEFORE THE LET GO ${l}`),
  ];
  if (process.env.RC_OUT) writeFileSync(`${process.env.RC_OUT}.${rec.which}.${kind}.world.txt`, lines.join("\n") + "\n");
  console.log(lines[0]);
};

const held = new Map<string, Promise<Rec>>();
const night = (which: "four" | "five"): Promise<Rec> => {
  if (!held.has(which)) held.set(which, play(which));
  return held.get(which)!;
};
const say = (rec: Rec, kind: "call" | "pot", a: ReturnType<typeof askOf>): void => {
  const lines = [
    `RELEASE ${rec.which} ${kind}: ${a.moves.length} stacks; parts drawn ${a.parts.join(", ")}; pairs that lay in one pile ${a.mates}; IN ANOTHER ${a.inAnother.length} pairs; THROUGH ${a.through.length}; TURNED OVER ${a.turned.length}; longest step ${(Math.max(0, ...[...a.steps.values()].map((o) => o.most)) * 1000).toFixed(1)} mm, over ${STEPS.stepMostM * 1000} mm: ${a.longStep.length}; highest drawn ${(Math.max(0, ...[...a.steps.values()].map((o) => o.high)) * 1000).toFixed(1)} mm`,
    ...a.moves.map((m) => `RELEASE ${rec.which} ${kind} MOVE ${short(m.id)} ${m.man} ${m.nth}/${m.of} sent ${m.sent} touch +${(m.touch ?? NaN) - m.sent} let go +${(m.letGo ?? NaN) - m.sent} world leaves +${(m.leaves ?? NaN) - m.sent} at rest +${(m.rest ?? NaN) - m.sent}; owner ${m.own}; from (${m.from.map((v) => (v * 1000).toFixed(1)).join(", ")}) to (${(m.to ?? [NaN, NaN, NaN]).map((v) => (v * 1000).toFixed(1)).join(", ")}); longest step ${((a.steps.get(`${m.id}@${m.sent}`)?.most ?? NaN) * 1000).toFixed(1)} mm at +${(a.steps.get(`${m.id}@${m.sent}`)?.at ?? NaN) - m.sent}, highest drawn ${((a.steps.get(`${m.id}@${m.sent}`)?.high ?? NaN) * 1000).toFixed(1)} mm`),
    ...a.inAnother.map((l) => `RELEASE ${rec.which} ${kind} IN ANOTHER ${l}`),
    ...a.through.map((l) => `RELEASE ${rec.which} ${kind} THROUGH ${l}`),
    ...a.turned.map((l) => `RELEASE ${rec.which} ${kind} TURNED OVER ${l}`),
    ...a.paths.map((l) => `RELEASE ${rec.which} ${kind} PATH ${l}`),
  ];
  if (process.env.RC_OUT) writeFileSync(`${process.env.RC_OUT}.${rec.which}.${kind}.txt`, lines.join("\n") + "\n");
  console.log(lines[0]);
};

describe.each([["four", 4], ["five", 5]] as const)("the keys matched with %s stacks a man", (which, each) => {
  it("THE NIGHT is the one meant: three men match that many, the dealer pushes the fifteen, and the felt is the game's count", async () => {
    const rec = await night(which);
    expect(rec.matched.map((m) => [m[0], m[1]])).toEqual([["Donnie", each], ["Vince", each], ["Sal", each]]);
    expect(rec.pushed, "the pot is pushed").toBeGreaterThan(0);
    expect(rec.countOff, "the felt is the game's count on every event read").toEqual([]);
    const calls = rec.moves.filter((m) => m.kind === "call"), pot = rec.moves.filter((m) => m.kind === "pot");
    expect(MEN.map((m) => calls.filter((c) => c.man === m).length), "each man's match is stamped his own, that many stacks").toEqual([each, each, each]);
    expect(pot.map((p) => p.man), "the fifteen of the pot are stamped the dealer's").toEqual(Array(15).fill("Sal"));
    expect(rec.moves.filter((m) => m.touch === undefined || m.to === undefined).map((m) => m.id), "every one has a hand's steps and comes to lie").toEqual([]);
  });

  it("THE MATCHES: no stack of a man's match is drawn in another of it, through it, or turned over it", async () => {
    const rec = await night(which);
    const a = askOf(rec, "call");
    say(rec, "call", a);
    expect(a.parts, "they are read riding and going").toEqual(expect.arrayContaining(["goes", "rides"]));
    expect.soft(a.inAnother, "IN ANOTHER").toEqual([]);
    expect.soft(a.through, "THROUGH").toEqual([]);
    expect.soft(a.turned, "TURNED OVER").toEqual([]);
    expect.soft(a.longStep, "STEP").toEqual([]);
  });

  it("THE AWARD: no stack of the pot the dealer pushes is drawn in another of it, through it, or turned over it", async () => {
    const rec = await night(which);
    const a = askOf(rec, "pot");
    say(rec, "pot", a);
    expect(a.parts, "they are read going").toEqual(expect.arrayContaining(["goes"]));
    expect.soft(a.inAnother, "IN ANOTHER").toEqual([]);
    expect.soft(a.through, "THROUGH").toEqual([]);
    expect.soft(a.turned, "TURNED OVER").toEqual([]);
    expect.soft(a.longStep, "STEP").toEqual([]);
  });

  it("THE BARE WORLD: of two stacks of one pile the world has the under one off its place no sooner than the upper", async () => {
    const rec = await night(which);
    const call = worldOf(rec, "call"), pot = worldOf(rec, "pot");
    sayWorld(rec, "call", call);
    expect(call.moves.every((m) => m.leaves !== undefined), "the world has every stack of a match off its place").toBe(true);
    expect(pot.moves.every((m) => m.leaves !== undefined), "the world has every stack of the award off its place").toBe(true);
    expect.soft(call.underFirst, "THE MATCHES, UNDER BEFORE UPPER").toEqual([]);
    expect.soft(pot.underFirst, "THE AWARD, UNDER BEFORE UPPER").toEqual([]);
  });

  it("THE AWARD'S WORLD: no stack of the pot lies at rest at the winner's in the world before the dealer's hand lets it go", async () => {
    const rec = await night(which);
    const a = worldOf(rec, "pot");
    sayWorld(rec, "pot", a);
    expect(a.moves.length, "the fifteen").toBe(15);
    expect.soft(a.leftBeforeTouch, "OFF ITS PLACE BEFORE THE TOUCH").toEqual([]);
    expect.soft(a.beforeTouch, "AT REST BEFORE THE TOUCH").toEqual([]);
    expect.soft(a.beforeLetGo, "AT REST BEFORE THE LET GO").toEqual([]);
  });
});
