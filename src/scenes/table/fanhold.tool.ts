// MAKES src/scenes/table/fanhold.vince.json, fanhold.donnie.json, fanhold.sal.json, fanhold.salturn.json, fanhold.salarm.json AND fanhold.vincearm.json (fanhold.ts): where a man's left hold
// (`body.holds.L`, the node his fan of cards is drawn from) stands on every step of every performance of his
// body's file, in the room. The way src/scenes/men/own.tool.ts makes his own things' places.
//
//   npx tsx src/scenes/table/fanhold.tool.ts            writes the six files
//   npx tsx src/scenes/table/fanhold.tool.ts --check    holds the six files against what it makes; exit 1 where one differs
// fanhold.salturn.json: the TURN of Sal's left hold on the same steps (his fan turns with that hand while he
// shows it: cards.ts, `salShowFanHoldAt`; the port reads the same turn: fanhold.ts).
//
// The rough tier's body is read: it has the same bones and the same performances as the film's.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import * as THREE from "three";
import { freshWorld, seatThree } from "../men/nightwrists.tool";
import { HOME_PERFORMANCE as SAL_HOME, PART_OF } from "../sal/built/played";
import { headPlanAt } from "../sal/built/headdrawn";
import { DRAW_PICK, DRAW_SELF, DRAW_TO, type Draw } from "../sal/draw";
import { config } from "../../core/config";
import type { ManState, World } from "../../core/world";
import { FAN_WAY_TICKS } from "./cards";
import { salArmMixAt, salLaidAt, salLayKey, salPoseFromRoom } from "./fanhold";
import { repoPath } from "../sal/built/testing";
import { readTheList } from "../../sound/testing/listread";

type Man = "Vince" | "Donnie" | "Sal";
const MEN: readonly Man[] = ["Vince", "Donnie", "Sal"];
const FILES: Record<Man, string> = { Vince: repoPath("src", "scenes", "table", "fanhold.vince.json"), Donnie: repoPath("src", "scenes", "table", "fanhold.donnie.json"), Sal: repoPath("src", "scenes", "table", "fanhold.sal.json") };

/** Sal's left hold's TURN on the same steps (fanhold.ts, the fan his hand turns while he shows it). */
const SAL_TURN_FILE = repoPath("src", "scenes", "table", "fanhold.salturn.json");
/**
 * The turns of the bones from Sal's body down to his left hold on the same steps (fanhold.ts, a mix of poses).
 * Going into an action his drawer mixes two poses bone by bone (src/scenes/sal/built/man.ts, `mixPoses`: every
 * bone's turn slerped), so the hold swings on an arc; the port mixes these turns the same way where his plan has
 * a mix (fanhold.ts, `salArmAt`). KEPT SMALL: a bone whose turn is the same on every step is folded into the
 * fixed part, the turns are whole numbers of 1/32767 (16 bits, low byte first, base64), and a step that stands
 * as another does is written once: every step names its row.
 */
const SAL_ARM_FILE = repoPath("src", "scenes", "table", "fanhold.salarm.json");
/**
 * The same of Vince's (fanhold.ts, a going-over): after a change of performance his drawer lays what is left of
 * the gap on every bone (src/scenes/men/mix.ts, `makePoser`), so his hold goes an arc where the port laid the
 * gap straight between two places of the hold. MEASURED before, night.first, seed 2, ticks 8188 to 8207, "show
 * his cards" out of his idle: his drawn hold 0.6, 7.1, 9.0, 6.5 and 2.6 mm from that straight lay on the five
 * steps of the going-over, 0.1 after it.
 */
const VINCE_ARM_FILE = repoPath("src", "scenes", "table", "fanhold.vincearm.json");
/** Whose arm is made, the file's key in `Made`, the wrist's bone it must name, and the table of his it goes with. */
const ARMS: Partial<Record<Man, { key: "SalArm" | "VinceArm"; wrist: string; table: string }>> = { Sal: { key: "SalArm", wrist: "hand_L", table: "fanhold.sal.json" }, Vince: { key: "VinceArm", wrist: "hand_L", table: "fanhold.vince.json" } };
/** A turn's number in the arm's file: 1/32767. */
export const ARM_TURN_UNIT = 32767;
export type Made = Record<Man, string> & { SalTurn: string; SalArm: string; VinceArm: string };

