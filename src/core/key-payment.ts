// Same-step evidence only. Neither receipt is part of a world, a replay
// input or a decision. A copied move or event has no receipt.
import type { Inputs, Thing, Vec3, World } from "./world";

type Move = World["hands"]["moves"][number];
type Event = World["game"]["happenings"][number];
type Price = {
  world: World; tick: number; hand: number; press: string; move: Move;
  action: "ante" | "bet" | "raise" | "call"; stacks: number; dollars: number;
};
const priced = new WeakMap<Move, Price>();
const paid = new WeakMap<Event, { key: Price; at: Vec3 }>();

// Called only after readShortcut validated this exact prompt and the
// reader admitted a fresh key, not a deferred or partly physical push.
export function notePaymentKey(world: World, move: Move, press: string, value: number) {
  const view = world.game.view;
  if (!view || move.do !== "push_stacks" || !Number.isSafeInteger(move.stacks) || move.stacks <= 0) return;
  const action = world.game.pending?.what === "ante" ? "ante" :
    view.toCallStacks === 0 ? "bet" : move.stacks > view.toCallStacks ? "raise" : "call";
  if (action === "ante" ? !press.endsWith(":ante:a") :
      !press.endsWith(":turn:b") && !(action === "call" && press.endsWith(":turn:a"))) return;
  priced.set(move, { world, tick: world.tick, hand: view.handNumber, press, move, action,
    stacks: move.stacks, dollars: move.stacks * value });
}

function matches(w: Readonly<World>, e: Event, key: Price) {
  if (e.kind !== "ante_paid" && e.kind !== "move") return false;
  const r = w.hands.more.reader;
  return key.world === w && w.mode === "live" && w.hands.autoplay === false &&
    w.tick === key.tick && e.tick === key.tick && e.hand === key.hand &&
    w.hands.moves.length === 1 && w.hands.moves[0] === key.move &&
    key.move.do === "push_stacks" && key.move.stacks === key.stacks &&
    w.hands.presses.length === 0 && !w.things.owed?.length && w.things.owedTaken?.tick !== w.tick &&
    r.toldStacks === 0 && r.seenStacks === "" && (r.unsettledStacks ?? 0) === 0 &&
    !r.afterChange && r.shortcutPaymentTick !== key.tick &&
    (e.kind === "ante_paid" ? key.action === "ante" :
      e.move === key.action && e.stacksSlidBack === 0) &&
    e.seat === "You" && e.stacks === key.stacks && e.dollars === key.dollars &&
    w.game.happenings.filter(h => h === e).length === 1 &&
    w.game.happenings.every(h => h.tick === key.tick && h.hand === key.hand &&
      (h === e || h.kind === "turn_started" || h.kind === "betting_round_ended" ||
       h.kind === "line_said" || h.kind === "tell_shows" || h.kind === "tell_stops" || h.kind === "nudge_due"));
}

// Snapshot by object identity before pushToPot changes ownership. Only
// its actual return value selects the pieces, in transfer order.
export function beforeKeyPush(w: World, e: Event) {
  const move = w.hands.moves?.[0];
  const key = priced.get(move);
  if (!key) return;
  priced.delete(move);
  if (!matches(w, e, key)) return;
  const lying = new Map<Thing, Vec3>();
  for (const t of w.things.list) {
    if (t?.kind !== "stack" || t.owner !== "You" || t.where !== "table" || t.heldBy !== null ||
        t.asleep !== true || t.data?.spot !== "pile" || t.data.path !== false ||
        t.data.potWait !== undefined || t.data.potThen !== undefined || t.data.owedTick !== undefined ||
        t.data.mvKind === "change_out" || t.data.mvKind === "take_back" ||
        w.things.happened.some(h => h.what === "landed" && h.id === t.id) ||
        !Array.isArray(t.p) || t.p.length !== 3 || !t.p.every(Number.isFinite)) continue;
    if (lying.has(t)) return;
    lying.set(t, [...t.p]);
  }
  return (taken: readonly Thing[]) => {
    if (taken.length !== key.stacks) return;
    const at: Vec3 = [0, 0, 0];
    for (const t of taken) {
      const p = lying.get(t);
      if (!p || t.owner !== null || t.data.spot !== "pot" || t.data.path !== true || t.heldBy !== null) return;
      lying.delete(t);
      for (let i = 0; i < 3; i++) at[i] += p[i];
    }
    for (let i = 0; i < 3; i++) at[i] /= taken.length;
    if (at.every(Number.isFinite)) paid.set(e, { key, at });
  };
}

export function takeKeyOrigin(w: Readonly<World>, inputs: Inputs, e: Event): Vec3 | undefined {
  const receipt = paid.get(e);
  if (!receipt) return;
  paid.delete(e);
  const early = w.things.shownEarly;
  if (!early || early.tick !== w.tick + 1 || !Number.isInteger(early.n) ||
      early.n > w.game.happenings.length || w.game.happenings.indexOf(e) >= early.n ||
      inputs?.tick !== w.tick || inputs.presses?.length !== 1 || inputs.presses[0] !== receipt.key.press ||
      !matches(w, e, receipt.key)) return;
  return receipt.at;
}
