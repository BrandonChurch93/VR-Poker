import { beforeAll, expect, it } from "vitest";
import { Quaternion, Vector3, type Object3D } from "three";
import { startNight } from "../src/capture/worldtake";
import { clockNumbers } from "../src/core/config";
import type { World } from "../src/core/world";
import { gestureAt } from "../src/scenes/men/gesture";
import { linePoseAt } from "../src/scenes/men/lineplay";
import { BAR_MM, seatThree } from "../src/scenes/men/nightwrists.tool";
import { readTheList } from "../src/sound/testing/listread";

const k = clockNumbers().tickHz / clockNumbers().puppetStepHz;
// Trigger the shop, not the script. A pose on its own cannot prove that a
// purchase, third hit, short line or delayed reaction actually reaches it.
const routes = [
  ["use.camera.shot.vince", "Vince", "G3.15", 1],
  ["use.camera.shot.donnie", "Donnie", "G3.16", 2],
  ["buy.ball", "Donnie", "G3.07", 2],
  ["use.hairspray.fire.donnie", "Donnie", "G4.10", 1],
  ["use.extinguisher.blast.donnie", "Donnie", "G4.24", 2],
  ["use.clippers.mullet.donnie", "Donnie", "G5.03", 2],
  ["use.clippers.mustache.donnie", "Donnie", "G5.05", 2],
  ["use.clippers.sides.sal", "Sal", "G5.07", 1],
  ["use.clippers.skin.vince", "Vince", "cheek.vince", 1],
  ["use.clippers.skin.donnie", "Donnie", "cheek.donnie", 1],
  ["use.tonic.grow.donnie", "Donnie", "G5.11", 2],
  ["use.tonic.grow.vince", "Vince", "G5.12", 1],
  ["use.tonic.nothing.donnie", "Donnie", "G5.16", 1],
  ["use.tonic.nothing.vince", "Vince", "G5.17", 1],
  ["hands.fist.vince", "Vince", "H1.05", 1],
  ["hands.hair.donnie", "Donnie", "H1.13", 2],
  ["hands.hair.vince", "Vince", "H1.14", 1],
  ["hands.grab.chain.donnie", "Donnie", "H1.17", 1],
] as const;
// Null moments in shop_events have an act but no words. A card thrown
// at the brothers earns a remark from somebody else, not a new line.
const touches = [
  ["hands.slap.donnie", "Donnie", "H1.03", 1],
  ["hands.pat.donnie", "Donnie", "H1.09", 1],
  ["hands.drink.donnie", "Donnie", "H1.12", 1],
  ["use.lighter.flame.vince", "Vince", "C9.04", 1],
  ["use.lighter.flame.donnie", "Donnie", "heat.donnie", 1],
  ["use.hairspray.spray.vince", "Vince", "spray.vince", 1],
  ["use.firecrackers.single.vince", "Vince", "pop.vince", 1],
  ["use.firecrackers.single.donnie", "Donnie", "pop.donnie", 1],
  ["use.ball.hit.vince", "Vince", "bounce.vince", 1],
  ["use.ball.hit.donnie", "Donnie", "bounce.donnie", 1],
  ["use.quarters.hit.vince", "Vince", "change.vince", 1],
  ["hands.cards.vince", "Vince", "cards.vince", 1],
  ["hands.cards.donnie", "Donnie", "cards.donnie", 1],
  ["hands.throw.vince", "Vince", "brush.vince", 1],
  ["hands.throw.donnie", "Donnie", "brush.donnie", 1],
  ["hands.cutter.vince", "Vince", "away.vince", 1],
  ["hands.cutter.donnie", "Donnie", "away.donnie", 1],
  ["temper.vince.2", "Vince", "H2.04", 1],
  ["temper.donnie.2", "Donnie", "H2.06", 1],
] as const;
const point = (o: Object3D) => o.getWorldPosition(new Vector3());

