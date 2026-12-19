// B12367. Night, dealer and physics are real. Only setup is a buy press as in shop.servedreach.
// After the served object sleeps, both hands use raw controller grips, trigger and squeeze.
// Each row measures a take, raised inspection and set-down; not the item's scripted gag.
import { beforeAll, expect, it } from "vitest";
import { readTheList } from "../src/sound/testing/listread";
import { config } from "../src/core/config";
import { headsetSource } from "../src/core/headset";
import { createRandom } from "../src/core/random";
import { HAND_SIDES, stillInputs, type HandSide, type Inputs } from "../src/core/world";
import { clearances, handsBench, skinDepth, thumbFromSeat, underFelt } from "../src/hands/bench";
import { gripFor, genericGripFor } from "../src/hands/grips";
import { add, sub, dist, lerp3, qSlerp, smooth } from "../src/hands/math";
import type { Pose } from "../src/core/world";
import { gripPointOf, HAND } from "../src/scenes/table/queries";
import { qAxis, qMul, rot } from "../src/hands/math";
import { carryPose } from "../src/hands/poses";
import type { Quat, Vec3 } from "../src/core/world";
import { shoulderOf, SLEEVE } from "../src/hands/sleeve";
import { scriptedHands } from "../src/hands/sources/scripted";
import { moreOf } from "../src/hands/system";
import { handsTuning as T } from "../src/hands/tuning";
import { BOUGHT, KINDS } from "../src/scenes/table/kinds";
import { emulatedController } from "../tools/emulator/controllers-map";
import { THINGS, isTablesOwn } from "../tools/lib/gate-hands";
import { leaningHead } from "./lean-input";
import { startNight } from "../src/capture/worldtake";
const c = config.hands.checks,
  hz = config.clock.tickHz,
  arm = SLEEVE.upperArmM + SLEEVE.forearmM;
