// A MAN'S TOP-UP, A LINE, HIS PAYMENT: EACH LINE BETWEEN THEM IS TAKEN ONCE BY EVERY READER, ON THE TICK IT IS SAID AND
// THE TICK AFTER (the lead's B11019 and B11048, Dec 17, 2026: "a regression counting each specific intervening line
// once, not just counts of things or a simulated prefix ... using actual talk / event observation (both systems, tick
// N and N+1) to catch a duplicate or loss"; "no second receipt or second debit").
//
// The engine's own night of seed 22 (night.first), played until two top-ups with a line between the top-up and the
// man's payment have their ticks N-1..N+3 read. Nothing is put into the game's list: every thing is what the night
// said. Read after every step: the game's list (each event by its own object and each line by its id and speaker),
// how many things the game had said before the list, what the table's second system kept (`shownEarly`), the sounds
// logged on the tick (the line heard, the push heard), the game's and the table's counts.
//
// What is asked of each such top-up on tick N:
//   THE LIST: one top-up of his, then each line once, then his payment.
//   THE SECOND SYSTEM, TICK N: it kept the head through his payment for the next tick: every line between is in it.
//   THE TABLE'S SYSTEM, TICK N+1: what was kept is taken and cleared; nothing kept on N+2 and N+3.
//   THE GAME'S LIST, TICK N+1: it begins exactly the list's length further on; none of N's own events and no line of
//     the same id and speaker is on the list of N+1..N+3; no second top-up of his; no second payment of his on N+1.
//   HEARD: each line's sound is logged once in N-1..N+3, and his push's once.
//   DEBIT: his count is the count before, the top-up's and less the payment on N, and the same on N+1..N+3; the pot his
//     payment more on N; the table's count of his is the game's on N..N+3.
// The second test puts one thing wrong at a time in what was read and asks that the fault is named.
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { readTheList } from "../src/sound/testing/listread";

const SEED = 22;
const WANTED = 2;
interface Ev { ref: number; kind: string; seat?: string; man?: string; move?: string; stacks?: number; dollars?: number; lineId?: string; speaker?: string }
interface Obs { list: Ev[]; saidBefore: number; kept: { next: boolean; n: number } | null; sounds: { id: string; source: string }[]; gameHis: Record<string, number>; tableHis: Record<string, number>; gamePot: number; tablePot: number }
/** The ticks N-1, N, N+1, N+2, N+3 of one top-up. */
interface Window { at: string; man: string; ticks: Obs[] }
const MEN = ["Sal", "Vince", "Donnie"];
const sameLine = (a: Ev, b: Ev): boolean => b.kind === "line_said" && a.lineId === b.lineId && a.speaker === b.speaker;

