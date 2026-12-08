import * as THREE from "three";
import { describe, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { Thing } from "../src/core/world";
import { sinceBodyStep } from "../src/scenes/men/lookhold";
import { moneyTopInSalsPlace, seatSal } from "../src/scenes/sal/built/man";
import { moneyOnWay, moneyTopWithWay } from "../src/scenes/sal/built/moneyway";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { readTheList } from "../src/sound/testing/listread";

// SCRATCH (the lead's B3206 (3)): on every off-step tick his right hold moved for the world's money with nothing
// of his money drawn on a move (the row's own telling, copied), print the ids of the stacks and roll whose
// WORLD's place changed on the tick and whether the table hides each.
const K = config.clock.tickHz / config.clock.puppetStepHz;
const SEEDS = (process.env.ZZ_SEEDS ?? "1987,3").split(",").map(Number);
const inXZ = (x: number, z: number): boolean => x >= -0.45 && x <= -0.04 && z >= -0.46 && z <= -0.12;
describe("scratch: the unseen ticks", () => {
  for (const seed of SEEDS) it(`seed ${seed}`, async () => {
    await readTheList();
    const man = await joinFromDisk("rough", { stepped: false });
    seatSal(man, config);
    const unreg = registerSalHandSteps(man, config);
    const right = man.body.holds.R as THREE.Object3D;
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    const world = night.engine.world;
    const at = new THREE.Vector3(), wasR = new THREE.Vector3();
    const standing = (): Map<string, string> => {
      const m = new Map<string, string>();
      for (const t of world.things.list) {
        if (!t || t.where !== "table" || (t.id !== "roll.Sal.0" && !t.id.startsWith("stack.Sal."))) continue;
        m.set(t.id, `${t.p.join(",")}|${t.q.join(",")}`);
      }
      return m;
    };
    const sameSet = (a: Map<string, string>, b: Map<string, string>): boolean => {
      if (a.size !== b.size) return false;
      for (const [k, v] of a) if (b.get(k) !== v) return false;
      return true;
    };
    const drawnTell = (): { onMove: number; set: string } => {
      let onMove = 0, set = "";
      for (const t of world.things.list) {
        if (!t || (t.kind !== "stack" && t.id !== "roll.Sal.0")) continue;
        const dr = drawnOnMove(world, t, world.tick);
        const standsWorld = t.where === "table";
        const p = dr ? dr.p : t.p;
        const d = t.data ?? {};
        const his = t.id === "roll.Sal.0" || t.id.startsWith("stack.Sal.") || inXZ(p[0], p[2]) || inXZ(t.p[0], t.p[2]) || inXZ(Number(d.mvFx), Number(d.mvFz)) || (d.path === true && inXZ(Number(d.toX), Number(d.toZ)));
        if (his && dr && !dr.hidden) onMove++;
        if (his && (dr ? !dr.hidden && (dr.part === "stands" || dr.part === "landed") : standsWorld)) set += `${t.id}:${p[0].toFixed(5)},${p[1].toFixed(5)},${p[2].toFixed(5)};`;
      }
      return { onMove, set };
    };
    let wasP = new Map<string, readonly number[]>();
    let wasDrawn = new Map<string, string>();
    let setWas = standing(), topWas = 0, clearWayWas = 0, onMoveWas = 0, drawnSetWas = "", has = false;
    let unseen = 0, hiddenCause = 0, otherCause = 0, hiddenAny = 0;
    const lines: string[] = [];
    while (!world.game.over) {
      night.engine.step(1);
      const s = world.men.Sal;
      const offStep = sinceBodyStep(world.tick, s.actionSince, K) > 0;
      const way = moneyOnWay(world.things.list, world.tick);
      const top = moneyTopWithWay(moneyTopInSalsPlace(world), way, config.seat.tableHeightM);
      const topMm = (top - topWas) * 1000;
      const clearWay = way.filter((m) => m.id === "roll.Sal.0" || m.id.startsWith("stack.Sal.")).length;
      const set = standing();
      man.drawAt(world, world.tick);
      right.getWorldPosition(at);
      const clears = !sameSet(setWas, set) || clearWay > 0 || clearWayWas > 0;
      const dt = drawnTell();
      const drawnMoney = dt.onMove > 0 || onMoveWas > 0 || dt.set !== drawnSetWas;
      // every stack and his roll: the world's place and how it is drawn on this tick
      const nowP = new Map<string, readonly number[]>();
      const nowDrawn = new Map<string, string>();
      const movedW: string[] = [];
      const hiddenNow: string[] = [];
      for (const t of world.things.list as Thing[]) {
        if (!t || (t.kind !== "stack" && t.id !== "roll.Sal.0")) continue;
        nowP.set(t.id, [t.p[0], t.p[1], t.p[2]]);
        const dr = drawnOnMove(world, t, world.tick);
        const p = dr ? dr.p : t.p;
        if (dr && dr.hidden) hiddenNow.push(`${t.id} (mvKind ${String((t.data ?? {}).mvKind)}, mvSeat ${String((t.data ?? {}).mvSeat)}, where "${t.where}", path ${(t.data ?? {}).path === true}, world's place in his place ${inXZ(t.p[0], t.p[2])})`);
        nowDrawn.set(t.id, `${p[0].toFixed(5)},${p[1].toFixed(5)},${p[2].toFixed(5)}`);
        const w = wasP.get(t.id);
        if (!w || w[0] !== t.p[0] || w[1] !== t.p[1] || w[2] !== t.p[2]) {
          const d = t.data ?? {};
          const dMoved = wasDrawn.get(t.id) !== nowDrawn.get(t.id);
          movedW.push(`${t.id} [world ${w ? `${(Math.hypot(t.p[0] - w[0]!, t.p[1] - w[1]!, t.p[2] - w[2]!) * 1000).toFixed(2)} mm` : "new"}, where "${t.where}", path ${d.path === true}, mvKind ${String(d.mvKind)}, mvSeat ${String(d.mvSeat)}, in his place ${inXZ(t.p[0], t.p[2])}; the table: ${dr ? `${dr.hidden ? "HIDES it" : "draws it"} (part ${dr.part})` : "draws it where the world has it"}; its drawn place ${dMoved ? "changed" : "did not change"}]`);
        }
      }
      if (has && offStep) {
        const mm = at.distanceTo(wasR) * 1000;
        if (mm > 0.01 && (topMm !== 0 || clears) && !drawnMoney) {
          unseen++;
          const anyHidden = /HIDES it/.test(movedW.join(" "));
          if (hiddenNow.length > 0) hiddenAny++;
          if (anyHidden) hiddenCause++; else otherCause++;
          lines.push(`UNSEEN seed ${seed} tick ${world.tick}, "${s.action}" since ${s.actionSince}: his hold ${mm.toFixed(2)} mm; the top's change ${topMm.toFixed(2)} mm; clear's way ${clearWay} (${clearWayWas} the tick before); on a way: ${way.map((m) => `${m.id} ${m.share.toFixed(3)}${m.coming ? " coming" : " leaving"}`).join(", ") || "none"}; stacks whose world's place changed: ${movedW.length ? movedW.join("; ") : "NONE"}; every stack the table hides on this tick: ${hiddenNow.join("; ") || "none"}`);
        }
      }
      wasP = nowP;
      wasDrawn = nowDrawn;
      wasR.copy(at);
      setWas = set;
      topWas = top;
      clearWayWas = clearWay;
      onMoveWas = dt.onMove;
      drawnSetWas = dt.set;
      has = true;
    }
    unreg();
    for (const l of lines) console.log(l);
    console.log(`UNSEEN seed ${seed}: ${unseen} ticks; with a stack the table hides among those whose world's place changed: ${hiddenCause}; without: ${otherCause}; ticks with any stack hidden: ${hiddenAny}; ticks read ${world.tick}`);
  }, 900_000);
});
