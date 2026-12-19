// SAL'S OWN MOVE CUTS HIS ANSWER TO THE BALL (the lead's B12281, Dec 19, 2026: "retain the existing rule that
// Sal's own poker action can interrupt a silent response; do not delay turns or change the script").
//
// THE CASE: the ball hits Sal while he takes money owed (the lighter's price, the hand played, as in fixture 1 of
// tests/men.salballtake.test.ts). The take is whole, his answer waits behind it and begins on the step the take
// is over. Then his own move in the game is ordered and cuts the answer, as an order of the game cuts any
// reaction (src/scenes/sal/puppet/system.ts: "An order of the game cuts it as it cuts any reaction; nothing of
// the game waits for it"). The answer to the ball has no line and no sound of its own.
//   "his move comes with the answer going": the take ends well before his move, most of the answer is played.
//   "his move comes on the tick the answer begins": the game held his move for the take's end, so the move
//                                                  and the answer come together and the answer is cut at once.
// MEASURED on Dec 19, 2026 (seed 1987, night.later): 88 and 4 of the answer's 108 ticks were played. Those
// numbers are printed below, NOT held: the kit does not say how much of a body's answer his own move may cut
// (kit/13-SHOP.md, "Hitting": it sends only "a line that is being said, and when his answer comes" to
// kit/11-TALK.md section 4, and section 4 speaks of lines).
//
// WHAT IS HELD, every bar against the same night with nothing thrown or against a limit the build has:
//   1. the case is the case (if a bar of this group fails, the set-up has drifted: move the press step);
//   2. THE GAME: nothing of the game is earlier or later, his acts of the game after the take begin and end on
//      the same ticks, and the thing bought is handed over on the same tick;
//   3. THE SOUND: no sound is stopped, the sounds from the answer's first tick on are the same, the ball's own
//      sounds are the only ones more, and the lines are the same lines on the same ticks, none cut;
//   4. CONTINUITY: no step of a wrist from the take's end to the end of the act that cuts is over BAR_MM
//      (kit/02-SUBJECT.md: "nothing pops into place"), and at that act's end both wrists are exactly where
//      the night with nothing thrown has them.
// No tick is written here as a thing to expect. The set-up's own numbers are the steps the lighter is pressed
// on and how far into the take the toss is asked; they choose the case and are checked by group 1.
import * as THREE from "three";
import { describe, expect, it, vi } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Inputs, InputSource, World } from "../src/core/world";
import { scriptedHands } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { TAKE_ACTION } from "../src/scenes/sal/built/fine";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { readTheList } from "../src/sound/testing/listread";

vi.setConfig({ testTimeout: 900_000 });
/** The night's length, in ticks: long enough for the thing bought to be handed over (checked in group 2). */
const NIGHT_TICKS = 2700;
/** SET-UP ONLY: the toss is asked this many ticks into his take, so the ball hits him with the take going. */
const TOSS_TICKS_INTO_TAKE = 58;
/** What is drawn: from a little before the take's end to well after the act that cuts (checked in group 4). */
const DRAW_BEFORE_TICKS = 12, DRAW_AFTER_TICKS = 260;
const BALL_ANSWER = "use.ball.hit.sal";

type Act = { action: string; since: number; until: number; arg: string };
type Row = { tick: number; action: string; L: number[]; R: number[]; H: number[] };
type Seated = Awaited<ReturnType<typeof seatThree>>;