const judge = (w: Window): string[] => {
  const faults: string[] = [];
  const [before, at, ...after] = w.ticks as [Obs, Obs, Obs, Obs, Obs];
  const man = w.man, say = w.at;
  const ups = at.list.filter((x) => x.kind === "man_tops_up" && x.man === man);
  if (ups.length !== 1) return [`${say}: THE LIST: ${ups.length} top-ups of his`];
  const i = at.list.indexOf(ups[0]!);
  const p = at.list.findIndex((x, j) => j > i && (x.kind === "move" || x.kind === "ante_paid") && x.seat === man && Number(x.stacks) > 0);
  if (p < 0) return [`${say}: THE LIST: no payment of his after his top-up`];
  const lines = at.list.slice(i + 1, p).filter((x) => x.kind === "line_said");
  if (lines.length === 0) faults.push(`${say}: THE LIST: no line between his top-up and his payment`);
  const n = Number(ups[0]!.dollars) / config.game.stackValue, paid = Number(at.list[p]!.stacks);
  for (const l of lines) {
    const name = `the line ${l.lineId} of ${l.speaker}`;
    const onList = at.list.filter((x) => sameLine(l, x)).length;
    if (onList !== 1) faults.push(`${say}: THE LIST: ${name} is on the tick's list ${onList} times`);
    after.forEach((t, k) => { const again = t.list.filter((x) => sameLine(l, x)).length; if (again) faults.push(`${say}: THE GAME'S LIST, +${k + 1}: ${name} is said again ${again} time(s)`); });
    const heard = w.ticks.reduce((s, t) => s + t.sounds.filter((x) => x.id === l.lineId).length, 0);
    if (heard !== 1) faults.push(`${say}: HEARD: ${name} is logged ${heard} times in the five ticks`);
  }
  // THE SECOND SYSTEM, TICK N.
  if (!at.kept || !at.kept.next || at.kept.n !== p + 1) faults.push(`${say}: THE SECOND SYSTEM: kept ${at.kept ? `${at.kept.n} for ${at.kept.next ? "the next tick" : "no tick"}` : "nothing"}, the head through his payment is ${p + 1}`);
  // THE TABLE'S SYSTEM, TICK N+1 and after.
  after.forEach((t, k) => { if (t.kept && (t.kept.next || t.kept.n !== 0) && t.list.length === 0) faults.push(`${say}: THE TABLE'S SYSTEM, +${k + 1}: ${t.kept.n} still kept with nothing said`); });
  // THE GAME'S LIST, TICK N+1.
  if (after[0]!.saidBefore !== at.saidBefore + at.list.length) faults.push(`${say}: THE GAME'S LIST, +1: begins at ${after[0]!.saidBefore}, the list of ${at.list.length} began at ${at.saidBefore}`);
  const own = new Set(at.list.map((x) => x.ref));
  after.forEach((t, k) => {
    const still = t.list.filter((x) => own.has(x.ref)).length;
    if (still) faults.push(`${say}: THE GAME'S LIST, +${k + 1}: ${still} of the top-up tick's own events still on the list`);
    if (t.list.some((x) => x.kind === "man_tops_up" && x.man === man)) faults.push(`${say}: THE GAME'S LIST, +${k + 1}: a second top-up of his`);
  });
  if (after[0]!.list.some((x) => (x.kind === "move" || x.kind === "ante_paid") && x.seat === man && Number(x.stacks) > 0)) faults.push(`${say}: THE GAME'S LIST, +1: a second payment of his`);
  // HEARD: his push.
  const pushes = w.ticks.reduce((s, t) => s + t.sounds.filter((x) => x.id === "money.push" && x.source === `seat:${man}`).length, 0);
  if (pushes !== 1) faults.push(`${say}: HEARD: his push is logged ${pushes} times in the five ticks`);
  // DEBIT.
  if (!Number.isInteger(n) || !(n > 0) || !Number.isInteger(paid) || !(paid > 0)) faults.push(`${say}: DEBIT: the top-up ${n}, the payment ${paid}`);
  if (at.gameHis[man] !== before.gameHis[man]! + n - paid) faults.push(`${say}: DEBIT: the game's count of his ${before.gameHis[man]} to ${at.gameHis[man]}, with ${n} topped up and ${paid} paid`);
  if (at.gamePot !== before.gamePot + paid) faults.push(`${say}: DEBIT: the game's pot ${before.gamePot} to ${at.gamePot}, with ${paid} paid`);
  if (at.tablePot !== at.gamePot) faults.push(`${say}: DEBIT: the table's pot ${at.tablePot}, the game's ${at.gamePot}`);
  [at, ...after].forEach((t, k) => {
    if (t.gameHis[man] !== at.gameHis[man]) faults.push(`${say}: DEBIT, +${k}: the game's count of his ${t.gameHis[man]}, on the top-up's tick ${at.gameHis[man]}`);
    if (t.tableHis[man] !== t.gameHis[man]) faults.push(`${say}: DEBIT, +${k}: the table's count of his ${t.tableHis[man]}, the game's ${t.gameHis[man]}`);
  });
  return faults;
};

