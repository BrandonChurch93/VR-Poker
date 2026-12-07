// A sip cut on its first steps, mixed straight to rest, against his standing glass (the lead's B1519 (2), Dec 6, 2026).
//
//   npx tsx src/scenes/men/sipmix.tool.ts [--tier film|rough] [--man Vince|Donnie] [--dir <folder holding <man>-body.<tier>.glb>] [--each]
//
// A sip is itself a going-over from his rest on its first BLEND_STEPS drawn steps (src/scenes/men/drawn.ts). On
// 48b2fd9d a sip cut by his rest on one of them has no way of its own steps to rest (`goingOver`: a row only where what
// was drawn was no going-over) and goes by the straight mix: on every bone what is left of the gap between the pose he
// was in and rest.
// Read here: each sip of his file, cut by his rest after each of its first BLEND_STEPS drawn steps, at each of 13 turns
// of the look's shoulders from -20 to 20 degrees (sipyaw.tool.ts's own world, look and turns): every drawn step of the
// way to rest, as the man's own `drawAt` draws it (the look's turn and the breath laid on); and where a drawn step is a
// going-over, the same step again at 0.1 under its own share of the mix, the last of them also at 0.1 over it. So a
// straight mix whose four steps stand at 0.2, 0.4, 0.6 and 0.8 is read at every 0.1 from 0.1 to 0.9; a way that goes
// by a clip's own steps is read on each of them.
// What `drawAt` poses is read, and for the shares between handed in, through the man's `reach.drawnOf`, which is where
// `drawAt` takes what it poses from (a man joined here has no reach of his own: no push is read).
// Counted: the glass hand's points (fingers, thumb and palm) inside his standing glass's own surface, as the page draws
// the glass (glassnight.tool.ts's reading): the deepest in mm, and the points more than 2 mm inside, wall and hollow apart.
// The look's point is handed over as sipyaw.tool.ts hands it (the lead's B1598 (3)): through the men's `heldLookPoint`
// where the tree has src/scenes/men/lookbound.ts, raw where it has not; the first line for each man says which.
// It writes nothing. The bar is tests/men.sipmixglass.test.ts's: 0 mm.
import { fileURLToPath } from "node:url";

export interface MixRow {
  /** The turn of the look's shoulders at rest, degrees, and the look's point's place on the round about him, degrees. */
  yaw: number; deg: number;
  /** The poses read, and how many of them were shares of a going-over (the rest: a clip's own steps). */
  reads: number; mixed: number;
  /** Points more than 2 mm inside, over the reads. */
  wall: number; hollow: number;
  /** The deepest point inside the glass's own surface, mm (0: none inside), and where. */
  mm: number; where: string;
  /** The hand's nearest point to the glass's outer wall over the reads, mm outside it (under 0: inside). */
  nearest: number;
  /** One line for each sip and cut that reads over 0 mm: the deepest of its nine shares. */
  each: string[];
}
export interface MixRead { who: string; tier: string; bodies: string; handed: string; cuts: number; rows: MixRow[] }

/** The turns asked of the look's shoulders, degrees. */
export const TURNS = [-20, -16, -12, -9, -6, -3, 0, 3, 6, 9, 12, 16, 20] as const;

