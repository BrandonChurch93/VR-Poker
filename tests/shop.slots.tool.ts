// A TOOL, NOT A TEST (the lead's B9904, Dec 17, 2026: "isolate the darts order left with one at 16000, checking why
// the cap didn't remove it, and what happens to a fourth same-kind buy and the eighth slot (both looking and with
// eyes turned)"). It measures and prints; it asserts nothing, changes nothing and moves no thing. Run:
//   SLOTS_BUYS='["darts","darts","darts","darts","lighter"]' SLOTS_LAY=1 SLOTS_LOOK=0 npx tsx tests/shop.slots.tool.ts
// One night (night.later, SLOTS_SEED 1987, the list read, the made-up player at the cards, the hands' own scripted
// source). The buys are the card's own presses, each pressed when the line has been empty 30 ticks (the first on
// step 30). SLOTS_LAY=1: when the first order lies, the hand on its side takes its first piece and lays it back at
// its own place (the script's take and put). SLOTS_LOOK=1: from then on the head looks round as
// pipeline/look/bench/shop_tools/capnights.ts makes it (600 ticks at the table, 170 degrees to the left, 60 away).
// Printed: each order's press, debit, row, rest and leaving; each thing Sal's hand or the cap is asked to take;
// every change of the table's mayTakeOff for a standing bought thing; the most bought things standing at once.
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { HandSide, Inputs, InputSource, Thing, World } from "../src/core/world";
import { scriptedHands, type ScriptStep } from "../src/hands/sources/scripted";
import { tablePort } from "../src/hands/table-port";
import { SAL_REACH, servePalm, serveSide } from "../src/scenes/table/bought";
import { hasKind, kindOf, qUnit } from "../src/scenes/table/kinds";
import { footprintOf, gapBetween } from "../src/scenes/table/landing";
import { TABLE } from "../src/scenes/table/layout";
import { mayTakeOff, TAKE_WAY } from "../src/scenes/table/takeoff";
import { capSees, SHOP_CAP } from "../src/shop/cap";
import { plateFromWorld, plateText } from "../src/shop/plate";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.SLOTS_SEED ?? 1987);
const BUYS = JSON.parse(process.env.SLOTS_BUYS ?? '["darts","darts","darts","darts","lighter"]') as string[];
const LAY = process.env.SLOTS_LAY !== "0";
const LOOK = process.env.SLOTS_LOOK === "1";
const MOST = Number(process.env.SLOTS_TICKS ?? 16000);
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
const mm = (v: number): string => (v * 1000).toFixed(0);
/** The table's own sum in mayTakeOff (src/scenes/table/takeoff.ts): Sal's palm for this thing as it lies, against his fingertips' reach and the slack. */
const reachOf = (t: Thing): string => {
  const q = qUnit(t.q);
  const yaw = 2 * Math.atan2(q[1], q[3]);
  const palm = servePalm(kindOf(t.kind), serveSide(t.p[0]!), [t.p[0]!, t.p[2]!], yaw);
  return `yaw ${((yaw * 180) / Math.PI).toFixed(0)}, palm ${mm(palm.far)} of ${mm(SAL_REACH.fingertipM + TAKE_WAY.reachSlackM)} mm`;
};
/** Which line of the table's mayTakeOff says no (its own checks, in its own order; read only). */
const whyNot = (list: readonly Thing[], t: Thing): string => {
  if (!(t.where === "table" && t.heldBy === null && !t.data?.path)) return `it does not lie (where ${t.where}, held by ${String(t.heldBy)}, on a way ${String(!!t.data?.path)})`;
  if (typeof t.data.takeSince === "number") return "a take is under way";
  if (t.data.tip === true) return "it is tipped (data.tip)";
  const poly = footprintOf(t);
  for (const p of poly) if (Math.hypot(p[0], p[1]) > TABLE.feltRadius) return `not wholly on the felt (a corner ${mm(Math.hypot(p[0], p[1]))} mm out, the felt ${mm(TABLE.feltRadius)})`;
  const q = qUnit(t.q);
  const palm = servePalm(kindOf(t.kind), serveSide(t.p[0]!), [t.p[0]!, t.p[2]!], 2 * Math.atan2(q[1], q[3]));
  if (!(palm.far <= SAL_REACH.fingertipM + TAKE_WAY.reachSlackM)) return `beyond Sal's reach (palm ${mm(palm.far)} of ${mm(SAL_REACH.fingertipM + TAKE_WAY.reachSlackM)} mm)`;
  for (const g of list) {
    if (!g || g === t || g.id === t.id || !hasKind(g.kind) || !Array.isArray(g.p) || g.where === "away") continue;
    if (!(g.p[1]! > t.p[1]!)) continue;
    if (Math.hypot(g.p[0]! - t.p[0]!, g.p[2]! - t.p[2]!) > 0.6) continue;
    if (gapBetween(poly, footprintOf(g)) <= 0) return `${g.id} (${g.kind}, where ${g.where}, y ${g.p[1]!.toFixed(3)} over ${t.p[1]!.toFixed(3)}) is on it or over its outline`;
  }
  return "no line says no (speed?)";
};