let played: { windows: Window[]; steps: number } | null = null;
const play = (): { windows: Window[]; steps: number } => {
  if (played) return played;
  const night = startNight({ preset: "night.first", seed: SEED, mode: "capture", autoplay: true } as never);
  const e = night.engine, w = e.world as any;
  const refs = new WeakMap<object, number>();
  let nextRef = 1, sounds = 0, steps = 0;
  const windows: Window[] = [], open: Window[] = [];
  let last: Obs | null = null;
  while (steps < 200_000 && w.game.over !== true && windows.length < WANTED) {
    e.step(1);
    steps++;
    const v = w.game.view;
    if (!v) continue;
    const raw = (w.game.happenings ?? []) as any[];
    const list: Ev[] = raw.map((x) => {
      if (!refs.has(x)) refs.set(x, nextRef++);
      return { ref: refs.get(x)!, kind: x.kind, seat: x.seat, man: x.man, move: x.move, stacks: x.stacks, dollars: x.dollars, lineId: x.line?.lineId, speaker: x.line?.speaker };
    });
    const log = (w.sound?.events ?? []) as any[];
    const se = w.things.shownEarly as { tick: number; n: number } | undefined;
    const obs: Obs = {
      list, saidBefore: Number(w.game.happeningsBefore), kept: se ? { next: se.tick === w.tick, n: se.n } : null,
      sounds: log.slice(sounds).map((s) => ({ id: String(s.id), source: String(s.source ?? "") })),
      gameHis: Object.fromEntries(MEN.map((m) => [m, Number(v.seats[m].stacks)])), tableHis: Object.fromEntries(MEN.map((m) => [m, worthOf(moneyOf(w.things, m as never))])),
      gamePot: Number(v.potStacks), tablePot: worthOf(potOf(w.things)),
    };
    sounds = log.length;
    for (const o of open.splice(0)) { o.ticks.push(obs); if (o.ticks.length < 5) open.push(o); else windows.push(o); }
    if (last) for (const up of list) {
      if (up.kind !== "man_tops_up") continue;
      const i = list.indexOf(up), p = list.findIndex((x, j) => j > i && (x.kind === "move" || x.kind === "ante_paid") && x.seat === up.man);
      if (p > i + 1 && list.slice(i + 1, p).some((x) => x.kind === "line_said")) open.push({ at: `seed ${SEED}, hand ${String(v.handNumber)}, the ${steps}th step, ${String(up.man)}`, man: String(up.man), ticks: [last, obs] });
    }
    last = obs;
  }
  played = { windows, steps };
  return played;
};
const said = (x: Ev): string => `${x.kind}${x.seat ? " " + x.seat : ""}${x.man ? " " + x.man : ""}${x.lineId ? ` ${x.lineId} of ${x.speaker}` : ""}${x.move ? " " + x.move : ""}${x.stacks !== undefined ? " " + x.stacks : ""}`;