export const readSipMix = async (tier: string, who: string, dir?: string): Promise<MixRead> => {
  const T = fileURLToPath(new URL("../..", import.meta.url)).replace(/\/$/, "");
  const tree = T.replace(/\/src$/, "");
  const THREE = await import("three");
  const { startNight } = await import(`${T}/capture/worldtake`);
  const { config } = await import(`${T}/core/config`);
  const { parseGlb, lineOnDisk } = await import(`${T}/scenes/sal/built/testing`);
  const { joinVince, seatVince } = await import(`${T}/scenes/vince/built/man`);
  const { joinDonnie, seatDonnie } = await import(`${T}/scenes/donnie/built/man`);
  const { ACTIONS } = await import(`${T}/scenes/sal/puppet/actions`);
  const { readTheList } = await import(`${T}/sound/testing/listread`);
  const { headOf } = await import(`${T}/faces/head`);
  const { kindOf } = await import(`${T}/scenes/table/kinds`);
  // the men's bound on a look's point, where this tree has it (sipyaw.tool.ts's own handing)
  const bound: any = await import(`${T}/scenes/men/lookbound`).catch(() => null);
  const { seatedHead } = await import(`${T}/scenes/sal/puppet/rest`);
  const { frameOf } = await import(`${T}/scenes/sal/puppet/pose`);
  const handed = bound?.heldLookPoint ? "handed through heldLookPoint, as the puppet hands it" : "written raw (this tree has no src/scenes/men/lookbound.ts)";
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
  const low = who.toLowerCase();
  const night = startNight({ preset: "night.first", seed: 2, mode: "capture", autoplay: true });
  night.engine.step(k);
  const world = night.engine.world as any;
  const held = new Map<string, unknown>();
  const lines = { get: (id: string | null | undefined) => { if (!id) return null; if (!held.has(id)) held.set(id, lineOnDisk(id)); return (held.get(id) ?? null) as never; } };
  const b = await parseGlb(`${dirOf(low)}/${low}-body.${tier}.glb`);
  const h = await parseGlb(`${tree}/public/assets/men/${low}-head.${tier}.glb`);
  let man: any;
  if (who === "Vince") { man = joinVince({ config, body: b.scene, animations: b.animations, tier, head: headOf("Vince", tier, h.scene), lines } as never); seatVince(man, config); }
  else { man = joinDonnie({ config, body: b.scene, animations: b.animations, head: headOf("Donnie", tier, h.scene), lines } as never); seatDonnie(man, config); }
  const wr = { R: man.bones.find((o: any) => o.name === "hand_R"), L: man.bones.find((o: any) => o.name === "hand_L") };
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
  /** The hand's nearest point to the glass's outer wall, mm outside it (under 0: inside), of the points between its bottom and its rim. */
  const nearest = (): number => {
    let least = Infinity;
    for (const p of parts.hand) for (let i = 0; i < p.verts.length; i++) {
      p.mesh.getVertexPosition(p.verts[i]!, v).applyMatrix4(p.mesh.matrixWorld).sub(mid);
      if (Math.abs(v.y) >= hgH) continue;
      least = Math.min(least, (Math.hypot(v.x, v.z) - wallAt(outer, v.y)) * 1000);
    }
    return least;
  };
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
  const T0 = 4000;
  const rest = { action: "idle", variant: 0, since: T0 - 400, line: null, lineSince: 0 };
  let shown: any;
  const at = (tick: number) => { shown = man.drawAt(world, tick); man.root.updateMatrixWorld(true); return { R: wr.R.getWorldPosition(new THREE.Vector3()), L: wr.L.getWorldPosition(new THREE.Vector3()) }; };
  const write = (o: object) => Object.assign(s, { lineId: null, lastLineId: null, lineAtStart: null, lineSinceAtStart: 0, carried: [], busyUntil: null }, o);
  const restAt = (tick: number) => { write({ action: "idle", variant: 0, actionSince: T0 - 400, actionUntil: T0 - 400 + 4 * k, before: null, befores: [], cut: false, cutOf: null }); return at(tick); };
  const yawNow = () => ((shown.face?.shoulders?.yaw ?? NaN) * 180) / Math.PI;
  const variantOf = (name: string, inFile: number): number => {
    const n = Number(name.split(".").pop()); const variants = ACTIONS["sip"]?.variants ?? 1;
    for (let x = 0; x < Math.max(variants, inFile); x++) if ((x % inFile) + 1 === n) return x;
    throw new Error(`no variant plays ${name}`);
  };
  // the look: a point about him on a round of 2 m at his eyes' height; the turn of the shoulders at rest read for each
  const asWas = { lookPoint: s.lookPoint, lookFromPoint: s.lookFromPoint, lookFromEyes: s.lookFromEyes, lookFromShoulders: s.lookFromShoulders, lookSince: s.lookSince };
  restAt(T0);
  const rp = man.root.getWorldPosition(new THREE.Vector3());
  const lookAt = (deg: number) => { const a = (deg * Math.PI) / 180; const raw = [rp.x + 2 * Math.sin(a), rp.y + 1.2, rp.z + 2 * Math.cos(a)]; const p = bound?.heldLookPoint ? bound.heldLookPoint(raw, seatedHead(who, config), frameOf(who, config).f, null) : raw; Object.assign(s, { lookPoint: p, lookFromPoint: p, lookFromEyes: null, lookFromShoulders: null, lookSince: 0 }); };
  const scan: { deg: number; yaw: number }[] = [];
  for (let deg = -180; deg < 180; deg += 1) { lookAt(deg); restAt(T0); scan.push({ deg, yaw: yawNow() }); }
  const { BLEND_STEPS } = await import(`${T}/scenes/men/drawn`);
  const { longestWayToRest } = await import(`${T}/scenes/men/sip`);
  const rows: MixRow[] = [];
  let cuts = 0;
  for (const want of TURNS) {
    const pick = scan.reduce((a, x) => (Math.abs(x.yaw - want) < Math.abs(a.yaw - want) ? x : a));
    lookAt(pick.deg);
    const out: MixRow = { yaw: pick.yaw, deg: pick.deg, reads: 0, mixed: 0, wall: 0, hollow: 0, mm: 0, where: "", nearest: Infinity, each: [] };
    for (const [name, row] of man.sips as Map<string, any>) {
      const short = name.replace(`${low}.action.`, "");
      const sip = { action: "sip", variant: variantOf(name, man.sips.size), since: T0, line: null, lineSince: 0 };
      for (let last = 0; last < BLEND_STEPS; last++) {
        if (last > row.grab) throw new Error(`${name}: the glass is in the hand on step ${last}`);
        cuts++;
        const since = T0 + (last + 1) * k;
        const worst = { mm: 0, at: "", wall: 0, hollow: 0, bone: "" };
        const read = (at2: string): void => {
          const g = against("hand");
          out.reads++; out.wall += g.wall; out.hollow += g.hollow; out.nearest = Math.min(out.nearest, nearest());
          if (g.mm > out.mm) { out.mm = g.mm; out.where = `${short} cut after step ${last}, ${at2}, ${g.bone}`; }
          if (g.mm > worst.mm) Object.assign(worst, { mm: g.mm, at: at2, wall: g.wall, hollow: g.hollow, bone: g.bone });
        };
        const n = longestWayToRest(row) + 8;
        for (let e = 0; e < n; e++) {
          write({ action: "idle", variant: 0, actionSince: since, actionUntil: since + 4 * k, before: sip, befores: [sip, rest], cut: true, cutOf: sip });
          // as it is drawn on this step; what `drawAt` poses is read on its way through `reach.drawnOf`
          const seen: { mix?: number } = {};
          man.reach = { drawnOf: (_w: unknown, _s: unknown, now: any) => { if (now.from && now.mix !== undefined && now.mix < 1) seen.mix = now.mix; return now; }, apply: () => null };
          at(since + e * k);
          const own = seen.mix;
          read(own === undefined ? `drawn step ${e + 1} of the way (a clip's own step)` : `drawn step ${e + 1} of the way, share ${own.toFixed(1)}`);
          // a going-over: the same step at 0.1 under its own share, and the last of them (the next is 1, the pose itself) at 0.1 over it
          if (own !== undefined) {
            for (const share of [own - 0.1, ...(own + 0.2 > 1 - 1e-9 ? [own + 0.1] : [])]) {
              man.reach = { drawnOf: (_w: unknown, _s: unknown, now: any) => ({ ...now, mix: share }), apply: () => null };
              at(since + e * k);
              out.mixed++;
              read(`drawn step ${e + 1} of the way, share ${share.toFixed(1)}`);
            }
            out.mixed++;
          }
          man.reach = null;
        }
        if (worst.mm > 0) out.each.push(`${short} cut after step ${last}: ${worst.mm.toFixed(1)} mm at ${worst.at} (${worst.bone}; more than 2 mm inside: wall ${worst.wall}, hollow ${worst.hollow})`);
      }
    }
    rows.push(out);
  }
  Object.assign(s, asWas);
  return { who, tier, bodies, handed, cuts, rows };
};