beforeAll(async () => { await readTheList(); }, 90_000);
for (const tier of ["rough", "film"] as const) {
  for (const batch of [touches, routes]) it(tier + (batch === touches ? ": contact responses" : ": acts") +
      " seen on the actual route, including entry, both wrists, contact, clearance and exit", async () => {
    const seated = await seatThree(tier, true);
    const errors: string[] = [];
    try {
      for (const [gag, man, id, count] of batch) {
        const e = startNight({ preset: "night.later", seed: 1987, autoplay: false, gag }).engine;
        const w = e.world, s = w.men[man], m = seated.men[man];
        const sides = count === 2 ? ["R", "L"] as const : ["R"] as const;
        const tips = sides.map(side => m.root.getObjectByName("index_3_" + side)!);
        const cheek = id.startsWith("cheek.");
        const silent = !/^[A-H]\d+\.\d+$/.test(id);
        let firstZ: number | undefined, lastZ = Infinity, minY = Infinity, maxY = -Infinity;
        let minX = Infinity, maxX = -Infinity, near = Infinity, far = 0, stamp = -1;
        let started = -1, spoke = -1, contact = 0, maxError = 0, worst = 0, when = 0, finished = false;
        let prev: Vector3[] | undefined, seek: { w: World; p: Vector3[] } | undefined;
        // Both the response and any words must still arrive by tick 2100.
        // Tonic growth starts at 1932 and has up to 56 puppet steps of
        // motion. Follow that same act all the way back to a free hand.
        const deadline = 2100;
        for (let t = 0; t < deadline + 56 * k + 1; ++t) {
          if (t >= deadline && (started < 0 || finished || (!silent && spoke < 0))) break;
          e.step(1);
          for (const h of w.game.happenings) if (h.kind === "thing_done" && h.name === gag && h.man === man) stamp = h.happenedTick!;
          const said = w.talk.started.find(l => l.lineId === id);
          if (said) spoke = said.startTick;
          if (finished && (silent || spoke >= 0)) break;
          const g = gestureAt(s, w.tick, k);
          if (!finished && (g?.id === id || started >= 0)) {
            if (started < 0) started = w.tick;
            const draw = m.drawAt(w, w.tick) as { order: string[] };
            const wrists = sides.map(side => point(seated.bones[man][side]));
            if (prev) for (let j = 0; j < count; ++j) {
              const d = wrists[j]!.distanceTo(prev[j]!);
              if (d > worst) { worst = d; when = w.tick; }
            }
            prev = wrists;
            const pose = linePoseAt(w, man, w.tick, k);
            if (!g || g.id !== id) {
              finished = true;
              if (pose?.id === id) errors.push(id + " remained after withdrawal");
              continue;
            }
            if (!g.share) continue;
            if (batch === touches && (pose?.L || s.gesture?.event !== gag || s.action === "ante"))
              errors.push(id + " took another action's hand or started from a voice at " + w.tick);
            if (id === "H1.14" && (s.lookAt !== "cards" || pose?.L)) errors.push("Vince turned or used both hands");
            if (pose?.id !== id || !draw.order.includes("line") || (count === 2 && !pose.L)) {
              errors.push(id + " not drawn at " + w.tick + " (" + s.action + ")");
              break;
            }
            if (g.share !== 1) continue;
            ++contact;
            // WorldTake serializes slices as JSON. In particular it never
            // stores the non-enumerable getter for the live head.
            if (!seek) seek = { w: JSON.parse(JSON.stringify(w)), p: tips.map(point) };
            for (let j = 0; j < count; ++j) {
              const tip = point(tips[j]!);
              maxError = Math.max(maxError, tip.distanceTo(new Vector3(...pose[sides[j]!]!.at)));
              if (id === "G5.05") {
                const h = s.headDrawn!;
                const lip = tip.sub(new Vector3(...h.p)).applyQuaternion(new Quaternion(...h.q).invert());
                if (lip.y >= 0 || lip.y < -0.08 || lip.z < 0.1 || Math.abs(lip.x) > 0.055)
                  errors.push(id + " missed his mustache at " + w.tick);
              }
              if (id === "H1.09") {
                const chest = tip.distanceTo(new Vector3(...s.own!.jacket!));
                near = Math.min(near, chest);
                far = Math.max(far, chest);
              }
              if (cheek || id === "H1.03" || id === "H1.12" || id === "H1.14" || id === "G5.16" || id === "G5.17") {
                const h = s.headDrawn!;
                const local = tip.sub(new Vector3(...h.p)).applyQuaternion(new Quaternion(...h.q).invert());
                firstZ ??= local.z;
                lastZ = local.z;
                minY = Math.min(minY, local.y);
                maxY = Math.max(maxY, local.y);
                minX = Math.min(minX, local.x);
                maxX = Math.max(maxX, local.x);
                if ((cheek || id === "H1.03") && (local.x >= -0.07 || local.z < 0.06 || local.y > 0.02 || local.y < -0.06))
                  errors.push(id + " missed his cheek at " + w.tick);
                if (id === "G5.17" && (local.x > -0.09 || local.y < 0.06 || local.z < 0))
                  errors.push(id + " missed his temple at " + w.tick);
              }
            }
          }
        }
        const log = [id, started, spoke, contact, "miss mm", (maxError * 1000).toFixed(3),
          "wrist mm", (worst * 1000).toFixed(3), "at", when].join(" ");
        console.log("MEASURED", tier, log);
        if (started < 0 || (silent ? spoke >= 0 : spoke < 0) || !finished || contact < 6 * k || maxError >= 0.012 || worst * 1000 > BAR_MM) errors.push(log);
        if (batch === touches && (stamp < 0 || stamp >= started || s.replies?.seen[id] !== stamp))
          errors.push(id + " no earlier touch at " + stamp);
        if ((cheek || id === "H1.03") && maxY - minY < 0.025) errors.push(id + " never checked his cheek");
        if (id === "H1.12" && (maxX - minX < 0.13 || minY > -0.03 || maxY < 0.024 || lastZ > 0.1))
          errors.push("Donnie missed the wipe across his brow and cheek");
        if (id === "H1.09" && (near > 0.05 || far - near < 0.014)) errors.push("Donnie missed the answering pat");
        if (id === "H1.14" && (minY < 0.13 || (firstZ ?? 0) - lastZ < 0.14)) errors.push("Vince did not smooth his hair back");
        if (id === "G5.16" && (minY < 0.13 || maxY - minY < 0.008)) errors.push("Donnie never checked his hairline");
        if (id === "H1.05" && started >= spoke) errors.push("Vince waited for the verdict");
        if ((id === "H1.13" || id === "H1.14" || id === "H1.17") && started <= spoke) errors.push(id + " did not exercise the ante");
        if (seek) {
          expect(seek.w.men[man].headDrawn).toBeUndefined();
          const recorded = JSON.stringify(seek.w);
          m.drawAt(seek.w, seek.w.tick);
          tips.forEach((tip, i) => {
            if (point(tip).distanceTo(seek!.p[i]!) > 0.00001) errors.push(id + " " + sides[i] + " changed on a seek");
          });
          expect(JSON.stringify(seek.w)).toBe(recorded);
        }
      }
      expect(errors).toEqual([]);
    } finally { seated.leave(); }
  }, 240_000);
}