/** The five files and where they are (tests/table.fanholdmade.test.ts holds them against `makeFanholdTables`). */
export const fanholdFiles = (): Record<keyof Made, string> => ({ ...FILES, SalTurn: SAL_TURN_FILE, SalArm: SAL_ARM_FILE, VinceArm: VINCE_ARM_FILE });

/** The text of the five files as the bodies' files make them now; nothing is written. */
export const makeFanholdTables = async (): Promise<Made> => {
  await readTheList();
  const rough = await seatThree("rough", false);
  const out = {} as Made;
  try {
    for (const man of MEN) {
      const r = rough.men[man] as unknown as { root: THREE.Object3D; body: { holds: { L: THREE.Object3D } }; pose(name: string, step: number): void; clips: ReadonlyMap<string, { steps: number }> };
      const hold = r.body.holds.L;
      // (Sal's left wrist, the bone his drawer asks for the hand's rise over the rail: man.ts, `restRiseShare`)
      const wrist = man === "Sal" ? r.root.getObjectByName("hand_L") : null;
      if (man === "Sal" && !wrist) throw new Error("Sal: no bone hand_L");
      const w = new THREE.Vector3();
      const p = new THREE.Vector3();
      const q = new THREE.Quaternion();
      let was: THREE.Quaternion | null = null;
      // (the turn of the hold on the step last read, one numbering all through)
      let turnNow: number[] = [0, 0, 0, 1];
      const turns: Record<string, number[][]> = {};
      // (Sal: every node from the top of his body's tree down to the hold, and its own turn on the step last read)
      const path: THREE.Object3D[] = [];
      const armOf = ARMS[man];
      if (armOf) for (let o: THREE.Object3D | null = hold; o; o = o.parent) path.unshift(o);
      const pathAt = path.map((o) => o.position.clone());
      const pathSize = path.map((o) => o.scale.clone());
      const q16 = (v: number): number => Math.round(v * ARM_TURN_UNIT);
      const arm: Record<string, number[][][]> = {};
      let armNow: number[][] = [];
      const readPath = (what: string): void => {
        armNow = path.map((o, i) => {
          if (o.position.distanceTo(pathAt[i]!) > 1e-9 || o.scale.distanceTo(pathSize[i]!) > 1e-9) throw new Error(`${man}: ${o.name} is moved or sized by ${what}; the arm's table holds turns alone`);
          return [q16(o.quaternion.x), q16(o.quaternion.y), q16(o.quaternion.z), q16(o.quaternion.w)];
        });
      };
      const row = (): number[] => {
        r.root.updateMatrixWorld(true);
        if (path.length > 0) readPath("a step");
        hold.getWorldPosition(p);
        hold.getWorldQuaternion(q);
        // (one side of the turn's two numberings all through, so that rows can be laid on each other)
        if (was && was.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w);
        was = q.clone();
        turnNow = [Math.round(q.x * 100000) / 100000, Math.round(q.y * 100000) / 100000, Math.round(q.z * 100000) / 100000, Math.round(q.w * 100000) / 100000];
        const r5 = (v: number): number => Math.round(v * 100000) / 100000;
        const place = [Math.round(p.x * 10000) / 10, Math.round(p.y * 10000) / 10, Math.round(p.z * 10000) / 10];
        // (Sal's fan is laid from his hold's place alone: cards.ts, `salFanHoldAt`)
        if (wrist) {
          wrist.getWorldPosition(w);
          return [...place, Math.round(w.x * 10000) / 10, Math.round(w.y * 10000) / 10, Math.round(w.z * 10000) / 10];
        }
        return [...place, r5(q.x), r5(q.y), r5(q.z), r5(q.w)];
      };
      // His home: the first step of his idle at the table, the pose he is drawn in where nothing of his plays
      // (drawn.ts, `book.home`; Sal's HOME_PERFORMANCE).
      const homeName = man === "Sal" ? SAL_HOME : `${man.toLowerCase()}.action.idle-at-the-table.1`;
      if (!r.clips.has(homeName)) throw new Error(`${man}: no performance ${homeName}`);
      r.pose(homeName, 0);
      const home = row();
      const homeTurn = turnNow;
      const homeArm = armNow;
      const clips: Record<string, number[][]> = {};
      for (const name of [...r.clips.keys()].sort()) {
        const steps = (r.clips.get(name) as { steps: number }).steps;
        if (!(steps > 0)) throw new Error(`${name}: no count of steps`);
        clips[name] = [];
        for (let s = 0; s < steps; s += 1) {
          r.pose(name, s);
          clips[name]!.push(row());
          (turns[name] ??= []).push(turnNow);
          if (path.length > 0) (arm[name] ??= []).push(armNow);
        }
      }
      r.pose(homeName, 0);
      const head = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. ${man}'s left hold (the node his fan of cards is drawn from) on every step of every performance: x y z in millimetres of the room${man === "Sal" ? ", then his left wrist's place (the bone hand_L) x y z in millimetres" : ", then its turn x y z w"} (src/scenes/table/fanhold.ts).",\n  "home": ${JSON.stringify(home)},\n  "clips": {\n`;
      out[man] = head + Object.entries(clips).map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
      if (man === "Sal") {
        const turnHead = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. Sal's left hold (the node his fan of cards is drawn from) on every step of every performance: its turn x y z w in the room, one numbering all through. The rows of fanhold.sal.json, step for step.",\n  "home": ${JSON.stringify(homeTurn)},\n  "clips": {\n`;
        out.SalTurn = turnHead + Object.entries(turns).map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
      }
      if (armOf) {
        // THE ARM. A node turns where its turn (in 1/32767) differs on any step from its turn at home. The nodes
        // over the first one that turns stand still: their whole place and turn in the room is one fixed frame
        // (it must have no size of its own, and no node under it either: the port lays turns and lengths,
        // nothing else). Under it each node has its fixed place in its parent and either a fixed turn or a turn
        // per step.
        const turnsAt = path.map((_, i) => Object.values(arm).some((rows) => rows.some((a) => a[i]!.some((v, k) => v !== homeArm[i]![k]))));
        const first = turnsAt.indexOf(true);
        if (first < 1) throw new Error(`${man}: no bone on the way to his left hold turns, or the top one does`);
        r.pose(homeName, 0);
        r.root.updateMatrixWorld(true);
        const baseP = new THREE.Vector3();
        const baseQ = new THREE.Quaternion();
        const baseS = new THREE.Vector3();
        path[first - 1]!.matrixWorld.decompose(baseP, baseQ, baseS);
        if (baseS.distanceTo(new THREE.Vector3(1, 1, 1)) > 1e-6) throw new Error(`${man}: the frame over ${path[first]!.name} has a size of its own (${baseS.toArray().join(", ")})`);
        for (let i = first; i < path.length; i += 1) if (pathSize[i]!.distanceTo(new THREE.Vector3(1, 1, 1)) > 1e-6) throw new Error(`${man}: ${path[i]!.name} has a size of its own`);
        const r7 = (v: number): number => Math.round(v * 1e7) / 1e7;
        const moving = path.map((_, i) => i).filter((i) => i >= first && turnsAt[i]);
        const nodes = path.slice(first).map((o, k) => ({ name: o.name, at: pathAt[first + k]!.toArray().map(r7), turn: turnsAt[first + k] ? null : path[first + k]!.quaternion.toArray().map(r7) }));
        if (!nodes.some((n) => n.name === armOf.wrist)) throw new Error(`${man}: ${armOf.wrist} is not on the way to his left hold under the first bone that turns`);
        // (every distinct row once, in the order the steps come to it; a step names its row)
        const rowsOf: number[][] = [];
        const rowAt = new Map<string, number>();
        const nameRow = (a: number[][]): number => {
          const flat = moving.flatMap((i) => a[i]!);
          const key = flat.join(",");
          let at = rowAt.get(key);
          if (at === undefined) {
            at = rowsOf.length;
            rowsOf.push(flat);
            rowAt.set(key, at);
          }
          return at;
        };
        const homeRow = nameRow(homeArm);
        const stepRows = Object.entries(arm).map(([name, rows]) => [name, rows.map(nameRow)] as const);
        const bytes = new Uint8Array(rowsOf.length * moving.length * 4 * 2);
        const view = new DataView(bytes.buffer);
        rowsOf.forEach((flat, n) => flat.forEach((v, k) => view.setInt16((n * flat.length + k) * 2, v, true)));
        const armHead = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. The way from ${man}'s body down to his left hold (the node his fan of cards is drawn from): base, the fixed frame over the first bone that turns (its place in metres, its turn x y z w, in the room); nodes, each node under it in order with its fixed place in its parent (metres) and its fixed turn, or null where it turns; turns, every distinct row of the turns x y z w of the nodes that turn, in their order, as whole numbers of 1/${ARM_TURN_UNIT} in 16 bits, the low byte first, base64 (rows of them, moving turns a row); home and clips, the row of each step. The same body, steps and order as ${armOf.table}.",\n  "base": ${JSON.stringify({ p: baseP.toArray().map(r7), q: baseQ.toArray().map(r7) })},\n  "nodes": ${JSON.stringify(nodes)},\n  "wrist": ${JSON.stringify(armOf.wrist)},\n  "moving": ${moving.length},\n  "rows": ${rowsOf.length},\n  "turns": ${JSON.stringify(Buffer.from(bytes).toString("base64"))},\n  "home": ${homeRow},\n  "clips": {\n`;
        out[armOf.key] = armHead + stepRows.map(([name, rows]) => `    ${JSON.stringify(name)}: ${JSON.stringify(rows)}`).join(",\n") + "\n  }\n}\n";
      }
    }
  } finally {
    rough.leave();
  }
  return out;
};