/** One night, the hand played by the driver, the lighter bought on step `press`, the ball thrown or not. */
const play = (press: number, thrown: boolean, seated: Seated) => {
  const night = startNight({ preset: "night.later", seed: 1987 });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []);
  const extra: string[] = [];
  let n = 0, wait = 0;
  night.setSource({
    name: "scripted", gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const inputs = (hands as unknown as { at(tick: number, w: Readonly<World>): Inputs }).at(tick, w);
      if (n === 30) inputs.presses.push("shop.buy:ball");
      if (n === press) inputs.presses.push("shop.buy:lighter");
      if (extra.length > 0) inputs.presses.push(...extra.splice(0, extra.length));
      n++;
      return inputs;
    },
  } as unknown as InputSource);
  const before = new Set(world.things.list.map((t) => t.id));
  let id: string | null = null, tossAsked = -1, takes = 0, take: Act | null = null;
  const acts: Act[] = [], rows: Row[] = [], hits: number[] = [], game: string[] = [], done: string[] = [], hisMoves: number[] = [], lines: string[] = [];
  const sounds = new Set<string>();
  const v = new THREE.Vector3();
  for (let i = 0; i < NIGHT_TICKS; i++) {
    const pend = world.game.pending;
    if (wait <= 0 && pend && pend.actor === "You") {
      extra.push(pend.what === "draw" ? 'move:{"do":"knock"}' : pend.what === "ante" ? 'move:{"do":"push_stacks","stacks":1}' : 'move:{"do":"cards_past_line","cards":[0,1,2,3,4]}');
      wait = 60;
    }
    wait--;
    night.engine.step(1);
    const tick = world.tick - 1;
    const s = world.men.Sal;
    const last = acts[acts.length - 1];
    if (!last || last.action !== s.action || last.since !== s.actionSince) {
      acts.push({ action: s.action, since: s.actionSince, until: s.actionUntil, arg: String(s.args[0] ?? "") });
      // His second take of the night is the lighter's price (the first is the ball's).
      if (s.action === TAKE_ACTION && ++takes === 2) take = acts[acts.length - 1]!;
    } else last.until = s.actionUntil;
    if (id === null) { const t = world.things.list.find((x) => !before.has(x.id) && x.kind === "ball"); if (t && t.asleep) id = t.id; }
    else if (thrown && take && tossAsked < 0 && tick >= take.since + TOSS_TICKS_INTO_TAKE) {
      const eyes = tablePort.layout(world).menEyes.Sal;
      hands.add([{ do: "take", hand: "left", thing: id }, { do: "toss", hand: "left", toward: [eyes[0], eyes[2]] }, { do: "rest", hand: "left" }]);
      tossAsked = tick;
    }
    for (const h of world.things.happened as unknown as { what: string; id: string; on?: string }[]) if (h.id === id && h.what === "hit" && h.on === "Sal") hits.push(tick);
    for (const e of world.game.happenings) {
      const kind = e.kind as string;
      if (kind === "thing_done") done.push(`${(e as unknown as { name: string }).name}@${e.tick}`);
      else if (kind !== "line_said") game.push(JSON.stringify(e));
      if (kind === "move" && (e as unknown as { seat: string }).seat === "Sal") hisMoves.push(e.tick);
    }
    for (const e of world.sound.events) sounds.add(`${e.tick} ${e.action} ${e.kind} ${e.id} src=${e.source} key=${e.key}`);
    for (const l of world.talk.speaking) { const row = `${l.speaker} ${l.lineId}@${l.startTick}:${l.endTick} cut=${l.cutTick ?? null}`; if (!lines.includes(row)) lines.push(row); }
    if (take && tick >= take.until - DRAW_BEFORE_TICKS && tick <= take.until + DRAW_AFTER_TICKS) {
      const sal = seated.men.Sal;
      sal.drawAt(world, world.tick);
      sal.root.updateMatrixWorld(true);
      const at = (o: THREE.Object3D) => o.getWorldPosition(v).toArray();
      const hd = (s as unknown as { headDrawn?: { p: number[] } }).headDrawn;
      rows.push({ tick: world.tick, action: s.action, L: at(seated.bones.Sal.L), R: at(seated.bones.Sal.R), H: hd ? [hd.p[0]!, hd.p[1]!, hd.p[2]!] : at(sal.root.getObjectByName("head")!) });
    }
  }
  return { acts, take, rows, hits, game, done, hisMoves, lines, sounds: [...sounds], tossAsked };
};
const mm = (a: number[], b: number[]) => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
const tickOf = (s: string) => Number(s.split(" ")[0]);

