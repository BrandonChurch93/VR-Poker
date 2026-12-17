// A TOOL, NOT A TEST (the lead's B9904, Dec 17, 2026: "Check the bought bowl rim vs centre mouse with actual aim").
// It measures and prints; it asserts nothing, changes nothing and moves no thing. Run:
//   npx tsx tests/shop.bowl-aim.tool.ts            (BOWL_HAND=left|right|both, BOWL_LEAN=0 for no E, BOWL_SEED)
// One night a row (night.later, the list read): "peanuts" pressed on step 30, the real night serves the bowl, it
// comes to rest. Then the mouse alone, as a player uses it: the pointer is moved to a place of the picture, E leans
// (unless BOWL_LEAN=0), the pointer is put on the place again, the button goes down and stays down 120 ticks. The
// place is a point of the plane of the bowl's rim, so many mm from its axis toward the player (near), away from him
// (far), to his left or to his right, or the middle of the wall on his side; the pointer's place in the picture is
// the mouse's own screenOf of that point at that tick. The rule being looked at is the hands' own
// (src/hands/sources/mouse.ts, NUT: a press whose ray crosses the rim's plane within NUT.inM of the axis is on the
// peanuts; outside it, on the rim or the wall, it takes the bowl). Printed a row: the pointer, what each hand holds,
// the peanuts left in the bowl before and after, how far the bowl moved. A headset: UNKNOWN.
import { startNight } from "../src/capture/worldtake";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { config } from "../src/core/config";
import type { HandSide, Inputs, Thing, Vec3, World } from "../src/core/world";
import { NUT, mouseHands, mouseKeys, type MouseDo } from "../src/hands/sources/mouse";
import { tablePort } from "../src/hands/table-port";
import { kindOf } from "../src/scenes/table/kinds";
import { readTheList } from "../src/sound/testing/listread";

const SEED = Number(process.env.BOWL_SEED ?? config.seed);
const LEAN = process.env.BOWL_LEAN !== "0";
const HANDS: HandSide[] = process.env.BOWL_HAND === "left" ? ["left"] : process.env.BOWL_HAND === "both" ? ["right", "left"] : ["right"];
const RADII_MM = JSON.parse(process.env.BOWL_RADII ?? "[0,20,40,44,46,50,58,64,70]") as number[];
const SERVE_MOST = 2400;
const HOLD = Number(process.env.BOWL_HOLD ?? 120);
const code = (what: MouseDo): string => mouseKeys.keys.find((k) => k.do === what)!.codes[0]!;
const mm = (v: number): string => (v * 1000).toFixed(1);

interface Aim { name: string; at: (bowl: Thing) => Vec3; rimMm: number | null }
const half = kindOf("peanut_bowl").size[1] / 2;
const radius = kindOf("peanut_bowl").size[0] / 2;
const DIRS: { name: string; d: [number, number] }[] = [
  { name: "near", d: [0, 1] },
  { name: "far", d: [0, -1] },
  { name: "left", d: [-1, 0] },
  { name: "right", d: [1, 0] },
];
const AIMS: Aim[] = [];
for (const r of RADII_MM) {
  for (const dir of r === 0 ? [DIRS[0]!] : DIRS) {
    AIMS.push({ name: r === 0 ? "the axis on the rim's plane" : `${r} mm ${dir.name}`, rimMm: r, at: (b) => [b.p[0]! + (dir.d[0] * r) / 1000, b.p[1]! + half, b.p[2]! + (dir.d[1] * r) / 1000] });
  }
}
AIMS.push({ name: "the wall's middle on his side", rimMm: null, at: (b) => [b.p[0]!, b.p[1]!, b.p[2]! + radius] });
AIMS.push({ name: "the bowl's own middle (thing.p)", rimMm: null, at: (b) => [b.p[0]!, b.p[1]!, b.p[2]!] });