/**
 * fanhold.sallay.json (fanhold.ts, `salLayAt`): SAL'S LEFT HOLD ON THE FIRST STEPS OF A DEAL OF THE DRAW OUT OF
 * HIS HOME POSE, AS HIS DRAWER ITSELF DRAWS IT (the lead's B9167, B9190). Not a pose of the file: his drawer's
 * own `drawAt`, with the mix out of the pose under it, the stroke, the lift of his fingers out of the felt and
 * the guard of his glass, on his body seated in a room at its first tick (his glass standing at its place).
 *
 * WHAT IS DRAWN: every deal his game can order (src/scenes/sal/draw.ts, DRAW_TO and DRAW_SELF: each seat and
 * count but a deal of no card, which has no stroke), begun out of his idle at its home pose, on each step his
 * fan can be on its way down in: it stands on the deal's first tick and goes FAN_WAY_TICKS ticks (cards.ts,
 * `salFanUp`), so the steps 0 to FAN_WAY_TICKS / the ticks of a step, 3. No night is read; the set is the
 * game's own list.
 * NOT MADE: later steps. MEASURED Dec 16, 2026: on step 5 (the pick) the same deal drawn at two ticks stands
 * 7.1 mm apart in y (809.6 and 816.7); the cause is UNKNOWN, and no fan is in his hand there.
 * THE KEY IS HIS PLAN: the tool asks his plan of each state it makes (his headdrawn.ts, `headPlanAt`) and
 * throws unless it is the home pose under one pose, the deal's own on that step. Two deals that have the same
 * key (the same performance, stroke's seat and step) must be drawn the same; a count that is not is named.
 * BEFORE HIS TRUNK: what stands in the room is taken back through the turn of his trunk, his breath and the rise
 * over the rail as the port lays them (fanhold.ts, `salPoseFromRoom`); each deal is drawn at two ticks (another
 * breath) and the two must agree, or the tool throws.
 * A row: the share of the mix, the hold x y z, his wrist x y z (millimetres, to a tenth), the hold's turn x y z w.
 */
