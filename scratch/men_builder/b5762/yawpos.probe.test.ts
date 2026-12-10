// PROBE ONLY, never committed (B5762 (3)): Vince as the page draws him (the sipyaw tool's own world and writes) at each
// of the tool's looks: on every drawn step of each sip whole and of each sip cut by his rest after each step, the
// shoulders' yaw drawn, what is drawn, and the places of the two wrists, the right hold and the chest. Reads the tree
// as it stands; changes nothing.
import * as THREE from "three";
import { writeFileSync } from "node:fs";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import { headOf } from "../src/faces/head";
import { lineOnDisk, parseGlb, repoPath } from "../src/scenes/sal/built/testing";
import { joinVince, seatVince } from "../src/scenes/vince/built/man";
import { longestWayToRest } from "../src/scenes/men/sip";
import { heldLookPoint } from "../src/scenes/men/lookbound";
import { seatedHead } from "../src/scenes/sal/puppet/rest";
import { frameOf } from "../src/scenes/sal/puppet/pose";
import { ACTIONS } from "../src/scenes/sal/puppet/actions";
import { readTheList } from "../src/sound/testing/listread";
it("yaw positions", async () => {
  const tier = process.env.B5762_TIER ?? "rough";
  await readTheList();
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true } as never) as any;
  night.engine.step(k);
  const world = night.engine.world as any;
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const b = await parseGlb(repoPath("public", "assets", "men", `vince-body.${tier}.glb`));
  const h = await parseGlb(repoPath("public", "assets", "men", `vince-head.${tier}.glb`));
  const man = joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince" as never, tier as never, h.scene), lines } as never) as any;
  seatVince(man, config as never);
  const who = "Vince";
  const parts = ["hand_R", "hand_L", "vince_hold_R", "chest"].map((n) => man.root.getObjectByName(n) as THREE.Object3D);
  const s = world.men[who] as any;
  const T0 = 4000;
  const rest = { action: "idle", variant: 0, since: T0 - 400, line: null, lineSince: 0 };
  let shown: any;
  const out: string[] = [];
  const f = (v: THREE.Vector3) => v.toArray().map((x) => (x * 1000).toFixed(2)).join(" ");
  const at = (tick: number) => { shown = man.drawAt(world, tick); man.root.updateMatrixWorld(true); return parts.map((o) => o.getWorldPosition(new THREE.Vector3())); };
  const write = (o: object) => Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o);
  const restAt = (tick: number) => { write({ action: "idle", variant: 0, actionSince: T0 - 400, actionUntil: T0 - 400 + 4 * k, before: null, befores: [], cut: false, cutOf: null }); return at(tick); };
  const yawNow = () => ((shown.face?.shoulders?.yaw ?? NaN) * 180) / Math.PI;
  const drawnNow = (): string => { const l: string[] = []; for (let d = shown?.drawn; d; d = d.from) l.push(`${d.as}:${String(d.name).replace("vince.action.", "")}:${d.step}:${d.mix === undefined ? "" : Number(d.mix).toFixed(3)}:${d.ahead ?? ""}`); return l.join("<"); };
  const variantOf = (name: string, inFile: number): number => {
    const n = Number(name.split(".").pop()); const variants = (ACTIONS as any)["sip"]?.variants ?? 1;
    for (let x = 0; x < Math.max(variants, inFile); x++) if ((x % inFile) + 1 === n) return x;
    throw new Error(`no variant plays ${name}`);
  };
  restAt(T0);
  const rp = man.root.getWorldPosition(new THREE.Vector3());
  out.push(`ROOT ${f(rp)} quat ${man.root.getWorldQuaternion(new THREE.Quaternion()).toArray().map((x: number) => x.toFixed(6)).join(" ")}`);
  const lookAt = (deg: number) => { const a = (deg * Math.PI) / 180; const raw = [rp.x + 2 * Math.sin(a), rp.y + 1.2, rp.z + 2 * Math.cos(a)]; const p = heldLookPoint(raw as never, seatedHead(who as never, config as never), frameOf(who as never, config as never).f, null as never); Object.assign(s, { lookPoint: p, lookFromPoint: p, lookFromEyes: null, lookFromShoulders: null, lookSince: 0 }); };
  const scan: { deg: number; yaw: number }[] = [];
  for (let deg = -180; deg < 180; deg += 1) { lookAt(deg); restAt(T0); scan.push({ deg, yaw: yawNow() }); }
  const WANT = (process.env.B5762_WANT ?? "-20,-17,-16,-12,-9,-6,-3,0,3").split(",").map(Number);
  const line = (tag: string, p: THREE.Vector3[]) => out.push(`D ${tag} yaw ${yawNow().toFixed(4)} drawn ${drawnNow()} R ${f(p[0]!)} L ${f(p[1]!)} H ${f(p[2]!)} C ${f(p[3]!)}`);
  for (const want of WANT) {
    const pick = scan.reduce((a, x) => (Math.abs(x.yaw - want) < Math.abs(a.yaw - want) ? x : a));
    lookAt(pick.deg);
    out.push(`LOOK want ${want} deg ${pick.deg} yawAtRest ${pick.yaw.toFixed(4)}`);
    for (const [name, row] of man.sips as Map<string, any>) {
      const short = name.replace("vince.action.", "");
      out.push(`ROW ${short} ${JSON.stringify(row)} longestWayToRest ${longestWayToRest(row)}`);
      const sip = { action: "sip", variant: variantOf(name, man.sips.size), since: T0, line: null, lineSince: 0 };
      const whole = () => write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * k, before: rest, befores: [rest], cut: false, cutOf: null });
      line(`${short} W -1`, restAt(T0 - k));
      for (let st = 0; st < row.steps + 8; st++) {
        if (st < row.steps) whole();
        else write({ action: "idle", variant: 0, actionSince: T0 + row.steps * k, actionUntil: T0 + (row.steps + 4) * k, before: sip, befores: [sip, rest], cut: false, cutOf: null });
        line(`${short} W ${st}`, at(T0 + st * k));
      }
      for (let last = 0; last < row.steps - 1; last++) {
        whole();
        line(`${short} C${last} -1`, at(T0 + last * k));
        const since = T0 + (last + 1) * k;
        const n = longestWayToRest(row) + 8;
        for (let e = 0; e < n; e++) {
          write({ action: "idle", variant: 0, actionSince: since, actionUntil: since + 4 * k, before: sip, befores: [sip, rest], cut: true, cutOf: sip });
          line(`${short} C${last} ${e}`, at(since + e * k));
        }
      }
    }
  }
  writeFileSync(repoPath("out", "work", "men", "b5762", `yawpos.${tier}.txt`), `${out.join("\n")}\n`);
  console.log(`written ${out.length} lines`);
}, 1_200_000);