const main = async () => {
  const arg = (name: string): string | undefined => {
    const i = process.argv.indexOf(name);
    return i >= 0 ? process.argv[i + 1] : undefined;
  };
  for (const tier of arg("--tier") ? [arg("--tier") as string] : ["rough", "film"]) {
    for (const who of arg("--man") ? [arg("--man") as string] : ["Vince", "Donnie"]) {
      const r = await readSipMix(tier, who, arg("--dir"));
      console.log(`${r.who} ${r.tier}: the look's point ${r.handed}`);
      console.log(`==== ${r.bodies}: ${r.who} ${r.tier}: ${r.cuts} cuts (each sip after each of its first 4 drawn steps, at ${r.rows.length} turns), every drawn step of the way to rest, a going-over at every 0.1 of its mix`);
      for (const row of r.rows) {
        console.log(`${r.who} ${r.tier} yaw ${row.yaw.toFixed(1)} (look ${row.deg} degrees round): ${row.reads} reads (${row.mixed} of them shares of a going-over); the hand's deepest point inside his standing glass ${row.mm.toFixed(1)} mm${row.where ? ` (${row.where})` : ""}; points more than 2 mm inside: wall ${row.wall}, hollow ${row.hollow}; nearest ${row.nearest.toFixed(1)} mm outside the wall`);
        if (process.argv.includes("--each")) for (const line of row.each) console.log(`   ${line}`);
      }
    }
  }
};
if (process.argv[1] && process.argv[1].endsWith("sipmix.tool.ts")) void main();