const mm = (x: number) => Math.round(1e6 * x) / 1e3;
beforeAll(async () => {
  await readTheList();
});
const items = [...config.shop.items.map((i) => i.id), "seat:keys", "seat:glass.You", "seat:whiskey_bottle", "seat:lighter"];
for (const side of HAND_SIDES)
  it.each(items)(
    "B12367: %s in real night, " + side + " controller",
    (item) => {
      const kind = item === "seat:glass.You" ? "glass" : item.startsWith("seat:") ? item.slice(5) : BOUGHT[item].kind;
      const seed = 1987,
        b = handsBench({ seed, real: true }),
        night = startNight({ preset: "night.later", seed, byHands: true, autoplay: false });
      const engine = night.engine,
        w = engine.world;
      const script = scriptedHands(config, b.table.port, createRandom(seed), [], { fingersOnly: true });
      const first = stillInputs(0, config),
        headAt = leaningHead();
      let letGo: Pose | null = null,
        opening = 0,
        height = 0,
        approach = 0,
        pick = -1;
      let lowering = -1,
        floorUp = -1,
        paused = 0;
      let twist = 0,
        turnAt = -1,
        undoAt = -1,
        center: Vec3 = [0, 0, 0];
      const yaw = (q: Quat) => {
        const axis = rot(q, [1, 0, 0]);
        return Math.atan2(-axis[2], axis[0]);
      };
      const fade = (x: number) => smooth(Math.max(0, Math.min(1, x)));
      const xr = headsetSource((t, world) => {
        if (lowering >= 0 && t - lowering <= 54) paused++;
        const a = script.at(t - paused, world);
        const pose = a.hands[side].wrist;
        // Turn the long stick about its centre, toward the yaw at which Sal laid it.
        if (kind === "bottle_rocket" && approach) {
          const held = moreOf(w)[side].thingInHand;
          if (held && turnAt < 0 && script.doing()?.do === "put") {
            const set = carryPose(side, config, shape, [aim[0], startP[1] + 0.002, aim[1]]);
            const d = yaw(startQ) - yaw(qMul(set.q, held.q));
            twist = 0.5 * Math.atan2(Math.sin(2 * d), Math.cos(2 * d));
            center = held.p;
            turnAt = t;
          }
          if (turnAt >= 0) {
            if (!held && undoAt < 0) undoAt = t;
            const angle = twist * fade((t - turnAt) / 18) * (1 - (undoAt < 0 ? 0 : fade((t - undoAt - 17) / 20)));
            const p = add(pose.p, rot(pose.q, center));
            pose.q = qMul(qAxis([0, 1, 0], angle), pose.q);
            pose.p = sub(p, rot(pose.q, center));
          }
        }
        // Clear the idle hand on the cross-body pickup; inspect the tall cylinder lower.
        if (side === "left" && (kind === "boombox" || item === "seat:glass.You")) {
          const b = a.hands.right.wrist;
          const f = fade(t / 24);
          b.p = add(b.p, kind === "boombox" ? [0.14 * f, 0.1 * f, 0] : [0.15 * f, 0.24 * f, 0.07 * f]);
        }
        if (side === "left" && kind === "extinguisher" && pose.p[1] > 1.17)
          pose.p = [pose.p[0], 1.17 + 0.08 * Math.tanh((pose.p[1] - 1.17) / 0.08), pose.p[2]];
        // "put" aims at felt height. For a floor delivery, lower before opening.
        if (kind === "boombox" && approach) {
          const x = world.things.list.find((x) => x.id === world.hands[side].holds);
          if (
            lowering < 0 &&
            script.doing()?.do === "put" &&
            x &&
            Math.hypot(x.p[0] - aim[0], x.p[2] - aim[1]) < 0.002 &&
            Math.abs(x.p[1] - startP[1] - config.seat.tableHeightM - 0.002) < 0.002
          )
            lowering = t;
          if (lowering >= 0) {
            if (!x && floorUp < 0) floorUp = t;
            pose.p = add(pose.p, [
              0,
              -config.seat.tableHeightM * fade((t - lowering) / 50) * (1 - (floorUp < 0 ? 0 : fade((t - floorUp) / 50))),
              0,
            ]);
          }
        }
        // Take the requested dart from the near edge, not the next one in the bunch.
        if (kind === "dart" && side === "left" && approach > 0 && pick < 0) {
          pose.p = add(pose.p, [-0.008 * fade((t - approach) / 22), 0, 0]);
          if (world.hands[side].holds) pick = t;
        } else if (kind === "dart" && side === "left" && pick >= 0) {
          pose.p = add(pose.p, [-0.008 * (1 - fade((t - pick) / 12)), 0, 0]);
        }
        // Come up clear of a standing drink before drawing the empty hand back.
        if (letGo) {
          const elapsed = ++opening;
          const high = add(letGo.p, [0, height * fade(elapsed / 20), 0]);
          const clear = add(high, [0, 0, 0.19 * fade((elapsed - 20) / 18)]);
          pose.p = lerp3(clear, pose.p, fade((elapsed - 38) / 28));
          pose.q = qSlerp(letGo.q, pose.q, fade((elapsed - 38) / 28));
        }
        return {
          head: headAt(a),
          left: { ...emulatedController(a.hands.left), joints: null },
          right: { ...emulatedController(a.hands.right), joints: null },
        };
      }, first);
      let input: Inputs = first;
      let tick = 0;
      engine.setSource({
        name: "controllers",
        at: (t, world) => {
          input = xr.at(t, world);
          if (item && !item.startsWith("seat:") && tick++ === 30) input.presses.push("shop.buy:" + item);
          return input;
        },
      });
      const served = () => {
        if (item?.startsWith("seat:")) return w.things.list.find((x) => x.id === item.slice(5));
        const uid = w.shop.bought[0]?.uid;
        return uid ? w.things.list.find((x) => x.data.bought === uid && x.kind === kind) : undefined;
      };
      while (w.tick < 2400 && (w.tick < 828 || !served()?.asleep)) engine.step(1);
      if (!served()?.asleep) throw Error(item + " not delivered");
      engine.step(60);
      const start = w.tick;
      approach = start;
      const thing = served()!,
        id = thing.id,
        shape = b.table.port.shape(w, id)!;
      const core = Object.keys(THINGS).find((g) => THINGS[g] === kind);
      const aim: [number, number] = [thing.p[0], thing.p[2]];
      const startP = [...thing.p],
        origin = thing.where;
      const startQ = [...thing.q] as Quat;
      let rawReach = 0,
        dropHeight = 0;
      script.add([
        { do: "take", hand: side, thing: id },
        { do: "look", hand: side },
        { do: "wait", seconds: 1 },
        { do: "put", hand: side, at: aim },
        { do: "rest", hand: side },
      ]);
      const errors: Record<string, number> = {},
        bad = (key: string) => (errors[key] ??= w.tick);
      if (!isTablesOwn(shape, KINDS[kind])) bad("size");
      const grip = new Set<string>();
      let deepest = -Infinity,
        thumb = 0,
        full = 0,
        head = Infinity,
        hands = Infinity,
        under = -Infinity,
        reach = 0,
        held = 0,
        grab = -1,
        release = -1,
        blend = 0,
        lost = 0,
        wrong = 0,
        previous = false,
        settling = 0;
      while (w.tick < start + 3000) {
        if (script.idle() && ++settling > 180) break;
        const above = thing.p[1] - startP[1];
        engine.step(1);
        const h = w.hands[side],
          s = moreOf(w)[side],
          i = input.hands[side],
          space = clearances(w);
        if (previous && h.holds === null) {
          dropHeight = above;
          if (origin === "floor" && above * 1000 > c.returnToleranceMm) bad("floorDrop");
          if (["glass", "whiskey_bottle", "beer_bottle"].includes(kind)) {
            letGo = structuredClone(s.real);
            height = Math.max(0.06, startP[1] + shape.halfHeight + HAND.palmBelowM + 0.025 - gripPointOf(letGo)[1]);
          }
        }
        for (const k of HAND_SIDES) {
          if (!w.hands[k].tracked || xr.kinds()[k] !== "controller") {
            lost++;
            bad("untracked");
          }
          if (w.hands[k].holds !== null && (k !== side || w.hands[k].holds !== id)) {
            wrong++;
            bad("wrong");
          }
          const r = dist(w.hands[k].wrist.p, add(shoulderOf(k), sub(w.hands.head.p, first.head.p)));
          rawReach = Math.max(rawReach, dist(input.hands[k].wrist.p, add(shoulderOf(k), sub(w.hands.head.p, first.head.p))));
          reach = Math.max(reach, r);
        }
        if (Math.max(reach, rawReach) > arm) bad("arm");
        head = Math.min(head, space.head);
        hands = Math.min(hands, space.hands);
        under = Math.max(under, underFelt(w, b.table));
        if (head <= 0 || hands <= 0) bad("clearance");
        if (under * 1000 > 0.001) bad("felt");
        const now = h.holds === id;
        if (previous !== now) {
          const fist = (i.curl[2] + i.curl[3] + i.curl[4]) / 3;
          if (now) {
            if (grab >= 0) bad("regrab");
            grab = w.tick;
          } else {
            release = w.tick;
            if (i.pinch > T.releasePinch || fist > T.releaseFist) bad("involuntary");
          }
        }
        previous = now;
        if (!now) continue;
        held++;
        const sh = b.table.port.shape(w, id)!,
          g = gripFor(side, sh);
        const actual = g.core && g.around && !s.wrapped ? genericGripFor(side, sh) : g;
        grip.add(actual.core ?? actual.name);
        if (core && actual.core !== core) bad("fallback");
        if (h.gripBlend < 1) blend = w.tick - grab + 1;
        if (blend > Math.round(c.blendInSeconds * hz)) bad("blend");
        deepest = Math.max(deepest, skinDepth(w, side, b.table));
        if (deepest * 1000 > c.skinDeepMm) bad("skin");
        const d = thumbFromSeat(w, side, b.table);
        if (h.gripBlend === 1 && d === null) bad("missingSeat");
        if (d !== null) {
          full++;
          thumb = Math.max(thumb, d);
          if (thumb * 1000 > c.thumbSeatMm) bad("thumb");
        }
      }
      const end = w.things.list.find((t) => t.id === id)!;
      const rest = Math.hypot(...end.p.map((v, j) => v - startP[j]));
      if (script.skipped.length || !script.idle()) bad("script");
      if (held <= 30 || !full || grip.size !== 1) bad("hold");
      if (release <= grab || end.where !== origin || end.heldBy !== null || !end.asleep || rest * 1000 > c.returnToleranceMm) bad("rest");
      console.log(
        "SERVED",
        JSON.stringify({
          item,
          side,
          id,
          origin,
          grip: [...grip],
          grab,
          release,
          held,
          full,
          blend,
          lost,
          wrong,
          rest: mm(rest),
          reach: mm(reach),
          rawReach: mm(rawReach),
          skin: mm(deepest),
          thumb: mm(thumb),
          drop: mm(dropHeight),
          errors,
        }),
      );
      expect(errors).toEqual({});
    },
    60_000,
  );
