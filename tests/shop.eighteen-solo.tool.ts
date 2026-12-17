// A TOOL, NOT A TEST (the lead's B9888, Dec 17, 2026: "identify if any of the 18 actual buys still cannot be
// received, used, set down or cleared in normal solo play (same loaded list). Give me that short list, with exact
// repros"). It measures and prints; it asserts nothing and changes nothing. Run:
//   SOLO_ITEMS='["lighter","glass"]' SOLO_AUTOPLAY=1 npx tsx tests/shop.eighteen-solo.tool.ts
// ONE NIGHT A THING (night.later, seed 1987, the sound's list read, the game's own dealer and men; SOLO_AUTOPLAY=1:
// the made-up player plays the cards). The player's hands are the hands' own scripted source; the only presses are
// the card's own `shop.buy:<item>`. No thing is USED here (uses by hands are tests/shop.by-hands.test.ts).
//   RECEIVED  the thing pressed on step 30 is the player's (`world.shop.bought`) and every piece of it is at rest
//   TAKEN     the hand on its side takes the first piece (the script's `take`); the ticks the hand holds it of 150
//   SET DOWN  the same hand lays it down where it was served (the script's `put`); 240 ticks on it is on the table
//             or the floor, in no hand, at rest; how far from where it was laid
//   CLEARED   more is bought, one order at a time when the line is empty (darts, darts, then lighters), until the
//             thing leaves the room: by Sal's hand (`world.shop.takeOff` names a piece of it) or by the cap
//             (`world.shop.gone` names its order); the tick every piece of it is away
// Every number is a tick or a metre read from the world. A headset: UNKNOWN; nothing is called MET.
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, World } from "../src/core/world";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { SAL_REACH, servePalm, serveSide } from "../src/scenes/table/bought";
import { kindOf, qUnit } from "../src/scenes/table/kinds";
import { mayTakeOff, TAKE_WAY } from "../src/scenes/table/takeoff";
import { capSees } from "../src/shop/cap";
import { SHOP_ITEMS } from "../src/shop/catalog";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.SOLO_SEED ?? 1987);
const AUTOPLAY = process.env.SOLO_AUTOPLAY === "1";
// SOLO_LOOK=1: from the set-down on the head looks round as pipeline/look/bench/shop_tools/capnights.ts makes it
// (--head sweep: 600 ticks at the table, a turn of 170 degrees to the player's left at 8 degrees a tick, 60 away).
const LOOK = process.env.SOLO_LOOK === "1";
const EYE = [0, config.seat.eyeHeightM, config.seat.tableDiameterM / 2 + 0.3];
const headQ = (yawDeg: number, pitchDeg: number): [number, number, number, number] => {
  const y = (yawDeg * Math.PI) / 360;
  const p = (pitchDeg * Math.PI) / 360;
  return [Math.cos(y) * Math.sin(p), Math.sin(y) * Math.cos(p), -Math.sin(y) * Math.sin(p), Math.cos(y) * Math.cos(p)];
};
const SWEEP = { rest: 600, yaw: 170, step: 8, away: 60 } as const;
const sweepYaw = (tick: number): number => {
  const turn = Math.ceil(SWEEP.yaw / SWEEP.step);
  const t = tick % (SWEEP.rest + 2 * turn + SWEEP.away);
  if (t < SWEEP.rest) return 0;
  if (t < SWEEP.rest + turn) return Math.min(SWEEP.yaw, (t - SWEEP.rest + 1) * SWEEP.step);
  if (t < SWEEP.rest + turn + SWEEP.away) return SWEEP.yaw;
  return Math.max(0, SWEEP.yaw - (t - SWEEP.rest - turn - SWEEP.away + 1) * SWEEP.step);
};
const degreesOff = (head: { p: readonly number[]; q: readonly number[] }, at: readonly number[]): number => {
  const [x, y, z, w] = head.q as number[];
  const ahead = [-(2 * (x! * z! + w! * y!)), -(2 * (y! * z! - w! * x!)), -(1 - 2 * (x! * x! + y! * y!))];
  const d = [at[0]! - head.p[0]!, at[1]! - head.p[1]!, at[2]! - head.p[2]!];
  const cos = (ahead[0]! * d[0]! + ahead[1]! * d[1]! + ahead[2]! * d[2]!) / (Math.hypot(...ahead) * Math.hypot(...d));
  return (Math.acos(Math.max(-1, Math.min(1, cos))) * 180) / Math.PI;
};
/** The table's own sum in mayTakeOff (src/scenes/table/takeoff.ts): how far Sal's palm would be for this thing as it lies, against his fingertips' reach and the slack. */
const reachOf = (t: Thing): string => {
  const q = qUnit(t.q);
  const yaw = 2 * Math.atan2(q[1], q[3]);
  const palm = servePalm(kindOf(t.kind), serveSide(t.p[0]!), [t.p[0]!, t.p[2]!], yaw);
  return `yaw ${((yaw * 180) / Math.PI).toFixed(0)} degrees, his palm ${mm(palm.far)} mm against ${mm(SAL_REACH.fingertipM)} + ${mm(TAKE_WAY.reachSlackM)} mm`;
};
const MOST = Number(process.env.SOLO_TICKS ?? 16000);
const FILLERS = ["darts", "darts", "lighter", "lighter", "lighter", "lighter", "lighter", "lighter", "lighter", "lighter"];
const far = (a: readonly number[], b: readonly number[]): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!);
const mm = (v: number): string => (v * 1000).toFixed(0);