describe.each([
  { name: "his move comes with the answer going", press: 1746, together: false },
  { name: "his move comes on the tick the answer begins", press: 1794, together: true },
])("Sal's own move cuts his answer to the ball: $name", ({ name, press, together }) => {
  it("the game and the sounds are those of the night with nothing thrown, and no wrist pops", async () => {
    await readTheList();
    const seated = await seatThree("rough");
    const off = registerSalHandSteps(seated.men.Sal as never, config);
    const quiet = play(press, false, seated);
    const thrown = play(press, true, seated);
    off();
    seated.leave();

    // 1. THE CASE IS THE CASE.
    expect(quiet.take, "nothing thrown: his second take, the lighter's price").not.toBeNull();
    expect(thrown.take, "thrown: his second take, the lighter's price").not.toBeNull();
    const take = thrown.take!;
    expect([take.since, take.until], "the take is whole: the ticks of the night with nothing thrown").toEqual([quiet.take!.since, quiet.take!.until]);
    expect(thrown.hits.length, "the ball hits him").toBeGreaterThan(0);
    expect(thrown.hits[0]!, "the hit is in the take").toBeGreaterThan(take.since);
    expect(thrown.hits[0]!, "the hit is in the take").toBeLessThan(take.until);
    expect(quiet.hits, "nothing thrown, no hit").toEqual([]);
    const answers = thrown.acts.filter((a) => a.action === "answer" && a.arg === BALL_ANSWER);
    expect(answers.length, "he answers the ball once").toBe(1);
    const answer = answers[0]!;
    expect(answer.since, "the answer begins on the take's last tick").toBe(take.until);
    expect(quiet.acts.some((a) => a.action === "answer" && a.arg === BALL_ANSWER), "nothing thrown, no answer").toBe(false);
    const cut = thrown.acts[thrown.acts.indexOf(answer) + 1];
    expect(cut, "an act of his follows the answer").toBeDefined();
    expect(cut!.since, "it begins before the answer's end: the answer is cut").toBeLessThan(answer.until);
    const move = thrown.hisMoves.find((t) => t >= take.until);
    expect(move, "his own move in the game, at or after the take's end").toBeDefined();
    expect(move!, "the act that cuts is ordered by that move, not before it").toBeLessThanOrEqual(cut!.since);
    expect(quiet.acts.some((a) => a.action === cut!.action && a.since === cut!.since && a.until === cut!.until), "the act that cuts is an act of the night with nothing thrown, on the same ticks").toBe(true);
    if (together) expect(move!, "the game held his move for the take's end: it comes on the tick the answer begins").toBe(answer.since);
    else expect(move!, "his move comes with the answer going").toBeGreaterThan(answer.since);

    // 2. THE GAME.
    expect(thrown.game, "the game's happenings, the whole night").toEqual(quiet.game);
    expect(thrown.hisMoves, "his moves, the whole night").toEqual(quiet.hisMoves);
    const ofGame = (x: typeof quiet) => x.acts.filter((a) => a.since >= take.until && a.action !== "idle" && a.action !== "answer").map((a) => `${a.action}(${a.arg}) ${a.since}-${a.until}`);
    expect(ofGame(thrown), "his acts after the take, but for the answer").toEqual(ofGame(quiet));
    expect(quiet.done.some((d) => d.startsWith("buy.lighter@")), "the lighter is handed over in the night").toBe(true);
    expect(thrown.done.filter((d) => !d.startsWith(`${BALL_ANSWER}@`)), "the things done, but for the hit: the lighter handed over on the same tick").toEqual(quiet.done);

    // 3. THE SOUND.
    const stops = (x: typeof quiet) => x.sounds.filter((s) => / stop /.test(s)).sort();
    expect(stops(thrown), "no sound is stopped that the night with nothing thrown does not stop").toEqual(stops(quiet));
    const since = (x: typeof quiet) => x.sounds.filter((s) => tickOf(s) >= answer.since).sort();
    expect(since(thrown).length, "there are sounds after the answer begins to compare").toBeGreaterThan(0);
    expect(since(thrown), "the sounds from the answer's first tick on").toEqual(since(quiet));
    const more = thrown.sounds.filter((s) => !quiet.sounds.includes(s));
    expect(more.filter((s) => tickOf(s) < thrown.hits[0]! || / line /.test(s)), "the sounds more are the ball's own: none before the hit, none a line").toEqual([]);
    expect(quiet.sounds.filter((s) => !thrown.sounds.includes(s)), "no sound of the night with nothing thrown is missing").toEqual([]);
    expect(thrown.lines, "the lines, the whole night").toEqual(quiet.lines);
    expect(thrown.lines.length, "there are lines to compare").toBeGreaterThan(0);
    expect(thrown.lines.filter((l) => !l.endsWith("cut=null")), "no line is cut").toEqual([]);

    // 4. CONTINUITY.
    expect(thrown.rows.map((r) => r.tick), "the same ticks are drawn in both nights").toEqual(quiet.rows.map((r) => r.tick));
    expect(thrown.rows[thrown.rows.length - 1]!.tick, "the act that cuts is drawn to its end").toBeGreaterThan(cut!.until);
    const steps = (x: typeof quiet, part: "L" | "R" | "H") => x.rows.slice(1).map((r, i) => ({ tick: r.tick, mm: mm(r[part], x.rows[i]![part]), action: r.action })).filter((r) => r.tick > take.until && r.tick <= cut!.until + 1);
    const most = (xs: { tick: number; mm: number; action: string }[]) => xs.reduce((m, r) => (r.mm > m.mm ? r : m));
    const out: string[] = [];
    for (const part of ["L", "R"] as const) {
      const t = most(steps(thrown, part)), q = most(steps(quiet, part));
      expect(t.mm, `${part} wrist's longest step, tick ${t.tick} (${t.action})`).toBeLessThanOrEqual(BAR_MM);
      out.push(`${part} wrist's longest step ${t.mm.toFixed(1)} mm tick ${t.tick} (${t.action}); nothing thrown ${q.mm.toFixed(1)} mm tick ${q.tick} (${q.action})`);
      const end = (x: typeof quiet) => x.rows.find((r) => r.tick === cut!.until + 1)![part];
      expect(end(thrown), `${part} wrist at the end of the act that cuts: where the night with nothing thrown has it`).toEqual(end(quiet));
    }
    const th = most(steps(thrown, "H")), qh = most(steps(quiet, "H"));
    out.push(`head's longest step ${th.mm.toFixed(1)} mm tick ${th.tick} (${th.action}); nothing thrown ${qh.mm.toFixed(1)} mm tick ${qh.tick} (${qh.action}) [printed, the build has no limit for it]`);
    const away = (part: "L" | "R" | "H") => {
      const a = thrown.rows.map((r, i) => ({ tick: r.tick, mm: mm(r[part], quiet.rows[i]![part]) })).filter((r) => r.mm > 0);
      if (a.length === 0) return `${part} never away from its place of the night with nothing thrown`;
      const b = a.reduce((m, r) => (r.mm > m.mm ? r : m));
      return `${part} away from its place of the night with nothing thrown at most ${b.mm.toFixed(1)} mm on ${b.tick}, last away on ${a[a.length - 1]!.tick}`;
    };

    // PRINTED, NOT HELD: how much of the answer is played.
    console.log(`MEASURED (${name}; lighter pressed on step ${press}): take ${take.since}-${take.until}, toss asked ${thrown.tossAsked}, hit ${thrown.hits[0]}, his move ${move}, answer ${answer.since}-${answer.until}, cut by "${cut!.action}" ${cut!.since}-${cut!.until}: ${cut!.since - answer.since} of ${answer.until - answer.since} ticks of the answer played\n  game happenings ${thrown.game.length}/${quiet.game.length}, lines ${thrown.lines.length}/${quiet.lines.length}, sounds from ${answer.since} ${since(thrown).length}/${since(quiet).length}, stops ${stops(thrown).length}/${stops(quiet).length}; sounds more: ${more.map((s) => s.split(" src=")[0]).join(" | ") || "none"}\n  things done thrown: ${thrown.done.join(", ")}; nothing thrown: ${quiet.done.join(", ")}\n  drawn ${thrown.rows[0]!.tick}..${thrown.rows[thrown.rows.length - 1]!.tick}, steps held ${take.until + 1}..${cut!.until + 1}: ${out.join("\n  ")}\n  ${away("L")}\n  ${away("R")}\n  ${away("H")}`);
  });
});
