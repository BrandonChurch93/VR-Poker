import * as THREE from "three";
import { it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { config } from "../src/core/config";
import type { World } from "../src/core/world";
import { registerSalHandSteps } from "../src/scenes/sal/built/handsteps";
import { seatSal } from "../src/scenes/sal/built/man";
import { builtOnDisk, joinFromDisk } from "../src/scenes/sal/built/testing";
import { readTheList } from "../src/sound/testing/listread";
// B6532 (5), scratch, read only, no src line changed, turns no row. READING P on the keys' first tick: his right hold drawn A as it is; D with
// Sal's slice of the tick before set on this tick (the tick, the other men and the things as they are); D2 the same with the keys' thing of the
// tick before as well; then A again. Beside it, on the whole steps before: which branch laid the action's pose and the chest's own turn by the
// pose and by the yaw on top. The men are drawn on every tick from keys_lost, as in zz.b6495.g, so that A is the hold of that print.
const seed = Number(process.env.PL_SEED ?? 14);
const tier = (process.env.PL_TIER ?? "rough") as "rough" | "film";
const FORM = process.env.PL_FORM ?? "d13";
const UP = new THREE.Vector3(0, 1, 0);
const deg = (r: number) => ((r * 180) / Math.PI).toFixed(2);
it.skipIf(!builtOnDisk(tier))(`reading P on the keys' first tick, ${tier}, seed ${seed}`, async () => {
  await readTheList();
  const man = await joinFromDisk(tier);
  seatSal(man, config);
  const off = registerSalHandSteps(man, config);
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  const hs = () => world.game.happenings as unknown as { kind: string }[];
  for (let i = 0; i < 400_000 && !world.game.over; i++) { night.engine.step(1); if (hs().some((h) => h.kind === "keys_lost")) break; }
  const T = `P ${tier} seed ${seed} form ${FORM}`;
  const hold = man.body.holds.R;
  const chest = man.root.getObjectByName("chest")!;
  const mm = (n: number) => (n * 1000).toFixed(1);
  const m3 = (n: number) => (n * 1000).toFixed(3);
  const v3 = (v: THREE.Vector3) => `${mm(v.x)}, ${mm(v.y)}, ${mm(v.z)}`;
  const clone = <X>(x: X): X => { try { return structuredClone(x); } catch { return JSON.parse(JSON.stringify(x)) as X; } };
  type Shown = { now?: { name?: string; step?: number; as?: string }; face?: { shoulders: { yaw: number } } | null; mix?: { base?: unknown; chain?: { pose?: unknown; weight?: number }[] } | null };
  const ORDER = process.env.PL_ORDER ?? "D-first";
  const CTRL = Number(process.env.PL_CTRL ?? 0);
  const draw = (w: World = world) => {
    const shown = man.drawAt(w, world.tick) as unknown as Shown;
    man.root.updateMatrixWorld(true);
    const yaw = shown.face?.shoulders.yaw ?? 0;
    // the chest's own (local) turn with the yaw on top taken off again: the action's pose of it (man.ts yawOnTop lays man*about(yaw)*man^-1 before the bone's world turn)
    const qm = man.root.getWorldQuaternion(new THREE.Quaternion());
    const on = qm.clone().multiply(new THREE.Quaternion().setFromAxisAngle(UP, yaw)).multiply(qm.clone().invert());
    const qw = chest.getWorldQuaternion(new THREE.Quaternion());
    const qp = chest.parent!.getWorldQuaternion(new THREE.Quaternion());
    const poseLocal = qp.clone().invert().multiply(on.clone().invert().multiply(qw));
    return { p: hold.getWorldPosition(new THREE.Vector3()), yaw, local: chest.quaternion.clone(), poseLocal, now: shown.now, mix: shown.mix ?? null };
  };
  type Row = ReturnType<typeof draw> & { tick: number; act: string };
  const rows: Row[] = [];
  const menOf = () => world.men as unknown as Record<string, Record<string, unknown>>;
  const thingsOf = () => (world as unknown as { things?: { list?: { kind?: string }[] } }).things?.list ?? [];
  // a world for one drawing with his slice (and the keys' thing) set; the night's own world is not written
  const worldWith = (slice: Record<string, unknown>, keys: unknown | null): World => {
    const w = Object.assign(Object.create(Object.getPrototypeOf(world)), world) as Record<string, unknown>;
    w.men = { ...(world.men as unknown as Record<string, unknown>), Sal: slice };
    if (keys) { const th = (world as unknown as { things: Record<string, unknown> & { list: { kind?: string }[] } }).things; w.things = Object.assign(Object.create(Object.getPrototypeOf(th)), th, { list: th.list.map((t) => (t && t.kind === "keys" ? keys : t)) }); }
    return w as unknown as World;
  };
  const worldNoKeys = (): World => {
    const w = Object.assign(Object.create(Object.getPrototypeOf(world)), world) as Record<string, unknown>;
    const th = (world as unknown as { things: Record<string, unknown> & { list: { kind?: string }[] } }).things;
    w.things = Object.assign(Object.create(Object.getPrototypeOf(th)), th, { list: th.list.filter((t) => !(t && t.kind === "keys")) });
    return w as unknown as World;
  };
  const nowOf = (r: { now?: { name?: string; step?: number; as?: string }; mix: unknown }) => `${r.now?.name}@${r.now?.step} ${r.now?.as}, ${r.mix ? "the mix" : "no mix"}`;
  let sliceBefore: Record<string, unknown> | null = null; let keysBefore: unknown = null; let since = -1;
  for (let i = 0; i < 600 && !world.game.over; i++) {
    const sal = menOf().Sal!; const things = thingsOf();
    const first = sal.action === "take the keys" && since < 0;
    if (first) since = sal.actionSince as number;
    if (CTRL > 0 && since >= 0 && world.tick === since + CTRL) {
      const prevC = rows[rows.length - 1]!;
      const Ec = draw(worldNoKeys()); const Ac = draw(); const Ac2 = draw();
      console.log(`${T}: CONTROL of E at age ${CTRL} (tick ${world.tick}): E's step from the tick before ${mm(Ec.p.distanceTo(prevC.p))} mm, A's ${mm(Ac.p.distanceTo(prevC.p))} mm, A from E ${mm(Ac.p.distanceTo(Ec.p))} mm, A again from A ${m3(Ac2.p.distanceTo(Ac.p))} mm; drawn: A ${nowOf(Ac)}; E ${nowOf(Ec)}`);
      break;
    }
    let D: ReturnType<typeof draw> | null = null, D2: ReturnType<typeof draw> | null = null, E: ReturnType<typeof draw> | null = null;
    if (first && ORDER === "D-first") E = draw(worldNoKeys());
    if (first && sliceBefore && ORDER === "D-first") { D = draw(worldWith(clone(sliceBefore), null)); if (keysBefore) D2 = draw(worldWith(clone(sliceBefore), clone(keysBefore))); }
    const A = draw();
    rows.push({ ...A, tick: world.tick, act: String(sal.action) });
    if (first) {
      const prev = rows[rows.length - 2];
      if (!prev || !sliceBefore) { console.log(`${T}: no tick drawn before the keys' first tick ${world.tick}; P not read`); break; }
      const ki = things.findIndex((t) => t && t.kind === "keys");
      const keysNow = ki >= 0 ? things[ki] : null;
      const diffKeys = (a: Record<string, unknown>, b: Record<string, unknown>) => [...new Set([...Object.keys(a ?? {}), ...Object.keys(b ?? {})])].filter((k) => JSON.stringify(a?.[k]) !== JSON.stringify(b?.[k]));
      const sliceNow = sal;
      const sk = diffKeys(sliceBefore, sliceNow);
      const kd = keysNow && keysBefore ? diffKeys(keysBefore as Record<string, unknown>, keysNow as Record<string, unknown>) : [];
      const dd = keysNow && keysBefore ? diffKeys(((keysBefore as { data?: Record<string, unknown> }).data ?? {}), ((keysNow as { data?: Record<string, unknown> }).data ?? {})) : [];
      console.log(`${T}: the keys' first tick ${world.tick} (actionSince ${since}), the tick before ${prev.tick} action "${prev.act}"; keys of Sal's slice that differ from the tick before: ${sk.length} (${sk.join(", ")}); keys of the keys' thing that differ: ${kd.join(", ") || "none"}; of its data: ${dd.join(", ") || "none"}; its data now has mvSeat ${JSON.stringify(((keysNow as { data?: Record<string, unknown> } | null)?.data ?? {}).mvSeat)} mvSince ${JSON.stringify(((keysNow as { data?: Record<string, unknown> } | null)?.data ?? {}).mvSince)}`);
      if (!D) { D = draw(worldWith(clone(sliceBefore), null)); if (keysBefore) D2 = draw(worldWith(clone(sliceBefore), clone(keysBefore))); }
      if (!E) E = draw(worldNoKeys());
      const A2 = draw();
      console.log(`${T}: his slice of the tick before: action ${JSON.stringify(sliceBefore.action)} actionSince ${sliceBefore.actionSince} actionUntil ${sliceBefore.actionUntil} busyUntil ${sliceBefore.busyUntil} lookUntil ${sliceBefore.lookUntil}; now: action ${JSON.stringify(sliceNow.action)} actionSince ${sliceNow.actionSince} actionUntil ${sliceNow.actionUntil} lookUntil ${sliceNow.lookUntil} cut ${JSON.stringify(sliceNow.cut)} | drawn: A ${nowOf(A)}; D ${nowOf(D)}; E ${nowOf(E)}`);
      console.log(`${T}: order of the drawings on the first tick: ${ORDER === "D-first" ? "E, D, D2, A, A again" : "A, D, D2, E, A again"}`);
      const d = (a: THREE.Vector3, b: THREE.Vector3) => `${mm(a.distanceTo(b))} (${v3(a.clone().sub(b))})`;
      console.log(`${T}: A as it is: the right hold's step from the tick before ${d(A.p, prev.p)} mm`);
      console.log(`${T}: D with nothing new (his slice of the tick before; the tick, the other men and the things as they are): step ${d(D.p, prev.p)} mm | THE PART'S OWN (A from D) ${d(A.p, D.p)} mm | shoulders yaw in D ${deg(D.yaw)} deg, in A ${deg(A.yaw)}, the tick before ${deg(prev.yaw)}`);
      if (D2) console.log(`${T}: D2 the same and the keys' thing of the tick before: step ${d(D2.p, prev.p)} mm | the part's own (A from D2) ${d(A.p, D2.p)} mm | D2 from D ${m3(D2.p.distanceTo(D.p))} mm`);
      console.log(`${T}: E as it is with the keys' thing left out of the things (his slice, the tick, the men as they are): step ${d(E.p, prev.p)} mm | THE KEYS' WAY'S OWN (A from E) ${d(A.p, E.p)} mm | shoulders yaw in E ${deg(E.yaw)} deg | the chest's own turn in E from A ${deg(2 * Math.acos(Math.min(1, Math.abs(E.local.dot(A.local)))))} deg`);
      console.log(`${T}: drawn as he is again after them: ${m3(A2.p.distanceTo(A.p))} mm from A`);
      if (!(CTRL > 0)) break;
    }
    sliceBefore = clone(sal); const kt = things.find((t) => t && t.kind === "keys"); keysBefore = kt ? clone(kt) : null;
    night.engine.step(1);
  }
  off();
  // beside it: the whole steps before the first tick: which branch laid the action's pose, and the chest's own turn by the pose and by the yaw
  for (let k = -4; k <= 0; k++) {
    const b = rows.find((r) => r.tick === since + 4 * k), a = rows.find((r) => r.tick === since + 4 * k - 4);
    if (!a || !b) { console.log(`${T}: CHEST age ${4 * k}: not drawn`); continue; }
    const ang = (x: THREE.Quaternion, y: THREE.Quaternion) => 2 * Math.acos(Math.min(1, Math.abs(x.dot(y))));
    const mix = b.mix ? `the mix (base ${JSON.stringify((b.mix as { base?: unknown }).base)?.slice(0, 60)}, chain ${(b.mix.chain ?? []).map((c) => `${JSON.stringify(c.pose)?.slice(0, 50)} at ${Number(c.weight).toFixed(3)}`).join("; ")})` : "no mix (the pose alone)";
    console.log(`${T}: CHEST age ${4 * k} tick ${b.tick} action "${b.act}" now ${b.now?.name}@${b.now?.step} ${b.now?.as}: pose laid by ${mix} | the chest's own turn as drawn ${deg(ang(a.local, b.local))} deg | by the action's pose alone (the yaw on top taken off) ${deg(ang(a.poseLocal, b.poseLocal))} deg | the shoulders' yaw ${deg(a.yaw)} to ${deg(b.yaw)} (step ${deg(b.yaw - a.yaw)}) deg | the hold's step ${mm(b.p.distanceTo(a.p))} mm`);
  }
}, 300_000);