const one = (item: string): string => {
  const night = startNight({ preset: "night.later", seed: SEED, ...(AUTOPLAY ? { autoplay: true } : {}) });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs; add(steps: ScriptStep[]): void };
  let n = 0;
  let press: string | null = null;
  let looking = false;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: Readonly<World>): Inputs { const inputs = hands.at(tick, w); if (n === 30) inputs.presses.push(`shop.buy:${item}`); if (press) { inputs.presses.push(press); press = null; } if (looking) { const yaw = sweepYaw(n); inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head; } n++; return inputs; } } as unknown as InputSource);
  const notes: string[] = [];
  const events: string[] = [];
  let seenEvents = 0;
  let uid: string | null = null;
  const pieces = (): Thing[] => (uid ? world.things.list.filter((t) => t.data?.bought === uid) : []);
  const named: string[] = [], gone: string[] = [];
  let debits = 0;
  const step = (k: number, each?: () => boolean): boolean => {
    for (let i = 0; i < k; i++) {
      night.engine.step(1);
      for (const h of world.game.happenings as readonly { kind: string; to?: string }[]) if (h.kind === "money_spent" && h.to === "house") debits++;
      const all = night.set.shop.dispatchedEvents();
      for (; seenEvents < all.length; seenEvents++) { const e = String(all[seenEvents]!.event); if (e.startsWith("buy.short") || e.startsWith("buy.full") || e.includes("full")) events.push(`${world.tick} ${e}`); }
      const off = world.shop.takeOff as { thing?: string; since?: number } | null | undefined;
      if (off?.thing && !named.includes(`${off.thing}@${off.since}`)) named.push(`${off.thing}@${off.since}`);
      for (const g of (world.shop.gone ?? []) as readonly string[]) if (!gone.includes(`${g}@${world.tick}`)) gone.push(`${g}@${world.tick}`);
      if (each && each()) return true;
      if (world.game.over) return false;
    }
    return false;
  };
  // RECEIVED
  const got = step(4000, () => {
    const row = (world.shop.bought ?? []).find((b) => b.item === item);
    if (row) uid = row.uid;
    const p = pieces();
    return !!row && p.length > 0 && p.every((t) => t.asleep && t.where !== "air" && t.where !== "away");
  });
  if (!got) return `${item}: NOT RECEIVED by tick ${world.tick}: orders ${JSON.stringify((world.shop.orders ?? []).map((o) => o.item))}, serve ${world.shop.serve ? world.shop.serve.phase : "none"}, debits ${debits}, the night over ${String(world.game.over)}, events ${events.join(", ") || "none"}`;
  const receivedAt = world.tick;
  const first = pieces()[0]!;
  const lay = [...first.p];
  notes.push(`RECEIVED tick ${receivedAt}: ${pieces().length} piece(s), ${pieces().map((t) => `${t.id} ${t.where} (${t.p.map((v) => v.toFixed(3)).join(", ")}) ${t.where === "table" ? `[${reachOf(t)}, mayTakeOff ${String(mayTakeOff(world.things.list, t))}]` : ""}`).join("; ")}; debits ${debits}`);
  step(60);
  // TAKEN
  const side: HandSide = first.p[0]! < 0 ? "left" : "right";
  hands.add([{ do: "take", hand: side, thing: first.id }]);
  let held = 0;
  step(150, () => { if (world.hands[side].holds === first.id) held++; return false; });
  const inHand = world.hands[side].holds === first.id;
  notes.push(`TAKEN by the ${side} hand: held ${held} of 150 ticks, ${inHand ? `in the hand at the end (where ${first.where})` : `NOT in the hand at the end (where ${first.where}, the hand holds ${String(world.hands[side].holds)})`}`);
  // SET DOWN
  if (inHand) {
    hands.add([{ do: "put", hand: side, at: [lay[0]!, lay[2]!] }, { do: "rest", hand: side }]);
    let letGo: number | null = null;
    step(240, () => { if (letGo === null && world.hands[side].holds !== first.id) letGo = world.tick; return false; });
    const t = world.things.list.find((x) => x.id === first.id);
    notes.push(`SET DOWN: ${letGo === null ? "NEVER LET GO in 240 ticks" : `let go tick ${letGo}`}; 240 ticks on: ${t ? `where ${t.where}, held by ${String(t.heldBy)}, ${t.asleep ? "at rest" : "NOT at rest"}, ${mm(far(t.p, lay))} mm from where it was served, y ${t.p[1]!.toFixed(3)}` : "THE THING IS NOT IN THE LIST"}`);
  } else notes.push("SET DOWN: not tried, the hand does not hold it");
  // CLEARED
  const awayAll = (): boolean => pieces().length === 0 || pieces().every((t) => t.where === "away");
  let pressed = 0, clearedAt: number | null = null;
  const lineEmpty = (): boolean => (world.shop.orders ?? []).length === 0 && !world.shop.serve && (world.shop.held ?? []).length === 0 && !world.shop.takeOff;
  let quiet = 0;
  looking = LOOK;
  step(MOST - world.tick, () => {
    if (awayAll()) { clearedAt = world.tick; return true; }
    quiet = lineEmpty() ? quiet + 1 : 0;
    if (quiet === 30 && pressed < FILLERS.length) press = `shop.buy:${FILLERS[pressed++]}`;
    return false;
  });
  const mineNamed = named.filter((x) => pieces().some((t) => x.startsWith(`${t.id}@`)) || x.startsWith(`${uid}`));
  const mineGone = gone.filter((x) => x.startsWith(`${uid}@`));
  const view = world.game.view;
  notes.push(`CLEARED: ${clearedAt === null ? `NOT CLEARED by tick ${world.tick}` : `every piece away on tick ${clearedAt}`}; ${pressed} more orders pressed (${FILLERS.slice(0, pressed).join(", ")}); named for Sal's hand: ${mineNamed.join(", ") || "none of it"}${named.length > mineNamed.length ? ` (others named: ${named.filter((x) => !mineNamed.includes(x)).join(", ")})` : ""}; named by the cap: ${mineGone.join(", ") || "none of it"}; bought ${JSON.stringify((world.shop.bought ?? []).map((b) => b.item))}; in line ${JSON.stringify((world.shop.orders ?? []).map((o) => o.item))}; debits ${debits}; the player's dollars ${view ? view.seats.You.dollars : "?"}; the night over ${String(world.game.over)}; events ${events.join(", ") || "none"}; pieces at the end ${pieces().map((t) => `${t.id} ${t.where}${t.where === "away" ? "" : ` [the table's mayTakeOff ${String(mayTakeOff(world.things.list, t))}; the cap sees it ${String(capSees(world.hands.head, t.p))}, ${degreesOff(world.hands.head, t.p).toFixed(0)} degrees off straight ahead; q (${t.q.map((v) => v.toFixed(2)).join(", ")}); tip ${String(t.data?.tip)}, rest ${String(t.data?.rest)}, on ${String(t.data?.on)}, ${reachOf(t)}, asleep ${String(t.asleep)}, p (${t.p.map((v) => v.toFixed(3)).join(", ")})]`}`).join(", ") || "none in the list"}`);
  return `${item} (seed ${SEED}, ${AUTOPLAY ? "the made-up player plays" : "no player at the cards"}${LOOK ? ", the head looks round" : ""}):\n  ${notes.join("\n  ")}`;
};

const main = async (): Promise<void> => {
  await readTheList();
  const items = JSON.parse(process.env.SOLO_ITEMS ?? JSON.stringify(SHOP_ITEMS.map((i) => i.id))) as string[];
  for (const item of items) console.log(one(item));
};
void main();
