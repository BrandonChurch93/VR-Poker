// First natural cut, as drawn, with no fixture deck or tick search window.
import { expect, it } from "vitest";
import { SkinnedMesh, Vector3 } from "three";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { readTheList } from "../src/sound/testing/listread";
import { BAR_MM } from "../src/scenes/men/nightwrists.tool";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import record from "../src/scenes/sal/built/record.seated.film.json";
import { drawnOnMove } from "../src/scenes/table/onmove";
import { STEPS } from "../src/scenes/table/handsteps";
import { kindOf } from "../src/scenes/table/kinds";
import { TABLE } from "../src/scenes/table/layout";

const [width, thick, length] = kindOf("card").size;
const clip = record.actions.performances.find(p => p.name === "sal.action.shuffle.3")!;
const [before, take, out, back, after] = ["riffle_push", "cut_lift", "cut_out", "cut_lift", "riffle_push"]
  .map((name, i) => clip.held[i > 2 ? clip.heldNames.lastIndexOf(name) : clip.heldNames.indexOf(name)]);

for (const seed of [2, 1987]) it("supported half-deck cut on Sal's middle pad, both tiers, seed " + seed, async () => {
  await readTheList();
  const { engine } = startNight({ preset: "night.first", mode: "capture", autoplay: true, seed });
  const w = engine.world, k = config.clock.tickHz / config.clock.puppetStepHz;
  expect([before, take, out, back, after, k]).toEqual([19,24,28,33,37,4]);
  const rigs = await Promise.all((["rough","film"] as const).map(async tier => {
    const man = await joinFromDisk(tier);
    seatSal(man, config);
    const skin: { mesh: SkinnedMesh; i: number; joint: string }[] = [];
    man.root.traverse(o => {
      const mesh = o as SkinnedMesh;
      if (!mesh.isSkinnedMesh) return;
      const ix = mesh.geometry.getAttribute("skinIndex"), wt = mesh.geometry.getAttribute("skinWeight");
      for (let i = 0; i < ix.count; i++) {
        let j = 0;
        for (let a = 1; a < 4; a++) if (wt.getComponent(i, a) > wt.getComponent(i, j)) j = a;
        const joint = mesh.skeleton.bones[ix.getComponent(i, j)]?.name ?? "";
        if (/^(hand|thumb|index|middle|ring|little|pinky)(_[0-9])?_[LR]$/.test(joint)) skin.push({ mesh, i, joint });
      }
    });
    expect(skin.length).toBe(tier === "rough" ? 805 : 2023);
    const bones = ["hand_L","hand_R"].map(n => man.root.getObjectByName(n)!).concat(man.body.holds.L, man.body.holds.R);
    return { tier, man, bones, skin, prior: [] as Vector3[], peak: [0,0,0,0], lo: Infinity, hi: -Infinity, reads: 0 };
  }));
  const off = registerSalHandSteps(rigs[0].man, config);
  const v = new Vector3();
  let since = -1, until = -1, shuffles = 0, peak = 0, prior = 0, furthest = 0, reads = 0, moving = 0;
  let state = "";
  try {
    while (!w.game.over && w.tick < 900 * config.clock.tickHz) {
      engine.step(1);
      const s = w.men.Sal, t = w.tick;
      if (since < 0 && s.action === "shuffle" && t === s.actionSince) {
        shuffles++;
        const { now } = rigs[0].man.drawAt(w, t);
        if (now.name !== clip.name) continue;
        since = t; until = s.actionUntil;
      }
      if (since < 0) continue;
      if (t === until) break;
      if (s.action !== "shuffle" || s.actionSince !== since || s.actionUntil !== until) throw Error("cut interrupted " + t);
      const step = Math.floor((t - since) / k);
      const deck = w.things.list.filter(c => c.kind === "card").sort((a,b) => a.p[1] - b.p[1]);
      if (deck.length !== 52 || new Set(deck.map(c => c.id)).size !== 52) throw Error("identity " + t);
      const snap = JSON.stringify(deck.map(c => [c.id,c.data.index,c.data.slot,c.data.spot,c.heldBy,c.p,c.q]));
      if (t === since) state = snap;
      if (snap !== state) throw Error("changed world deck " + t);
      const shown = deck.map(c => drawnOnMove(w,c,t));
      const top = shown[51]?.p ?? deck[51].p;
      const dx = top[0] - deck[51].p[0], carrying = step > take && step < back;
      if (carrying ? !(dx < 0 && dx > -width / 2) : dx !== 0) throw Error("packet not supported or missing " + t + ": " + dx);
      if ((step > take && step <= out && dx > prior) || (step > out && step <= back && dx < prior))
        throw Error("packet reversed away from cut_out " + t);
      if ((t - since) % k && dx !== prior) throw Error("moved off step " + t);
      peak = Math.max(peak, Math.abs(dx - prior)); prior = dx;
      if (step === out) furthest = Math.max(furthest, -dx);
      for (const [i,c] of deck.entries()) {
        const d = shown[i], p = d?.p ?? c.p;
        if (d?.hidden || c.heldBy !== null || c.where !== "table" || c.data.spot !== "deck" ||
            Math.abs(p[0] - deck[0].p[0] - (i < 26 ? 0 : dx)) > 1e-9 || p[2] !== deck[0].p[2] ||
            Math.abs(p[1] - TABLE.feltY - (i + 0.5) * thick) > 1e-8 ||
            (d && d.q.some((a,j) => a !== c.q[j]))) throw Error("split packet " + c.id + " at " + t);
        if (d) moving++;
        reads++;
      }
      if (step < before || step > after) continue;
      for (const r of rigs) {
        const { now } = r.man.drawAt(w,t);
        if (now.name !== clip.name || now.step !== step) throw Error("wrong cut beat " + t);
        r.man.root.updateMatrixWorld(true);
        const pos = r.bones.map(b => b.getWorldPosition(new Vector3()));
        if (r.prior.length) pos.forEach((p,i) => r.peak[i] = Math.max(r.peak[i], 1000 * p.distanceTo(r.prior[i])));
        r.prior = pos;
        let pad = Infinity;
        for (const { mesh, i, joint } of r.skin) {
          mesh.getVertexPosition(i,v).applyMatrix4(mesh.matrixWorld);
          const z = Math.abs(v.z - top[2]) < length / 2;
          const on = z && Math.abs(v.x - top[0]) < width / 2;
          const under = z && Math.abs(v.x - deck[0].p[0]) < width / 2;
          const clearance = 1000 * (v.y - TABLE.feltY - thick * (on ? 52 : under ? 26 : 0));
          if (clearance < -1e-4) throw Error(r.tier + " penetrated " + joint + " " + clearance + " at " + t);
          if (on && joint === "middle_3_L") pad = Math.min(pad,clearance);
        }
        if (step >= take && step <= back) {
          if (!(pad >= 0 && pad <= 0.05)) throw Error(r.tier + " pad " + pad + " mm at " + t);
          r.lo = Math.min(r.lo,pad); r.hi = Math.max(r.hi,pad); r.reads++;
        }
      }
    }
    expect(shuffles).toBe(seed === 2 ? 3 : 4);
    expect(since).toBeGreaterThan(0);
    expect([until - since, reads, moving]).toEqual([228, 228 * 52, 26 * (back - take - 1) * k]);
    expect(furthest).toBeCloseTo(0.028575, 8);
    expect(peak).toBeLessThanOrEqual(STEPS.stepMostM);
    for (const r of rigs) {
      expect(r.reads).toBe((back - take + 1) * k);
      expect(Math.max(...r.peak)).toBeLessThanOrEqual(BAR_MM);
      console.log(JSON.stringify({seed, since, until, reads, moving, peak, furthest, tier:r.tier, speeds:r.peak, gap:[r.lo,r.hi], samples:r.reads}));
    }
  } finally { off(); for (const r of rigs) r.man.dispose(); }
}, 240000);
