// The looks his sips stand at, counted over walked nights (the lead's B1467 (1)(a), B1574 (3), Dec 6, 2026).
//
//   npx tsx src/scenes/men/siplooks.tool.ts [--tier film|rough] [--man Vince|Donnie] [--seeds 1,2,3] [--dir <folder holding <man>-body.<tier>.glb>]
//   npx tsx src/scenes/men/siplooks.tool.ts --tier film --write   (both men, seeds 1 to 10, the tree's bodies: the count to siplooks.rows.json)
//   npx tsx src/scenes/men/siplooks.tool.ts --check   (the tiers the file holds read again; prints same, or DIFFERS and exit 1)
//
// sipyaw.tool.ts reads the sips at 13 turns of the look's shoulders from -20 to 20 degrees, and some of its far rows
// read (a hand in the standing glass, wrist steps over 60 mm). This tool counts how far the look's shoulders stand
// from 0 when a sip really runs: for each seed (1 to 10 unless --seeds names others) the engine is walked alone
// (startNight "night.first", autoplay, the sound's list read), and on every tick of a sip the man is drawn by his own
// `drawAt`. Printed for each sip: the shoulders' yaw at its first drawn step and at step 9; the look's own yaw
// farthest from 0 on any step where some of it is on (the sip's share, src/scenes/men/sip.ts, put back by division);
// and the glass hand's points more than 2 mm inside his standing glass on every step up to the grab (the night
// tool's reading, wall and hollow apart).
// It is NOT the night tool's night: no table, no other man is drawn, and the ticks of a seed differ from
// glassnight.tool.ts's. It is a count of looks, not a proof of a night. It has no bar.
// With `--write` (the lead's B1582 (4)) the count goes to src/scenes/men/siplooks.rows.json, one row a night (ten a man and
// tier), with the sha256 of the body files and of the sound's list it read, so that it can be made again by the same command
// after the men's files change and the two files laid side by side. The file holds the tiers that run read and no other.
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const COUNTS: unknown[] = [];
const sha256 = (file: string): string => createHash("sha256").update(readFileSync(file)).digest("hex");
const r2 = (x: number): number => Math.round(x * 100) / 100;
const span = (xs: number[]): { least: number | null; most: number | null } => (xs.length ? { least: r2(Math.min(...xs)), most: r2(Math.max(...xs)) } : { least: null, most: null });
const counted = (sips: any[]) => ({
  sips: sips.length,
  yawAtFirstStep: span(sips.map((x) => x.yaw0)),
  lookOwnYawInsideASip: span(sips.map((x) => x.raw ?? 0)),
  sipsWhereTheLookOwnYawPasses12: sips.filter((x) => Math.abs(x.raw ?? 0) >= 12).length,
  sipsWithAHandPointInTheStandingGlass: sips.filter((x) => x.wall + x.hollow > 0).length,
  handDeepestMm: Math.round(Math.max(0, ...sips.map((x) => x.mm)) * 10) / 10,
});
const main = async () => {
  const arg = (name: string): string | undefined => {
    const i = process.argv.indexOf(name);
    return i >= 0 ? process.argv[i + 1] : undefined;
  };
  const T = fileURLToPath(new URL("../..", import.meta.url)).replace(/\/$/, "");
  const tree = T.replace(/\/src$/, "");
  const dir = arg("--dir");
  const only = arg("--man") ? [arg("--man") as string] : [];
  const write = process.argv.includes("--write"), check = process.argv.includes("--check");
  const file = `${T}/scenes/men/siplooks.rows.json`;
  if ((write || check) && (only.length || dir || process.argv.includes("--seeds"))) throw new Error("--write and --check read both men over seeds 1 to 10 from the tree's bodies: no --man, --seeds or --dir with them");
  if (check && (write || arg("--tier"))) throw new Error("--check reads the tiers the file holds: no --write or --tier with it");
  // --check reads again the tiers the file holds, in the file's order
  const held: string[] = check ? [...new Set((JSON.parse(readFileSync(file, "utf8")).counts as { tier: string }[]).map((c) => c.tier))] : [];
  for (const tier of check ? held : arg("--tier") ? [arg("--tier") as string] : ["rough", "film"]) await read(T, tree, tier, only, dir);
  if (!write && !check) return;
  const list = "public/audio/manifest.json";
  const out = {
    about: "Made by `npx tsx src/scenes/men/siplooks.tool.ts [--tier film|rough] --write`. Do not edit by hand. A COUNT, NOT A PROOF: over walked nights (the engine alone, startNight night.first, autoplay, the sound's list read; not the night tool's night), for every sip that ran, the look's shoulders' yaw in degrees at the sip's first drawn step, the look's own yaw farthest from 0 on any step where some of it is on (the sip's share put back), and the glass hand's points more than 2 mm inside his standing glass up to the grab. One row a night in `nights`.",
    list: { file: list, sha256: sha256(`${tree}/${list}`) },
    counts: COUNTS,
  };
  const text = `${JSON.stringify(out, null, 1)}\n`;
  if (write) { writeFileSync(file, text); console.log(`written ${file.replace(`${tree}/`, "")}: ${COUNTS.length} counts`); return; }
  const same = readFileSync(file, "utf8") === text;
  console.log(`${same ? "same" : "DIFFERS"}  ${file.replace(`${tree}/`, "")}: ${COUNTS.length} counts`);
  if (!same) process.exitCode = 1;
};
const read = async (T: string, tree: string, tier: string, only: string[], dir: string | undefined) => {
  const THREE = await import("three");
  const { startNight } = await import(`${T}/capture/worldtake`);
  const { config } = await import(`${T}/core/config`);
  const { parseGlb, lineOnDisk } = await import(`${T}/scenes/sal/built/testing`);
  const { joinVince, seatVince } = await import(`${T}/scenes/vince/built/man`);
  const { joinDonnie, seatDonnie } = await import(`${T}/scenes/donnie/built/man`);
  const { readTheList } = await import(`${T}/sound/testing/listread`);
  const { headOf } = await import(`${T}/faces/head`);
  const { kindOf } = await import(`${T}/scenes/table/kinds`);
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const IN_MM = 2;
  await readTheList();

  // the glass as the page draws it (the night tool's drawnGlassOf, wallOf, wallAt, hgWhere)
  const wallOf = (rings: [number, number][], side: 1 | -1): [number, number][] => {
    const wall = rings.slice();
    for (let again = true; again; ) {
      again = false;
      for (let i = 1; i + 1 < wall.length; i++) {
        const [y0, r0] = wall[i - 1]!; const [y, r] = wall[i]!; const [y1, r1] = wall[i + 1]!;
        const line = r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
        if ((line - r) * side > 0.0005) { wall.splice(i, 1); again = true; break; }
      }
    }
    return wall;
  };
  const wallAt = (wall: [number, number][], y: number): number => {
    if (wall.length === 0) return 0;
    if (y <= wall[0]![0]) return wall[0]![1];
    for (let i = 1; i < wall.length; i++) {
      const [y1, r1] = wall[i]!;
      if (y <= y1) { const [y0, r0] = wall[i - 1]!; return y1 - y0 < 1e-9 ? r1 : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0); }
    }
    return wall[wall.length - 1]![1];
  };
  const glb = await parseGlb(`${tree}/public/models/table/table_props.${tier}.glb`);
  let gm: any = null;
  glb.scene.traverse((o: any) => { if (o.isMesh && o.name.replace(/\./g, "") === "tablethingwhiskey-glass") gm = o; });
  if (!gm) throw new Error("no mesh named table.thing.whiskey-glass");
  const ga = gm.geometry.attributes.position;
  const bb = new THREE.Box3().setFromBufferAttribute(ga);
  const rings = new Map<number, { y: number; least: number; most: number }>();
  for (let i = 0; i < ga.count; i++) {
    const y = ga.getY(i), rad = Math.hypot(ga.getX(i), ga.getZ(i)), key = Math.round(y * 10000), r = rings.get(key);
    if (!r) rings.set(key, { y, least: rad, most: rad }); else { r.least = Math.min(r.least, rad); r.most = Math.max(r.most, rad); }
  }
  const all = [...rings.values()].sort((a, b) => a.y - b.y);
  let floor = bb.min.y;
  for (const r of all) if (r.least < 0.001 && r.y < bb.max.y - 0.002) floor = Math.max(floor, r.y);
  const outer = wallOf(all.map((r) => [r.y, r.most] as [number, number]), 1);
  const inner = wallOf(all.filter((r) => r.y > floor + 0.0005).map((r) => [r.y, r.least] as [number, number]), -1);
  const kind = kindOf("glass"), hgR = kind.size[0] / 2, hgH = kind.size[1] / 2;
  const hgWhere = (rad: number, y: number): { hollow: boolean; ownMm: number } => {
    const out = wallAt(outer, y);
    if (rad >= out) return { hollow: false, ownMm: 0 };
    const ownMm = Math.min(out - rad, y + hgH, hgH - y) * 1000;
    if (y > floor) { const inn = wallAt(inner, y); if (rad < inn) return { hollow: true, ownMm }; }
    return { hollow: false, ownMm };
  };

  const bodies = dir ? `the bodies of ${dir}, this tree's code and heads` : "the tree's bodies";
  const dirOf = (_low: string) => dir ?? `${tree}/public/assets/men`;
  for (const who of (only.length ? only : ["Vince", "Donnie"])) {
    const low = who.toLowerCase();
    console.log(`==== ${bodies}: ${who} ${tier}`);
    const at0 = process.argv.indexOf("--seeds");
    const SEEDS = (at0 >= 0 ? process.argv[at0 + 1] ?? "" : "1,2,3,4,5,6,7,8,9,10").split(",").map(Number);
    if (!SEEDS.length || SEEDS.some((x) => !Number.isFinite(x))) throw new Error("--seeds is a list of numbers, as 1,2,3");
    const all: any[] = [];
    const nights: unknown[] = [];
    for (const seed of SEEDS) {
    const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
    night.engine.step(k);
    const world = night.engine.world as any;
    const held = new Map<string, unknown>();
    const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
    const b = await parseGlb(`${dirOf(low)}/${low}-body.${tier}.glb`);
    const h = await parseGlb(`${tree}/public/assets/men/${low}-head.${tier}.glb`);
    let man: any;
    if (who === "Vince") { man = joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince", tier, h.scene), lines } as never); seatVince(man, config); }
    else { man = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", tier, h.scene), lines } as never); seatDonnie(man, config); }
    const thing = world.things.list.find((t: any) => t.id === `glass.${who}`);
    if (!thing) throw new Error(`no glass.${who} in the world`);
    const mid = new THREE.Vector3(thing.p[0], thing.p[1], thing.p[2]);
    // the hand's and the forearm's points (the night tool's handPtsOf)
    const ptsOf = (arm: boolean) => {
      const is = arm ? /^(forearm|lower_?arm).*_R$/i : /(thumb|index|middle|ring|little|pinky|hand|palm).*_R$/i;
      const out: { mesh: any; verts: number[]; bones: string[] }[] = [];
      man.root.traverse((o: any) => {
        if (!o.isSkinnedMesh) return;
        const index = o.geometry.getAttribute("skinIndex"), weight = o.geometry.getAttribute("skinWeight");
        if (!index || !weight) return;
        const names = o.skeleton.bones.map((x: any) => x.name);
        const verts: number[] = [], bones: string[] = [];
        for (let i = 0; i < index.count; i++) {
          let most = 0;
          for (let c = 1; c < 4; c++) if (weight.getComponent(i, c) > weight.getComponent(i, most)) most = c;
          const bone = names[index.getComponent(i, most)] ?? "";
          if (is.test(bone)) { verts.push(i); bones.push(bone); }
        }
        if (verts.length) out.push({ mesh: o, verts, bones });
      });
      return out;
    };
    const parts = { hand: ptsOf(false), arm: ptsOf(true) };
    const count = (p: { verts: number[] }[]) => p.reduce((a, x) => a + x.verts.length, 0);
    const v = new THREE.Vector3();
    /** The points of a part more than 2 mm inside the standing glass's own surface, wall and hollow apart, and the deepest. */
    const against = (part: "hand" | "arm"): { wall: number; hollow: number; mm: number; bone: string } => {
      const got = { wall: 0, hollow: 0, mm: 0, bone: "" };
      for (const p of parts[part]) for (let i = 0; i < p.verts.length; i++) {
        p.mesh.getVertexPosition(p.verts[i]!, v).applyMatrix4(p.mesh.matrixWorld).sub(mid);
        const rad = Math.hypot(v.x, v.z);
        if (rad >= hgR || Math.abs(v.y) >= hgH) continue;
        const at = hgWhere(rad, v.y);
        if (at.ownMm > IN_MM) { if (at.hollow) got.hollow++; else got.wall++; }
        if (at.ownMm > got.mm) { got.mm = at.ownMm; got.bone = p.bones[i]!; }
      }
      return got;
    };
    const s = world.men[who] as any;
    let shown: any;
    const yawNow = () => ((shown.face?.shoulders?.yaw ?? NaN) * 180) / Math.PI;
    // the night walked by the engine; the man drawn only on the ticks of a sip
    const sipsOf: any[] = []; let cur: any = null; let ticks = 0;
    for (let i = 0; i < 400000 && !world.game.over; i++) {
      night.engine.step(1); ticks++;
      if (s.action !== "sip") { cur = null; continue; }
      shown = man.drawAt(world, world.tick); man.root.updateMatrixWorld(true);
      const now = shown.now;
      if (!now || now.as !== "PLAYS" || !/sip/.test(now.name)) continue;
      const row = man.sips.get(now.name);
      if (!cur || cur.since !== s.actionSince) { cur = { seed, tick: world.tick, since: s.actionSince, name: now.name, yaw0: yawNow(), yaws: {} as Record<number, number>, mm: 0, wall: 0, hollow: 0, at: "", last: -1, grab: row?.grab }; sipsOf.push(cur); }
      if (now.step === cur.last) continue;
      cur.last = now.step; cur.yaws[now.step] = yawNow();
      { const off = shown.sipOff ?? 0; if (off < 0.999) { const raw = yawNow() / (1 - off); if (Math.abs(raw) > Math.abs(cur.raw ?? 0)) { cur.raw = raw; cur.rawAt = now.step; } } }
      if (row && now.step <= row.grab) {
        mid.set(thing.p[0], thing.p[1], thing.p[2]);
        const g = against("hand");
        cur.wall += g.wall; cur.hollow += g.hollow;
        if (g.mm > cur.mm) { cur.mm = g.mm; cur.at = `step ${now.step}, ${g.bone}, yaw ${yawNow().toFixed(2)}`; }
      }
    }
    console.log(`NIGHT ${who} ${tier} seed ${seed}: ${ticks} ticks, sips ${sipsOf.length}`);
    for (const x of sipsOf) console.log(`  SIP seed ${x.seed} tick ${x.tick} ${x.name}: steps drawn to ${x.last}; shoulders' yaw at its first step ${x.yaw0.toFixed(2)}, at step 9 ${(x.yaws[9] ?? NaN).toFixed(2)}; the look's own shoulders' yaw (the sip's share put back) farthest from 0 on any step where some of it is on: ${(x.raw ?? 0).toFixed(2)} (step ${x.rawAt ?? -1}); the hand in his standing glass up to the grab: wall ${x.wall}, hollow ${x.hollow}, deepest ${x.mm.toFixed(1)} mm${x.at ? ` (${x.at})` : ""}`);
    all.push(...sipsOf);
    nights.push({ seed, ticks, ...counted(sipsOf) });
    }
    COUNTS.push({ man: who, tier, body: { file: `${low}-body.${tier}.glb`, sha256: sha256(`${dirOf(low)}/${low}-body.${tier}.glb`) }, seeds: SEEDS, ...counted(all), nights });
    const ys = all.map((x) => x.yaw0);
    const n = (f: (y: number) => boolean) => ys.filter(f).length;
    console.log(`ALL ${who} ${tier}: seeds ${SEEDS.join(", ")}; sips ${all.length}; the shoulders' yaw at a sip's first step from ${Math.min(...ys).toFixed(2)} to ${Math.max(...ys).toFixed(2)} degrees; at 12 or over ${n((y) => y >= 12)}, at 16 or over ${n((y) => y >= 16)}, at 19.9 or over ${n((y) => y >= 19.9)}; at -12 or under ${n((y) => y <= -12)}, at -16 or under ${n((y) => y <= -16)}, at -19.9 or under ${n((y) => y <= -19.9)}; the largest at step 9: ${Math.max(...all.map((x) => x.yaws[9] ?? -Infinity)).toFixed(2)}, the least ${Math.min(...all.map((x) => x.yaws[9] ?? Infinity)).toFixed(2)}; the look's own yaw farthest from 0 inside a sip: ${Math.max(...all.map((x) => x.raw ?? 0)).toFixed(2)} and ${Math.min(...all.map((x) => x.raw ?? 0)).toFixed(2)}, sips where it passes 12 either way: ${all.filter((x) => Math.abs(x.raw ?? 0) >= 12).length}; sips with a point of the hand more than 2 mm inside the standing glass: ${all.filter((x) => x.wall + x.hollow > 0).length}; the deepest ${Math.max(0, ...all.map((x) => x.mm)).toFixed(1)} mm`);
  }
};
void main();