describe("a man's top-up, a line, his payment: each line between them is taken once by every reader", () => {
  it("the night's own top-ups with a line between: the list, both systems on N and N+1, what is heard and the debit, each once", { timeout: 600_000 }, async () => {
    await readTheList();
    const r = play();
    console.log(`TOPUP LINE ONCE seed ${SEED}: ${r.steps} steps; top-ups with a line between read ${r.windows.length}`);
    const faults: string[] = [];
    for (const w of r.windows) {
      w.ticks.forEach((t, k) => console.log(`TOPUP LINE ONCE ${w.at} ${k - 1 >= 0 ? "+" : ""}${k - 1}: LIST ${t.list.map(said).join(", ") || "-"}; said before it ${t.saidBefore}; kept ${t.kept ? `${t.kept.n}${t.kept.next ? " for the next tick" : ""}` : "nothing"}; heard ${t.sounds.map((s) => `${s.id} ${s.source}`).join(", ") || "-"}; game his ${t.gameHis[w.man]} pot ${t.gamePot}; table his ${t.tableHis[w.man]} pot ${t.tablePot}`));
      faults.push(...judge(w));
    }
    expect(r.windows.length, "top-ups with a line between").toBe(WANTED);
    expect(faults).toEqual([]);
  });

  it("the same ticks with one thing put wrong: the fault is named", { timeout: 600_000 }, async () => {
    await readTheList();
    const r = play();
    expect(r.windows.length).toBe(WANTED);
    type Wrong = [string, RegExp, (w: Window) => void];
    const lineOf = (w: Window): Ev => w.ticks[1]!.list.find((x) => x.kind === "line_said")!;
    const payOf = (w: Window): Ev => w.ticks[1]!.list.find((x) => (x.kind === "move" || x.kind === "ante_paid") && x.seat === w.man)!;
    const WRONG: Wrong[] = [
      ["the line twice on the tick's list", /THE LIST: the line .* 2 times/, (w) => { const t = w.ticks[1]!; t.list.splice(t.list.indexOf(lineOf(w)) + 1, 0, { ...lineOf(w), ref: -1 }); }],
      ["the line lost from the tick's list", /THE LIST: no line between/, (w) => { const t = w.ticks[1]!; t.list.splice(t.list.indexOf(lineOf(w)), 1); }],
      ["the line said again on the tick after", /THE GAME'S LIST, \+1: the line .* said again 1/, (w) => { w.ticks[2]!.list.push({ ...lineOf(w), ref: -1 }); }],
      ["the line said again two ticks after", /THE GAME'S LIST, \+2: the line .* said again 1/, (w) => { w.ticks[3]!.list.push({ ...lineOf(w), ref: -1 }); }],
      ["the same events still listed on the tick after", /THE GAME'S LIST, \+1: \d+ of the top-up tick's own events still/, (w) => { w.ticks[2]!.list.push(...w.ticks[1]!.list.map((x) => ({ ...x }))); }],
      ["the next list begins one short (one said again)", /THE GAME'S LIST, \+1: begins at/, (w) => { w.ticks[2]!.saidBefore -= 1; }],
      ["the next list begins one over (one lost)", /THE GAME'S LIST, \+1: begins at/, (w) => { w.ticks[2]!.saidBefore += 1; }],
      ["the second system kept the top-up alone (as before the mend)", /THE SECOND SYSTEM: kept 1/, (w) => { w.ticks[1]!.kept = { next: true, n: 1 }; }],
      ["the second system kept one more", /THE SECOND SYSTEM: kept/, (w) => { w.ticks[1]!.kept!.n += 1; }],
      ["the second system kept nothing", /THE SECOND SYSTEM: kept nothing/, (w) => { w.ticks[1]!.kept = null; }],
      ["what was kept is not cleared on the tick after", /THE TABLE'S SYSTEM, \+1: \d+ still kept/, (w) => { w.ticks[2]!.kept = { next: false, n: w.ticks[1]!.kept!.n }; }],
      ["the line heard twice", /HEARD: the line .* logged 2 times/, (w) => { w.ticks[2]!.sounds.push({ id: lineOf(w).lineId!, source: "x" }); }],
      ["the line not heard", /HEARD: the line .* logged 0 times/, (w) => { for (const t of w.ticks) t.sounds = t.sounds.filter((s) => s.id !== lineOf(w).lineId); }],
      ["his push heard twice", /HEARD: his push is logged 2 times/, (w) => { w.ticks[2]!.sounds.push({ id: "money.push", source: `seat:${w.man}` }); }],
      ["his push not heard", /HEARD: his push is logged 0 times/, (w) => { for (const t of w.ticks) t.sounds = t.sounds.filter((s) => !(s.id === "money.push" && s.source === `seat:${w.man}`)); }],
      ["a second debit on the tick after", /DEBIT, \+1: the game's count of his/, (w) => { w.ticks[2]!.gameHis[w.man]! -= Number(payOf(w).stacks); }],
      ["a second payment of his on the tick after", /THE GAME'S LIST, \+1: a second payment of his/, (w) => { w.ticks[2]!.list.push({ ...payOf(w), ref: -1 }); }],
      ["a second top-up of his on the tick after", /THE GAME'S LIST, \+1: a second top-up of his/, (w) => { w.ticks[2]!.list.push({ ref: -1, kind: "man_tops_up", man: w.man, dollars: 200 }); }],
      ["the table counts his payment a tick late (as before the mend)", /DEBIT, \+0: the table's count of his/, (w) => { w.ticks[1]!.tableHis[w.man]! += Number(payOf(w).stacks); w.ticks[1]!.tablePot -= Number(payOf(w).stacks); }],
      ["the game's debit not the payment said", /DEBIT: the game's count of his/, (w) => { payOf(w).stacks = Number(payOf(w).stacks) + 1; }],
    ];
    const missed: string[] = [];
    let asked = 0;
    for (const w of r.windows) {
      expect(judge(structuredClone(w)), `${w.at}: as it was read`).toEqual([]);
      for (const [name, want, put] of WRONG) {
        const c = structuredClone(w);
        put(c);
        const faults = judge(c);
        asked++;
        if (!faults.some((f) => want.test(f))) missed.push(`${w.at}: ${name}: ${faults.join(" | ") || "no fault"}`);
      }
    }
    console.log(`TOPUP LINE ONCE CONTROLS: top-ups ${r.windows.length}; wrong things ${WRONG.length}, asked ${asked}; missed ${missed.length}${missed.length ? ": " + missed.join("; ") : ""}`);
    expect(missed).toEqual([]);
  });
});