const one = (aim: Aim, hand: HandSide): string => {
  const night = startNight({ preset: "night.later", seed: SEED });
  const world = night.engine.world as World;
  const v1 = gameViews["room.v1"];
  const ahead: Vec3 = [v1.aim[0] - v1.from[0], v1.aim[1] - v1.from[1], v1.aim[2] - v1.from[2]];
  const mouse = mouseHands(config, tablePort, { fovDegrees: eyesFovDegrees(config, 16 / 9), aspect: 16 / 9, ahead });
  let n = 0;
  night.setSource({
    name: mouse.name,
    gripBlend: 1,
    at(tick: number, w: Readonly<World>): Inputs {
      const i = mouse.at(tick, w);
      if (n === 30) i.presses.push("shop.buy:peanuts");
      n++;
      return i;
    },
  } as Parameters<typeof night.setSource>[0]);
  const step = (k: number): void => { for (let i = 0; i < k; i++) night.engine.step(1); };
  const bowlOf = (): Thing | undefined => world.things.list.find((t) => typeof t.data?.bought === "string" && t.kind === "peanut_bowl");
  const ready = (): boolean => { const b = bowlOf(); return !!b && world.shop.bought.length === 1 && b.asleep === true && b.where === "table"; };
  while (world.tick < SERVE_MOST && !ready()) step(1);
  if (!ready()) return `${aim.name}, the ${hand} hand: the bowl is not at rest on the table by tick ${SERVE_MOST}`;
  const restTick = world.tick;
  step(60);
  const bowl = bowlOf()!;
  const lay: Vec3 = [bowl.p[0]!, bowl.p[1]!, bowl.p[2]!];
  const leftBefore = bowl.data.peanutsLeft;
  let x = 0;
  let y = -0.2;
  const go = (tx: number, ty: number, ticks: number): void => {
    const x0 = x;
    const y0 = y;
    for (let i = 1; i <= ticks; i++) {
      x = x0 + ((tx - x0) * i) / ticks;
      y = y0 + ((ty - y0) * i) / ticks;
      mouse.push(world.tick, { type: "move", x, y });
      step(1);
    }
  };
  const key = (what: MouseDo, down: boolean): void => mouse.push(world.tick, { type: "key", code: code(what), down });
  if (hand === "left") {
    key("switch", true);
    step(2);
    key("switch", false);
    step(10);
  }
  const point = aim.at(bowl);
  let s = mouse.screenOf(point);
  const inPicture = !!s && Math.abs(s[0]) <= 1 && Math.abs(s[1]) <= 1;
  if (!s || !inPicture) return `${aim.name}, the ${hand} hand: the place is not in the seat's picture (${s ? s.map((v) => v.toFixed(3)).join(", ") : "behind"})`;
  go(s[0], s[1], 24);
  step(10);
  if (LEAN) {
    key("lean", true);
    step(60);
  }
  for (const ticks of [18, 6]) {
    s = mouse.screenOf(point);
    if (s) go(s[0], s[1], ticks);
    step(10);
  }
  const pressedAt = world.tick;
  // What lies under the pointer as the press goes down: the line from the eyes through the place, and every thing
  // whose middle is no farther from that line than its own radius (25 mm at least), the nearest to the line first.
  // (The mouse's own pick is its `pointed`, src/hands/sources/mouse.ts; this is a reading beside it, not its code.)
  const eye = world.hands.head.p as number[];
  const to = [point[0] - eye[0]!, point[1] - eye[1]!, point[2] - eye[2]!];
  const toLen = Math.hypot(to[0]!, to[1]!, to[2]!);
  const d = to.map((v) => v / toLen);
  const under = world.things.list
    .filter((t) => t && Array.isArray(t.p) && t.where !== "away" && t.where !== "hand")
    .map((t) => {
      const rel = [t.p[0]! - eye[0]!, t.p[1]! - eye[1]!, t.p[2]! - eye[2]!];
      const along = rel[0]! * d[0]! + rel[1]! * d[1]! + rel[2]! * d[2]!;
      const off = Math.hypot(rel[0]! - d[0]! * along, rel[1]! - d[1]! * along, rel[2]! - d[2]! * along);
      let r = 0.025;
      try { r = Math.max(0.025, kindOf(t.kind).size[0] / 2); } catch { /* a kind the table does not size */ }
      return { t, along, off, r };
    })
    .filter((u) => u.along > 0 && u.off <= u.r)
    .sort((a, b) => a.off - b.off)
    .slice(0, 6)
    .map((u) => `${u.t.id} (${u.t.kind}) ${mm(u.off)} mm off the line, ${mm(u.along)} mm along it, at (${u.t.p.map((v: number) => v.toFixed(3)).join(", ")})`);
  const sNow = mouse.screenOf(point);
  const slip = sNow ? Math.hypot(sNow[0] - x, sNow[1] - y) : -1;
  mouse.push(world.tick, { type: "down" });
  const firstHeld: Record<HandSide, number | null> = { left: null, right: null };
  let nearest = Infinity;
  let closedTicks = 0;
  const shop = night.set.shop.engine();
  const raisedBefore = shop.raisedEvents.length;
  const dollarsBefore = world.game.view?.seats.You.dollars ?? -1;
  const happened: string[] = [];
  for (let i = 0; i < HOLD; i++) {
    step(1);
    for (const h of ["left", "right"] as const) if (firstHeld[h] === null && world.hands[h].holds) firstHeld[h] = world.tick;
    const w = world.hands[hand].wrist.p as number[];
    const b = bowlOf()!;
    nearest = Math.min(nearest, Math.hypot(w[0]! - b.p[0]!, w[1]! - b.p[1]!, w[2]! - b.p[2]!));
    if ((world.hands[hand].pinch ?? 0) >= 0.5) closedTicks++;
    for (const e of world.things.happened) if (e.what === "grabbed" || e.what === "struck" || (e.what === "knock" && e.id === `hand:${hand}`)) happened.push(`${world.tick} ${e.what} ${e.id} on ${String(e.on)}`);
  }
  const held = (h: HandSide): string => {
    const id = world.hands[h].holds;
    const t = id ? world.things.list.find((q) => q.id === id) : null;
    return id ? `${t ? t.kind : "no such thing"} (${id}, from ${firstHeld[h]}, +${(firstHeld[h] ?? 0) - pressedAt})` : "nothing";
  };
  const now = bowlOf()!;
  const moved = Math.hypot(now.p[0]! - lay[0], now.p[1]! - lay[1], now.p[2]! - lay[2]);
  const want = aim.rimMm === null ? "-" : aim.rimMm / 1000 <= NUT.inM ? "peanut" : aim.rimMm / 1000 <= radius ? "bowl" : "off the rim";
  const got = world.hands[hand].holds ? (world.things.list.find((q) => q.id === world.hands[hand].holds)?.kind ?? "?") : "nothing";
  return `${aim.name} | ${hand} | rest ${restTick}, lay (${lay.map((v) => v.toFixed(3)).join(", ")}) | pointer (${s ? s.map((v) => v.toFixed(3)).join(", ") : "-"}) pressed ${pressedAt} | right holds ${held("right")}; left holds ${held("left")} | peanuts left ${String(leftBefore)} -> ${String(now.data.peanutsLeft)} | the bowl where ${now.where}, held by ${String(now.heldBy)}, moved ${mm(moved)} mm | under the pointer: ${under.join("; ") || "nothing"}; the pointer ${slip.toFixed(4)} of the picture off the place; the wrist at its nearest ${mm(nearest)} mm from the bowl's middle, the hand closed ${closedTicks} ticks; the hand's happenings: ${happened.slice(0, 4).join("; ") || "none"}; the shop's events in the hold: ${shop.raisedEvents.slice(raisedBefore).map((e) => `${e.tick} ${e.event}${e.man ? ` ${e.man}` : ""} temper ${e.temperDelta}`).join("; ") || "none"}; his dollars ${dollarsBefore} -> ${world.game.view?.seats.You.dollars ?? -1} | by the rule ${want}, got ${got}`;
};

const main = async (): Promise<void> => {
  await readTheList();
  console.log(`THE BOUGHT BOWL BY THE MOUSE, seed ${SEED}, lean ${LEAN ? "E held" : "none"}: the bowl's radius ${mm(radius)} mm, half height ${mm(half)} mm; NUT.inM ${mm(NUT.inM)} mm (the hands' own rule).`);
  console.log(`  the place aimed at | hand | rest, lay | pointer, press | holds after ${HOLD} ticks of the button down | peanuts left | the bowl | under the pointer | the rule, got`);
  const tally: Record<string, number> = {};
  for (const hand of HANDS) {
    for (const aim of AIMS) {
      const line = one(aim, hand);
      console.log(`  ${line}`);
      const m = /by the rule (.+), got (.+)$/.exec(line);
      if (m) tally[`${hand}: rule ${m[1]}, got ${m[2]}`] = (tally[`${hand}: rule ${m[1]}, got ${m[2]}`] ?? 0) + 1;
    }
  }
  console.log(`  COUNTS: ${Object.entries(tally).map(([k, v]) => `${k}: ${v}`).join("; ")}`);
};
void main();
