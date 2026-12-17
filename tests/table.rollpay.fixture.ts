// THE FIXTURE of tests/table.roll-whole.test.ts and tests/table.roll-keep.test.ts (not a test itself): one night in
// which a price is debited on the tick the player's roll is broken for it, read tick by tick.
//
// THE NIGHT: the engine's own night (preset night.first, seed 1987 or, asked for, seed 2 with t0 = 4309; the game's autoplay, the dealer's built hand
// registered as the film has it), stepped to the first quiet tick of the first hand's draw (t0 = 4408). Three
// things are pressed 30, 40 and 50 ticks on (boombox 5, camera 4, extinguisher 4: the player's loose stacks are
// then all spent and he has his one roll), and a fourth thing `last` ticks after t0. CONSTRUCTED: the presses are
// scripted (no finger path), the hands are the still hands, a Leave is pressed at a STATE of the night read before
// the step. No source is changed for it.
import { config } from "../src/core/config";
import { createEngine } from "../src/core/engine";
import { makeSystems } from "../src/core/systems";
import { stillInputs, type World } from "../src/core/world";
import { moneyOf, potOf, worthOf } from "../src/scenes/table/money";
import { owedStacksOf } from "../src/scenes/table/owed";
import { owedBackOf } from "../src/scenes/table/owedback";
import { seatThree } from "../src/scenes/men/nightwrists.tool";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { readTheList } from "../src/sound/testing/listread";

const SEATS = ["You", "Sal", "Vince", "Donnie"] as const;
const quiet = (w: World): boolean =>
  w.men.Sal.action === "idle" && w.things.waitingDeal === null && !w.things.list.some((t) => t && (t.kind === "card" || t.kind === "stack") && t.data.path === true);

export type Seen = { w: World; taken: number; handed: number; rowLeft: number | null; keptOpen: number; rollAway: boolean };
export type Plan = { item: string; last?: number; leave?: (s: Seen) => boolean; ticks?: number; seed?: 1987 | 2 };

/** What one night showed. Every tick is the tick stepped. */
export type Night = {
  /** the fourth price: [what, stacks, tick] */
  debit: [string, number, number];
  /** ticks the game said `roll_broken` */
  rollBroken: number[];
  /** stacks made after t0: [id, tick first seen, "kept" | "change" | "pot"] */
  made: [string, number, string][];
  /** the tick the roll is first `where "away"` */
  rollAway: number;
  /** the fourth price's takes: [tick, stacks' ids] */
  takes: [number, string[]][];
  /** the fourth price's stacks settled hand to hand out of the roll (the trial's `owedHanded`; no felt take): [tick, ids] */
  settled: [number, string[]][];
  /** ticks the dealer began "take the money" from the debit on */
  takeActions: number[];
  /** the first tick every stack of the change not gone to the pot lies in the player's pile */
  changeLying: number;
  /** [uid, tick] of the fourth thing handed over, or null */
  handed: [string, number] | null;
  /** the pot's first award after the debit (the pot's count falls to 0), and the player's next ante */
  potAwarded: number;
  /** player_left: [tick, givenBack dollars, or null when the event carries none], or null */
  left: [number, number | null] | null;
  /** owedBack as said: [tick, ids] */
  backs: [number, string[]][];
  /** money_spent or a thing handed over after the Leave */
  afterLeave: string[];
  /** a kept stack in the pot, on a way, in a hand or anywhere but his keeping while open */
  keptBad: string[];
  /** ticks, from the debit's on, the felt less what is owed plus what is on its way back is not the game's */
  off: number[];
  /** at the end: the player's stacks by the game; felt = game for every seat and the pot; rows left */
  end: { you: number; whole: boolean; rows: number; over: boolean };
};