const SAL_LAY_FILE = repoPath("src", "scenes", "table", "fanhold.sallay.json");
export const salLayFile = (): string => SAL_LAY_FILE;
/** How far two drawings of one row may stand apart: millimetres, and of a turn's numbers. */
const SAL_LAY_SAME = { mm: 0.25, turn: 0.002 } as const;
/** What he did before a deal the tool draws: the action, its variant and the steps it had run. */
export type SalWas = Readonly<{ action: string; variant: number; steps: number }>;
/** Out of his home pose: his idle, long begun. */
const SAL_WAS_HOME: SalWas = { action: "idle", variant: 0, steps: 40 };
type SalLayPose = { hold: number[]; wrist: number[]; turn: number[] };
/** His body seated in a fresh room, and one deal of the draw drawn on it by his own drawer. */
const salLayRig = async () => {
  await readTheList();
  const seated = await seatThree("rough", false);
  const sal = seated.men.Sal as unknown as { root: THREE.Object3D; body: { holds: { L: THREE.Object3D } }; drawAt(world: World, tick: number): unknown };
  const hold = sal.body.holds.L;
  const wrist = sal.root.getObjectByName("hand_L");
  if (!wrist) {
    seated.leave();
    throw new Error("Sal: no bone hand_L");
  }
  const world = freshWorld(config.seed);
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const first = structuredClone(world.men.Sal) as ManState;
  const p = new THREE.Vector3();
  const w = new THREE.Vector3();
  const q = new THREE.Quaternion();
  /** One deal on one step, begun at `since` after `was`: his plan there and his hold as drawn, before his trunk. */
  const drawn = (action: "deal the draw" | "dealer draws", variant: number, route: Draw, step: number, since: number, was: SalWas) => {
    const what = `${action} to ${route.seat}, ${route.count}, step ${step}`;
    const home = was === SAL_WAS_HOME;
    // (his idle keeps the ticks it was given; another action cut by the deal keeps none: his plan's own rule)
    const before = { action: was.action, variant: was.variant, since: since - was.steps * k, line: null, lineSince: 0, ...(home ? { span: 16 } : {}) };
    const state = {
      ...structuredClone(first),
      action,
      variant,
      args: action === "dealer draws" ? [route.count] : [route.seat, route.count],
      actionSince: since,
      busyUntil: since + 20 * k,
      actionUntil: since + 20 * k,
      cut: !home,
      cutOf: home ? null : { action: was.action, variant: was.variant, since: before.since, line: null, lineSince: 0 },
      carried: [],
      before,
      befores: [before],
      beforesLong: [before],
      cards: "held",
    } as unknown as ManState;
    const tick = since + step * k;
    const plan = headPlanAt(state, tick, config);
    (world.men as unknown as Record<string, ManState>).Sal = state;
    (world as unknown as { tick: number }).tick = tick;
    sal.drawAt(world, tick);
    sal.root.updateMatrixWorld(true);
    hold.getWorldPosition(p);
    wrist.getWorldPosition(w);
    hold.getWorldQuaternion(q);
    const pose = salPoseFromRoom(world, tick, [p.x, p.y, p.z], [w.x, w.y, w.z], [q.x, q.y, q.z, q.w]);
    if (!pose) throw new Error(`${what}: his trunk cannot be read`);
    return { what, plan, pose: pose as SalLayPose };
  };
  return { k, drawn, leave: (): void => seated.leave() };
};
export const makeSalLay = async (): Promise<string> => {
  const rig = await salLayRig();
  try {
    const k = rig.k;
    const rows: Record<string, number[]> = {};
    const madeBy: Record<string, string> = {};
    const r1 = (v: number): number => Math.round(v * 10000) / 10;
    const r5 = (v: number): number => Math.round(v * 100000) / 100000;
    /** One deal on one step out of his home pose, begun at `since`: the row's key and its numbers. */
    const drawn = (action: "deal the draw" | "dealer draws", variant: number, route: Draw, step: number, since: number): { key: string; row: number[] } => {
      const { what, plan, pose } = rig.drawn(action, variant, route, step, since, SAL_WAS_HOME);
      const base = plan.base;
      const seg = plan.chain[0];
      if (!base || base.name !== SAL_HOME || base.step !== 0 || base.stroke || plan.chain.length !== 1 || !seg || seg.pose.name !== plan.now.name || seg.pose.step !== plan.now.step || plan.now.name !== route.name || plan.now.step !== step || plan.carryingCutSip || plan.glassClear)
        throw new Error(`${what}: his plan is not his home pose under the deal's own: now ${plan.now.name} ${plan.now.step}, base ${base ? `${base.name} ${base.step}` : "none"}, ${plan.chain.length} over it`);
      // (what his drawer lays over the port's own mix of the same plan: the places apart, and the turn that
      // takes the mix's turn to the drawn one)
      const mix = salArmMixAt(plan);
      if (!mix) throw new Error(`${what}: the port has no mix of this plan`);
      const a = pose.turn;
      const b = mix.turn;
      // a * conj(b)
      const over = [
        -a[3] * b[0] + a[0] * b[3] - a[1] * b[2] + a[2] * b[1],
        -a[3] * b[1] + a[1] * b[3] - a[2] * b[0] + a[0] * b[2],
        -a[3] * b[2] + a[2] * b[3] - a[0] * b[1] + a[1] * b[0],
        a[3] * b[3] + a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
      ];
      const side = over[3]! < 0 ? -1 : 1;
      return {
        key: salLayKey(plan.now.name, plan.now.stroke ? plan.now.stroke.route.seat : null, step),
        row: [Math.round(seg.weight * 1e6) / 1e6, ...pose.hold.map((v, i) => r1(v - mix.hold[i]!)), ...pose.wrist.map((v, i) => r1(v - mix.wrist[i]!)), ...over.map((v) => r5(side * v))],
      };
    };
    // (his fan stands on the tick he starts the deal and then goes FAN_WAY_TICKS ticks down: cards.ts, `salFanUp`)
    const lastStep = Math.floor(FAN_WAY_TICKS / k);
    if (!(lastStep <= DRAW_PICK)) throw new Error(`a fan's way down (${FAN_WAY_TICKS} ticks) goes on past the deal's pick (step ${DRAW_PICK})`);
    const apart = (a: number[], b: number[]): string | null => {
      for (let i = 0; i < a.length; i += 1) {
        const most = i === 0 ? 1e-6 : i < 7 ? SAL_LAY_SAME.mm : SAL_LAY_SAME.turn;
        if (!(Math.abs(a[i]! - b[i]!) <= most)) return `number ${i}: ${a[i]} and ${b[i]}`;
      }
      return null;
    };
    for (const [action, routes] of [["deal the draw", DRAW_TO], ["dealer draws", DRAW_SELF]] as const) {
      routes.forEach((route, variant) => {
        // (a deal of no card plays another performance and has no stroke: the port mixes it as before)
        if (!(route.count > 0)) return;
        for (let step = 0; step <= lastStep; step += 1) {
          const what = `${action} to ${route.seat}, ${route.count}, step ${step}`;
          const one = drawn(action, variant, route, step, 400 * k);
          const other = drawn(action, variant, route, step, 1337 * k);
          const breath = apart(one.row, other.row);
          if (one.key !== other.key || breath) throw new Error(`${what}: drawn at two ticks it is not the same (${breath ?? "another key"})`);
          const had = rows[one.key];
          if (had) {
            const differs = apart(had, one.row);
            if (differs) throw new Error(`${what}: not as ${madeBy[one.key]} with the same key ${one.key} (${differs})`);
            continue;
          }
          rows[one.key] = one.row;
          madeBy[one.key] = what;
        }
      });
    }
    const head = `{\n  "//": "Made by src/scenes/table/fanhold.tool.ts; not typed by hand. Sal's left hold on the first steps of a deal of the draw out of his home pose, as his drawer itself draws it (the mix, the stroke and its guards), before the turn of his trunk and the rise over the rail. base: the pose under the mix. rows: the deal's performance | its stroke's seat (- with none) | its step: the share of the mix, the hold x y z and his wrist x y z in millimetres, the hold's turn x y z w.",\n  "base": ${JSON.stringify([SAL_HOME, 0])},\n  "rows": {\n`;
    return head + Object.keys(rows).sort().map((key) => `    ${JSON.stringify(key)}: ${JSON.stringify(rows[key])}`).join(",\n") + "\n  }\n}\n";
  } finally {
    rig.leave();
  }
};
/** The steps of an action a deal of the spread cuts it after. */
const SAL_SPREAD_STEPS = [3, 8, 16, 28] as const;
/**
 * THE SPREAD (the lead's B9190: "including actual base,chain"). The rows are made out of his home pose and the
 * port lays them on its own mix of whatever poses his plan has there (fanhold.ts, `salLayAt`). This is how far
 * that stands from his drawer where the deal cuts ANOTHER action: every action of his game's own list
 * (played.ts, PART_OF) but the two deals of the draw, the variants 0 to 3, cut after 3, 8, 16 and 28 of its
 * steps, under a deal to each seat on each step the rows are made for. No night is read. One line an action:
 * the deals drawn, on how many the port lays a row, the furthest its hold then stands from the drawn one, and
 * the furthest the mix alone stands on the same deals. Printed and held to no bar:
 *   npx tsx src/scenes/table/fanhold.tool.ts --spread
 */
