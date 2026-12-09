// SCRATCH, never committed as a row (the lead's B4807 (4) and (5); made by gen_strip4.py from
// zz.foldstrip3.test.ts; needs mend_foldlift.py STAGE=trial FIRST=4 and mend_foldmove.py STAGE=trial with the
// fourth way's table baked in man.ts): stills from the seat of the fold's steps 6 to 11 and of the first two
// steps of the idle that follows it (12, 13), each drawn alone, two ways: today (the table off: the guard alone)
// and move (the baked table); and where his left wrist and forearm stand in the picture against today (the same
// state drawn in Node).
// Env TIER (rough), W, H (1280, 720), VARIANT (1), PLAN ("today:6,7,...;move:...").
import { mkdirSync, writeFileSync } from "node:fs";
import * as THREE from "three";
import { describe, it } from "vitest";
import { clockNumbers, config } from "../src/core/config";
import { createRandom } from "../src/core/random";
import { emptyWorld, type Before, type Ctx } from "../src/core/world";
import { eyesFovDegrees, gameViews } from "../src/capture/views";
import { seatSal } from "../src/scenes/sal/built/man";
import { joinFromDisk } from "../src/scenes/sal/built/testing";
import { system as tableSystem } from "../src/scenes/table";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

describe("foldstrip", () => {
  it("strip", async () => {
    const tier = (process.env.TIER ?? "rough") as "rough" | "film";
    const W = Number(process.env.W ?? 1280), H = Number(process.env.H ?? 720);
    const variant = Number(process.env.VARIANT ?? 1);
    const site = await frozenSite();
    const served = await serveDirs([site.dir, site.publicDir]);
    const { browser, page } = await launch({ width: W, height: H });
    mkdirSync("/tmp/zz/strip4", { recursive: true });
    try {
      await page.setViewportSize({ width: W, height: H });
      await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
      const plan = (process.env.PLAN ?? "today:6,7,8,9,10,11,12,13;move:6,7,8,9,10,11,12,13").split(";").map((p) => { const [way, st] = p.split(":"); return { way: way!, steps: st!.split(",").map(Number) }; });
      const LEAST = [0, 0, 0, 0.0625, 0.0465, 0.0425, 0.0455];
      const out = await page.evaluate(async ([variant, plan, least]: [number, { way: string; steps: number[] }[], number[]]) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const api = (window as any).vrPoker;
        await api.ready;
        const w = api.state();
        const k = 4;
        const t0 = w.tick;
        const since = t0 + 100 * k;
        const idleB = { action: "idle", variant: 0, since: t0, line: null, lineSince: -1 };
        const m = w.men.Sal;
        const was = { action: m.action, variant: m.variant, actionSince: m.actionSince, tick: t0 };
        Object.assign(m, { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: idleB, befores: [idleB], homing: null });
        const glass = w.things.list.filter((t: any) => t.id === "glass.Sal").map((t: any) => `${t.where} on ${t.data.on} (${t.p[0].toFixed(3)},${t.p[1].toFixed(3)},${t.p[2].toFixed(3)})`);
        const stills: { step: number; way: string; tick: number; url: string }[] = [];
        const W = window as any;
        for (const p of plan) for (const step of p.steps) {
          // today: the table off (the guard alone, as the tree stands at fc77bcca); least: the least lift of
          // steps 8 to 11; rise: the table baked in man.ts.
          W.__zzFoldOff = p.way === "today";
          if (p.way === "least") W.__zzFoldLift = least; else delete W.__zzFoldLift;
          W.__zzFoldRedo = true;
          const ended = { action: "fold", variant, since, line: null, lineSince: -1 };
          Object.assign(m, step < 12
            ? { action: "fold", variant, actionSince: since, actionUntil: since + 12 * k, cut: false, cutOf: null, before: idleB, befores: [idleB], homing: null }
            : { action: "idle", variant: 0, actionSince: since + 12 * k, actionUntil: since + 12 * k + 4000, cut: false, cutOf: null, before: ended, befores: [ended], homing: null });
          w.tick = since + step * k;
          stills.push({ step, way: p.way, tick: w.tick, url: api.still("eyes") });
        }
        W.__zzFoldOff = false;
        delete W.__zzFoldLift;
        W.__zzFoldRedo = true;
        return { was, t0, since, glass, head: w.hands.head, stills, info: api.info ? { tier: api.info().tier, sceneTier: api.info().sceneTier, samples: api.info().samples, format: api.info().format } : null };
      }, [variant, plan, LEAST] as [number, { way: string; steps: number[] }[], number[]]);
      console.log(`STRIP ${tier} ${W}x${H}; page was ${JSON.stringify(out.was)}; fold variant ${variant} since ${out.since}; info ${JSON.stringify(out.info)}`);
      console.log(`STRIP glass: ${out.glass.join("; ")}; head ${JSON.stringify(out.head)}`);
      for (const s of out.stills) {
        const file = `/tmp/zz/strip4/${tier}.step${s.step}.${s.way}.png`;
        writeFileSync(file, Buffer.from(s.url.split(",")[1]!, "base64"));
        console.log(`STRIP wrote ${file} (tick ${s.tick})`);
      }
      // The same state in Node, through the seat's camera.
      const k = clockNumbers(config).tickHz / config.clock.puppetStepHz;
      const ctx: Ctx = { config, random: createRandom(config.seed), clock: clockNumbers() };
      const man = await joinFromDisk(tier);
      seatSal(man, config);
      const world = emptyWorld(config, 2);
      tableSystem.init(world, ctx);
      const head = out.head as { p: number[]; q: number[] };
      const cam = new THREE.PerspectiveCamera(eyesFovDegrees(config, W / H), W / H, 0.05, 50);
      cam.up.set(0, 1, 0);
      cam.position.set(head.p[0]!, head.p[1]!, head.p[2]!);
      const v1 = gameViews["room.v1"]!;
      const turned = head.q[0] !== 0 || head.q[1] !== 0 || head.q[2] !== 0;
      if (turned) cam.quaternion.set(head.q[0]!, head.q[1]!, head.q[2]!, head.q[3]!);
      else cam.lookAt(head.p[0]! + v1.aim[0] - v1.from[0], head.p[1]! + v1.aim[1] - v1.from[1], head.p[2]! + v1.aim[2] - v1.from[2]);
      cam.updateProjectionMatrix();
      cam.updateMatrixWorld(true);
      console.log(`STRIP camera: at (${cam.position.toArray().map((v) => v.toFixed(3)).join(", ")}) m, upright angle ${cam.fov} degrees, head turned ${turned}`);
      const px = (v: THREE.Vector3): [number, number] => { const n = v.clone().project(cam); return [(n.x + 1) / 2 * W, (1 - n.y) / 2 * H]; };
      const G = globalThis as unknown as { __zzFoldOff?: boolean; __zzFoldLift?: number[]; __zzFoldRedo?: boolean };
      const names = ["hand_L", "forearm_L"] as const;
      const objs = names.map((n) => man.root.getObjectByName(n)!);
      const idleB: Before = { action: "idle", variant: 0, since: out.t0, line: null, lineSince: -1 };
      const at = (step: number, way: string): THREE.Vector3[] => {
        G.__zzFoldOff = way === "today";
        if (way === "least") G.__zzFoldLift = LEAST; else delete G.__zzFoldLift;
        G.__zzFoldRedo = true;
        const tick = out.since + step * k;
        world.tick = tick;
        const ended: Before = { action: "fold", variant, since: out.since, line: null, lineSince: -1 };
        Object.assign(world.men.Sal as unknown as Record<string, unknown>, step < 12
          ? { action: "fold", variant, actionSince: out.since, actionUntil: out.since + 12 * k, cut: false, cutOf: null, before: idleB, befores: [idleB], homing: null }
          : { action: "idle", variant: 0, actionSince: out.since + 12 * k, actionUntil: out.since + 12 * k + 4000, cut: false, cutOf: null, before: ended, befores: [ended], homing: null });
        man.drawAt(world, tick, {});
        man.root.updateMatrixWorld(true);
        G.__zzFoldOff = false;
        delete G.__zzFoldLift;
        return objs.map((o) => o.getWorldPosition(new THREE.Vector3()));
      };
      const gl = world.things.list.find((t) => t.id === "glass.Sal")!;
      const gTop = px(new THREE.Vector3(gl.p[0], config.seat.tableHeightM + 0.085, gl.p[2])), gFoot = px(new THREE.Vector3(gl.p[0], config.seat.tableHeightM, gl.p[2]));
      console.log(`STRIPPX ${tier} glass.Sal's axis in the picture: top (${gTop[0].toFixed(1)}, ${gTop[1].toFixed(1)}) px, foot (${gFoot[0].toFixed(1)}, ${gFoot[1].toFixed(1)}) px; its 85 mm stand ${Math.hypot(gTop[0] - gFoot[0], gTop[1] - gFoot[1]).toFixed(1)} px tall`);
      for (const way of ["move"]) for (const step of [6, 7, 8, 9, 10, 11, 12, 13]) {
        const on = at(step, way), off = at(step, "today");
        for (let j = 0; j < names.length; j++) {
          const a = px(on[j]!), b = px(off[j]!);
          const d = on[j]!.clone().sub(off[j]!);
          console.log(`STRIPPX ${tier} ${way.padEnd(5)} step ${String(step).padStart(2)} ${names[j]!.padEnd(9)} | ${way} (${a[0].toFixed(1)}, ${a[1].toFixed(1)}) px | today (${b[0].toFixed(1)}, ${b[1].toFixed(1)}) px | ${way} less today ${(a[0] - b[0]).toFixed(1)} px across, ${(b[1] - a[1]).toFixed(1)} px up, ${Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(1)} px | in the room ${(d.length() * 1000).toFixed(1)} mm, lift ${(d.y * 1000).toFixed(1)} mm`);
        }
      }
      man.dispose();
    } finally {
      await browser.close();
      await served.close();
    }
  }, 600000);
});
