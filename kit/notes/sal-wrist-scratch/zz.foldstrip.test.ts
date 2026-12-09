// SCRATCH, never committed (the lead's B4694 (3); needs deep_hook.py laid in sip.ts): stills from the seat of the
// fold's steps drawn alone, the standing glass's guard on and off, on one tier, and where his left wrist (hand_L)
// and forearm (forearm_L) stand in the picture each way (the same state drawn in Node, put through the seat's
// camera as src/capture/gamescene.ts aims it).
// Env TIER (rough), W, H (1280, 720), VARIANT (1), STEPS ("8,9,10,11").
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
    const steps = (process.env.STEPS ?? "8,9,10,11").split(",").map(Number);
    const site = await frozenSite();
    const served = await serveDirs([site.dir, site.publicDir]);
    const { browser, page } = await launch({ width: W, height: H });
    mkdirSync("/tmp/zz/strip", { recursive: true });
    try {
      await page.setViewportSize({ width: W, height: H });
      await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
      const out = await page.evaluate(async ([variant, steps]: [number, number[]]) => {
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
        const stills: { step: number; off: boolean; tick: number; url: string }[] = [];
        for (const off of [false, true]) for (const step of steps) {
          (window as any).__zzGuardOff = off;
          w.tick = since + step * k;
          stills.push({ step, off, tick: w.tick, url: api.still("eyes") });
        }
        (window as any).__zzGuardOff = false;
        return { was, t0, since, glass, head: w.hands.head, stills, info: api.info ? { tier: api.info().tier, sceneTier: api.info().sceneTier, samples: api.info().samples, format: api.info().format } : null };
      }, [variant, steps] as [number, number[]]);
      console.log(`STRIP ${tier} ${W}x${H}; page was ${JSON.stringify(out.was)}; fold variant ${variant} since ${out.since}; info ${JSON.stringify(out.info)}`);
      console.log(`STRIP glass: ${out.glass.join("; ")}; head ${JSON.stringify(out.head)}`);
      for (const s of out.stills) {
        const file = `/tmp/zz/strip/${tier}.step${s.step}.${s.off ? "off" : "on"}.png`;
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
      const G = globalThis as unknown as { __zzGuardOff?: boolean };
      const names = ["hand_L", "forearm_L"] as const;
      const objs = names.map((n) => man.root.getObjectByName(n)!);
      const idleB: Before = { action: "idle", variant: 0, since: out.t0, line: null, lineSince: -1 };
      const at = (step: number, off: boolean): THREE.Vector3[] => {
        G.__zzGuardOff = off;
        const tick = out.since + step * k;
        world.tick = tick;
        Object.assign(world.men.Sal as unknown as Record<string, unknown>, { action: "fold", variant, actionSince: out.since, actionUntil: out.since + 12 * k, cut: false, cutOf: null, before: idleB, befores: [idleB], homing: null });
        man.drawAt(world, tick, {});
        man.root.updateMatrixWorld(true);
        G.__zzGuardOff = false;
        return objs.map((o) => o.getWorldPosition(new THREE.Vector3()));
      };
      const gl = world.things.list.find((t) => t.id === "glass.Sal")!;
      const gTop = px(new THREE.Vector3(gl.p[0], config.seat.tableHeightM + 0.085, gl.p[2])), gFoot = px(new THREE.Vector3(gl.p[0], config.seat.tableHeightM, gl.p[2]));
      console.log(`STRIPPX ${tier} glass.Sal's axis in the picture: top (${gTop[0].toFixed(1)}, ${gTop[1].toFixed(1)}) px, foot (${gFoot[0].toFixed(1)}, ${gFoot[1].toFixed(1)}) px; its 85 mm stand ${Math.hypot(gTop[0] - gFoot[0], gTop[1] - gFoot[1]).toFixed(1)} px tall`);
      for (const step of steps) {
        const on = at(step, false), off = at(step, true);
        for (let j = 0; j < names.length; j++) {
          const a = px(on[j]!), b = px(off[j]!);
          const d = on[j]!.clone().sub(off[j]!);
          console.log(`STRIPPX ${tier} step ${String(step).padStart(2)} ${names[j]!.padEnd(9)} | on (${a[0].toFixed(1)}, ${a[1].toFixed(1)}) px | off (${b[0].toFixed(1)}, ${b[1].toFixed(1)}) px | on less off ${(a[0] - b[0]).toFixed(1)} px across, ${(b[1] - a[1]).toFixed(1)} px up, ${Math.hypot(a[0] - b[0], a[1] - b[1]).toFixed(1)} px | in the room ${(d.length() * 1000).toFixed(1)} mm, lift ${(d.y * 1000).toFixed(1)} mm | from the eyes ${(on[j]!.distanceTo(cam.position)).toFixed(3)} m`);
        }
      }
      man.dispose();
    } finally {
      await browser.close();
      await served.close();
    }
  }, 600000);
});