export const salLaySpread = async (): Promise<string[]> => {
  const rig = await salLayRig();
  try {
    const k = rig.k;
    const lastStep = Math.floor(FAN_WAY_TICKS / k);
    const deals: [("deal the draw" | "dealer draws"), number, Draw][] = [];
    for (const [action, routes] of [["deal the draw", DRAW_TO], ["dealer draws", DRAW_SELF]] as const) {
      const seen = new Set<string>();
      routes.forEach((route, variant) => {
        if (!(route.count > 0) || seen.has(route.seat)) return;
        seen.add(route.seat);
        deals.push([action, variant, route]);
      });
    }
    const far = (a: number[], b: Readonly<number[]>): number => Math.hypot(a[0]! - b[0]!, a[1]! - b[1]!, a[2]! - b[2]!) * 1000;
    const lines: string[] = [];
    for (const action of Object.keys(PART_OF).filter((a) => a !== "deal the draw" && a !== "dealer draws").sort()) {
      const bases = new Set<string>();
      let draws = 0;
      let laidOn = 0;
      let noMix = 0;
      let most = 0;
      let mostAt = "";
      let mixMost = 0;
      for (let variant = 0; variant < 4; variant += 1) {
        for (const steps of SAL_SPREAD_STEPS) {
          for (const [deal, dealVariant, route] of deals) {
            for (let step = 0; step <= lastStep; step += 1) {
              const { what, plan, pose } = rig.drawn(deal, dealVariant, route, step, 400 * k, { action, variant, steps });
              const sig = `${plan.base ? `${plan.base.name}@${plan.base.step}` : "-"}|${plan.chain.map((c) => `${c.pose.name}@${c.pose.step}`).join(">")}|${route.seat}`;
              if (bases.has(sig)) continue;
              bases.add(sig);
              draws += 1;
              const mix = salArmMixAt(plan);
              if (!mix) {
                noMix += 1;
                continue;
              }
              const laid = salLaidAt(plan);
              const mixFar = far(pose.hold, mix.hold);
              if (!laid) continue;
              laidOn += 1;
              if (mixFar > mixMost) mixMost = mixFar;
              const d = far(pose.hold, laid.hold);
              if (d > most) {
                most = d;
                mostAt = `${what} after ${steps} steps of variant ${variant} (under it ${plan.base ? `${plan.base.name} ${plan.base.step}` : "nothing"})`;
              }
            }
          }
        }
      }
      lines.push(`${action}: ${draws} deals drawn, a row laid on ${laidOn}${noMix > 0 ? `, no mix of the port's on ${noMix}` : ""}; with the row the hold most ${most.toFixed(1)} mm from the drawn one${mostAt ? ` (${mostAt})` : ""}; the mix alone most ${mixMost.toFixed(1)} mm`);
    }
    return lines;
  } finally {
    rig.leave();
  }
};

const main = async (): Promise<void> => {
  if (process.argv.includes("--spread")) {
    for (const line of await salLaySpread()) console.log(line);
    return;
  }
  const made = await makeFanholdTables();
  const check = process.argv.includes("--check");
  let differs = 0;
  for (const [man, file, text] of [...MEN.map((m) => [m, FILES[m], made[m]] as const), ["Sal's turn", SAL_TURN_FILE, made.SalTurn] as const, ["Sal's arm", SAL_ARM_FILE, made.SalArm] as const, ["Vince's arm", VINCE_ARM_FILE, made.VinceArm] as const]) {
    if (check) {
      let now = "";
      try { now = readFileSync(file, "utf8"); } catch { now = ""; }
      const same = now === text;
      if (!same) differs += 1;
      console.log(`${man}: ${file} ${same ? "is what the tool makes" : "DIFFERS from what the tool makes"}`);
    } else {
      writeFileSync(file, text);
      const t = JSON.parse(text) as { home: number[]; clips: Record<string, number[][]> };
      console.log(`${man}: wrote ${file}, ${text.length} bytes, ${Object.keys(t.clips).length} performances; home ${JSON.stringify(t.home)}`);
    }
  }
  const lay = await makeSalLay();
  if (check) {
    let now = "";
    try { now = readFileSync(SAL_LAY_FILE, "utf8"); } catch { now = ""; }
    if (now !== lay) differs += 1;
    console.log(`Sal's lay: ${SAL_LAY_FILE} ${now === lay ? "is what the tool makes" : "DIFFERS from what the tool makes"}`);
  } else {
    writeFileSync(SAL_LAY_FILE, lay);
    console.log(`Sal's lay: wrote ${SAL_LAY_FILE}, ${lay.length} bytes, ${Object.keys((JSON.parse(lay) as { rows: object }).rows).length} rows`);
  }
  if (differs > 0) process.exit(1);
};
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) void main();