export const night = async (plan: Plan, takeAway: (() => void)[]): Promise<Night> => {
  await readTheList();
  const seated = await seatThree("rough");
  takeAway.push(registerSalHandSteps(seated.men.Sal as never, config));
  const set = makeSystems();
  const engine = createEngine({ seed: plan.seed ?? 1987, mode: "capture", preset: "night.first", config, systems: set.systems, autoplay: true });
  const w = engine.world as World;
  for (let i = 0; i < 15000 && w.game.view?.stage !== "before_draw"; i++) engine.step(1);
  for (let i = 0; i < 3000 && !quiet(w); i++) engine.step(1);
  const t0 = w.tick;
  const quietAt = plan.seed === 2 ? 4309 : 4408;
  if (t0 !== quietAt) throw Error(`the quiet tick is ${t0}, not ${quietAt}`);
  const money0 = new Set(w.things.list.filter((t) => t && (t.kind === "stack" || t.kind === "roll")).map((t) => t.id));
  const due = new Map<number, string[]>([[t0 + 30, ["shop.buy:boombox"]], [t0 + 40, ["shop.buy:camera"]], [t0 + 50, ["shop.buy:extinguisher"]], [t0 + (plan.last ?? 60), [`shop.buy:${plan.item}`]]]);
  let leaveNow = false;
  let pressed = -1;
  engine.setSource({
    name: "scripted",
    at: (tick) => ({ ...stillInputs(tick, config), presses: [...(due.get(tick) ?? []), ...(leaveNow && pressed < 0 ? ((pressed = tick), ['move:{"do":"leave"}']) : [])] }),
  });
  const n: Night = { debit: ["", 0, -1], rollBroken: [], made: [], rollAway: -1, takes: [], settled: [], takeActions: [], changeLying: -1, handed: null, potAwarded: -1, left: null, backs: [], afterLeave: [], keptBad: [], off: [], end: { you: -1, whole: false, rows: -1, over: false } };
  let spends = 0;
  let salWas = "";
  let potWas = 0;
  const seen: Seen = { w, taken: 0, handed: 0, rowLeft: null, keptOpen: 0, rollAway: false };
  for (let i = 0; i < (plan.ticks ?? 5200) && !w.game.over; i++) {
    if (!leaveNow && plan.leave && n.debit[2] >= 0) leaveNow = plan.leave(seen);
    engine.step(1);
    const T = w.tick - 1;
    for (const e of w.game.happenings) {
      const x = e as unknown as { kind: string; what?: string; stacks?: number; to?: string; givenBack?: number };
      if (x.kind === "money_spent") {
        spends++;
        if (spends === 4) n.debit = [String(x.what), Number(x.stacks), T];
        if (n.left) n.afterLeave.push(`spent ${String(x.what)}@${T}`);
      }
      if (x.kind === "roll_broken") n.rollBroken.push(T);
      if (x.kind === "player_left") n.left = [T, typeof x.givenBack === "number" ? x.givenBack : null];
    }
    const act = String(w.men.Sal.action);
    if (act !== salWas && act === "take the money" && n.debit[2] >= 0) n.takeActions.push(T);
    salWas = act;
    for (const t of w.things.list) {
      if (!t || (t.kind !== "stack" && t.kind !== "roll")) continue;
      if (!money0.has(t.id) && !n.made.some((m) => m[0] === t.id)) n.made.push([t.id, T, typeof t.data.kept === "number" ? "kept" : t.data.spot === "pot" ? "pot" : "change"]);
      if (typeof t.data.kept === "number") {
        const open = typeof t.data.keptDone !== "number";
        if (t.data.spot === "pot" || (open && !(t.where === "man" && t.data.spot === "pile" && t.owner === "You" && t.data.path !== true && t.heldBy === null))) n.keptBad.push(`${t.id}@${T}`);
      }
    }
    const roll = w.things.list.find((t) => t && t.id === "roll.You.0");
    if (n.rollAway < 0 && roll?.where === "away") n.rollAway = T;
    const taken = w.things.owedTaken;
    if (taken?.tick === T) for (const r of w.things.owedTakes ?? []) if (r.n === 4) n.takes.push([T, [...r.things]]);
    // Hand to hand out of the roll (the trial's own list; none without the trial): never said as a take.
    for (const r of (w.things as { owedHanded?: { tick: number; n: number; things: string[] }[] }).owedHanded ?? []) if (r.tick === T && r.n === 4 && !n.settled.some((x) => x[0] === T)) n.settled.push([T, [...r.things]]);
    const back = w.things.owedBack;
    if (back && back.tick !== n.backs[n.backs.length - 1]?.[0]) n.backs.push([back.tick, [...back.things]]);
    const fourth = w.shop.bought.find((b) => b.uid === "bought.4");
    if (fourth && !n.handed) {
      n.handed = ["bought.4", T];
      if (n.left) n.afterLeave.push(`handed bought.4@${T}`);
    }
    const change = n.made.filter((m) => m[2] !== "kept").map((m) => w.things.list.find((t) => t && t.id === m[0])!).filter((t) => t.data.spot !== "pot" && t.data.spot !== "gone" && t.owner === "You");
    if (n.changeLying < 0 && n.made.length > 0 && change.length > 0 && change.every((t) => t.where === "table" && t.data.spot === "pile" && t.data.path !== true)) n.changeLying = T;
    const v = w.game.view!;
    if (n.debit[2] >= 0 && n.potAwarded < 0 && potWas > 0 && v.potStacks === 0) n.potAwarded = T;
    potWas = v.potStacks;
    const felt = [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))];
    const game = [...SEATS.map((s) => v.seats[s].stacks), v.potStacks];
    if (n.debit[2] >= 0 && [felt[0]! - owedStacksOf(w.things) + owedBackOf(w).length, ...felt.slice(1)].join() !== game.join()) n.off.push(T);
    const row = (w.things.owed ?? []).find((r) => r.n === 4);
    seen.taken = [...n.takes, ...n.settled].reduce((a, t) => a + t[1].length, 0);
    seen.handed = w.shop.bought.length;
    seen.rowLeft = row ? row.stacks : null;
    seen.keptOpen = w.things.list.filter((t) => t && typeof t.data.kept === "number" && typeof t.data.keptDone !== "number").length;
    seen.rollAway = n.rollAway >= 0;
  }
  const v = w.game.view!;
  n.end = {
    you: v.seats.You.stacks,
    whole: [...SEATS.map((s) => worthOf(moneyOf(w.things, s))), worthOf(potOf(w.things))].join() === [...SEATS.map((s) => v.seats[s].stacks), v.potStacks].join(),
    rows: (w.things.owed ?? []).length,
    over: w.game.over === true,
  };
  return n;
};