const main = async (): Promise<void> => {
  await readTheList();
  const night = startNight({ preset: "night.later", seed: SEED, autoplay: true });
  const world = night.engine.world as World;
  const hands = scriptedHands(config, tablePort, night.engine.ctx.random, []) as unknown as { at(tick: number, w: Readonly<World>): Inputs; add(steps: ScriptStep[]): void };
  let n = 0;
  let press: string | null = null;
  let looking = false;
  night.setSource({ name: "scripted", gripBlend: 1, at(tick: number, w: Readonly<World>): Inputs { const inputs = hands.at(tick, w); if (press) { inputs.presses.push(press); press = null; } if (looking) { const yaw = sweepYaw(n); inputs.head = { p: EYE, q: headQ(yaw, -35 * (1 - yaw / SWEEP.yaw)) } as typeof inputs.head; } n++; return inputs; } } as unknown as InputSource);
  interface Row { item: string; pressed: number; standingAtPress: number; paid: number | null; uid: string | null; row: number | null; lies: number | null; left: string | null }
  const rows: Row[] = [];
  const log: string[] = [];
  const standing = (): Thing[] => world.things.list.filter((t) => typeof t.data?.bought === "string" && t.where !== "away");
  const may = new Map<string, number>();
  let pressed = 0, quiet = 30, most = 0, seenEvents = 0, lastOff = "", laid: "no" | "taking" | "putting" | "done" = LAY ? "no" : "done";
  let laySide: HandSide = "right", layId = "", layAt: number[] = [], layTick = 0;
  let spent = 0;
  const lineEmpty = (): boolean => (world.shop.orders ?? []).length === 0 && !world.shop.serve && (world.shop.held ?? []).length === 0 && !world.shop.takeOff;
  while (world.tick < MOST && !world.game.over) {
    quiet = lineEmpty() && (laid === "done" || pressed === 0) ? quiet + 1 : 0;
    if (quiet >= 30 && pressed < BUYS.length && press === null) { press = `shop.buy:${BUYS[pressed]}`; rows.push({ item: BUYS[pressed]!, pressed: world.tick + 1, standingAtPress: standing().length, paid: null, uid: null, row: null, lies: null, left: null }); pressed++; quiet = 0; }
    night.engine.step(1);
    const now = world.tick;
    most = Math.max(most, standing().length);
    for (const h of world.game.happenings as readonly { kind: string; to?: string; dollars?: number }[]) if (h.kind === "money_spent" && h.to === "house") { spent++; const r = rows.find((x) => x.paid === null && x.left === null); if (r) r.paid = now; }
    const bought = world.shop.bought ?? [];
    for (let i = 0; i < bought.length; i++) { const r = rows.filter((x) => x.left === null || x.uid !== null)[i]; if (r && r.uid === null) { r.uid = bought[i]!.uid; r.row = now; } }
    for (const r of rows) if (r.uid && r.lies === null) { const p = world.things.list.filter((t) => t.data?.bought === r.uid); if (p.length > 0 && p.every((t) => t.asleep && (t.where === "table" || t.where === "floor"))) r.lies = now; }
    const all = night.set.shop.dispatchedEvents();
    for (; seenEvents < all.length; seenEvents++) { const e = String(all[seenEvents]!.event); if (e.startsWith("buy.")) { log.push(`${now} event ${e}; standing ${standing().length}`); if (e.startsWith("buy.short") || e.startsWith("buy.full")) { const r = rows.find((x) => x.uid === null && x.left === null); if (r) r.left = `${e} on ${now}, plate ${plateText(plateFromWorld(world.shop, r.item))}`; } } }
    const off = world.shop.takeOff as { thing?: string; since?: number } | null | undefined;
    const offNow = off?.thing ? `${off.thing}@${off.since}` : "";
    if (offNow !== lastOff) { if (offNow) log.push(`${now} Sal's hand is named ${off!.thing} (since ${off!.since}); standing ${standing().length}; in line ${JSON.stringify((world.shop.orders ?? []).map((o) => o.item))}`); else log.push(`${now} the naming ends; ${lastOff.split("@")[0]} is ${world.things.list.find((t) => t.id === lastOff.split("@")[0])?.where ?? "not in the list"}`); lastOff = offNow; }
    for (const g of (world.shop.gone ?? []) as readonly string[]) log.push(`${now} the cap names order ${g} to go: ${world.things.list.filter((t) => t.data?.bought === g).map((t) => `${t.id} ${degreesOff(world.hands.head, t.p).toFixed(0)} degrees off`).join(", ")}`);
    // The table's answer for each bought thing at rest on the table: a "no" is printed when it has stood 60 ticks.
    for (const t of standing()) {
      if (t.where !== "table" || !t.asleep || t.heldBy !== null) { may.delete(t.id); continue; }
      if (mayTakeOff(world.things.list, t)) { const a = may.get(t.id); if (a !== undefined && now - a >= 60) log.push(`${now} mayTakeOff(${t.id}) true again, after ${now - a} ticks`); may.delete(t.id); continue; }
      if (!may.has(t.id)) may.set(t.id, now);
      else if (now - may.get(t.id)! === 60) log.push(`${now} mayTakeOff(${t.id}) false since ${may.get(t.id)}: ${whyNot(world.things.list, t)}; ${reachOf(t)}; the cap sees it ${String(capSees(world.hands.head, t.p))}, ${degreesOff(world.hands.head, t.p).toFixed(0)} degrees off`);
    }
    // The first piece of the first order: taken, laid back.
    if (laid === "no" && rows[0]?.lies !== null && rows[0]?.lies !== undefined && now >= rows[0].lies + 60) {
      const t = world.things.list.find((x) => x.data?.bought === rows[0]!.uid)!;
      laySide = t.p[0]! < 0 ? "left" : "right"; layId = t.id; layAt = [...t.p]; layTick = now;
      log.push(`${now} the ${laySide} hand is asked to take ${layId} (${reachOf(t)})`);
      hands.add([{ do: "take", hand: laySide, thing: layId }]); laid = "taking";
    } else if (laid === "taking" && now === layTick + 150) {
      log.push(`${now} the ${laySide} hand holds ${String(world.hands[laySide].holds)}`);
      hands.add([{ do: "put", hand: laySide, at: [layAt[0]!, layAt[2]!] }, { do: "rest", hand: laySide }]); laid = "putting";
    } else if (laid === "putting" && now === layTick + 390) {
      const t = world.things.list.find((x) => x.id === layId)!;
      log.push(`${now} laid back: ${layId} where ${t.where}, held by ${String(t.heldBy)}, ${t.asleep ? "at rest" : "NOT at rest"}, ${reachOf(t)}, mayTakeOff ${String(mayTakeOff(world.things.list, t))}${mayTakeOff(world.things.list, t) ? "" : `: ${whyNot(world.things.list, t)}`}`);
      laid = "done"; looking = LOOK;
    }
    if (pressed === BUYS.length && lineEmpty() && rows.every((r) => r.lies !== null || r.left !== null) && quiet > 600) break;
  }
  console.log(`night.later seed ${SEED}, autoplay; buys ${JSON.stringify(BUYS)}; the first piece ${LAY ? "taken and laid back" : "left as served"}; the head ${LOOK ? "looks round" : "stays on the table"}; read to tick ${world.tick}; the cap ${SHOP_CAP.things} things, ${SHOP_CAP.floorOrders} orders by the floor`);
  rows.forEach((r, i) => console.log(`  order ${i + 1} ${r.item}: pressed ${r.pressed} (standing ${r.standingAtPress}), paid ${r.paid ?? "never"}, row ${r.row ?? "never"}, lies ${r.lies ?? "never"}${r.lies !== null ? ` (+${r.lies - r.pressed})` : ""}${r.left ? `, LEFT THE LINE: ${r.left}` : ""}`));
  console.log(`  debits ${spent}; the player's dollars ${world.game.view?.seats.You.dollars}; most bought things standing at once ${most}; standing at the end ${standing().map((t) => `${t.id} ${t.where}`).join(", ") || "none"}; in line ${JSON.stringify((world.shop.orders ?? []).map((o) => o.item))}; the night over ${String(world.game.over)}`);
  for (const l of log) console.log(`  ${l}`);
};
void main();
