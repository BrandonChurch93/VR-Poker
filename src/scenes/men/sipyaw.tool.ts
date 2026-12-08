// The sips at every turn of the look's shoulders (the lead's B1467 (1)(a), B1444 (2), B1487 (3): the reader of record).
//
//   npx tsx src/scenes/men/sipyaw.tool.ts [--tier film|rough] [--man Vince|Donnie] [--dir <folder holding <man>-body.<tier>.glb>]
//   npx tsx src/scenes/men/sipyaw.tool.ts --write   (both men, both tiers, the tree's bodies: the rows to sipyaw.rows.json)
//   npx tsx src/scenes/men/sipyaw.tool.ts --check   (the same reading against the file; exit 1 if a row differs)
//
// tests/men.sipcuthome.test.ts's own world and drawing (man.drawAt, the sound's list read, seed 2's night at its first ticks),
// with the look written so that the look's shoulders' yaw at rest stands at each of a row of turns from -20 to 20 degrees
// (config/showcase.json faces.live.shoulderMaxDegrees is 20). For each turn: every sip whole and every sip cut by his rest after
// each of its steps (the test's loop); the two wrists' steps over 60 mm; and the glass hand's and its forearm's and cuff's points
// against his STANDING glass (glassnight.tool.ts's own reading: the drawn glass's rings, more than 2 mm inside, wall and hollow
// apart) at every drawn step on which the glass stands at its place: a whole sip up to and at the grab and from the back; a cut's
// way to rest for a cut up to the grab or from the back. A cut between the grab and the back carries the glass and is not read
// against it here (the night's rows read it). At -20 the look's point falls behind the man (about -96 degrees round); the row is
// printed and is not a bar's.
// THE LOOK'S POINT IS HANDED OVER AS THE PUPPET HANDS IT (the lead's B1598 (3), B1604 (3)): where the tree has the men's
// src/scenes/men/lookbound.ts, each point goes through `heldLookPoint(point, seatedHead(man), frameOf(man).f, null)`, the call
// of src/scenes/sal/puppet/system.ts `lookPointOf`, so a point more than 90 degrees round from his front at rest is held at 90
// on its side. Where the tree has no such file the point is written raw, and the tool says which in its first line for each man.
// With `--dir` another commit's body files are read by THIS tree's engine, clips' step counts and heads.
// It has no bar of its own: it prints counts. With `--write` the same rows go to src/scenes/men/sipyaw.rows.json (the lead's
// B1582 (3)), each named by the look's shoulders' yaw AT REST (on the tick before the sip's first step), with for each man the
// `band`: the outermost rows on each side of 0 between which every row reads 0 on both tiers (no wrist step over 60 mm, no
// point of the hand, the forearm or the cuff more than 2 mm inside his standing glass), and the first row past it on each side;
// null where the row nearest 0 itself reads; and the `wristBand`, the same by the wrists' steps alone.
// Between a band's end and the first reading row nothing is read. A unit test can read the band from the file, no night walked.
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
type Part = { reads: number; readsInWall: number; readsInHollow: number; deepestMm: number };
type Over = { stepsOver: number; longestMm: number };
// A wrist's steps by where in the sip they are drawn (the seam of B2182 (5)): `beforeGrab` on a sip's step up to
// `grab` (whole, or walked back in a cut), `afterBack` on a step after `back` (whole, or a cut that goes down
// through it, and the going-over out of it), `between` on the steps from `grab` to `back`.
// `rest`: with no step of the sip drawn any more.
type Wrist = Over & { beforeGrab: Over; between: Over; afterBack: Over; rest: Over };
type Row = { man: string; tier: string; lookDegrees: number; yawAtRest: number; R: Wrist; L: Wrist; hand: Part; forearmAndCuff: Part; reads0: boolean };
const ROWS: Row[] = [];
// CUT BY ANOTHER ACTION, `--cuts` (the lead's B2577 (3) and B2590, Dec 7, 2026). The rows above cut a sip by his rest
// alone. The game cuts a sip by any action of kind "game" or "react" (src/scenes/sal/puppet/system.ts: "by the game,
// by a reaction, by a line of his"), and then the hand walks the sip's own steps to the glass's place only
// (`wayHomeOf`, src/scenes/men/sip.ts) before the action's poses are mixed in. With `--cuts`, at the look nearest a
// shoulders' yaw of 0 alone: every sip cut after each of its steps by every action of the list and each variant,
// CUT_STEPS drawn steps read after each cut; on every drawn step the glass stands at its place (`holdsGlassAt` false)
// and the hold is within 250 mm of it, the hand's points against the glass (B1161: more than 2 mm inside its wall or
// its hollow). `gameAndReact` is the bar's count; `business` (his idle business, which starts only when he is free)
// is read the same way and printed apart. Written to and checked against src/scenes/men/sipcuts.rows.json.
type CutCount = { cuts: number; cutsInside: number; drawnStepsInside: number; drawnStepsInWall: number; drawnStepsInHollow: number; deepestMm: number; deepestAt: string };
type CutRow = { man: string; tier: string; lookDegrees: number; yawAtRest: number; gameAndReact: CutCount; business: CutCount; byAction: Record<string, { kind: string; cuts: number; cutsInside: number; deepestMm: number }>; reads0: boolean };
const CUTS: CutRow[] = [];
const CUTS_MODE = process.argv.includes("--cuts");
const CUT_STEPS = 24;
const BODIES: Record<string, string> = {};
const r1 = (x: number): number => Math.round(x * 10) / 10;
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
  if ((write || check) && (arg("--tier") || only.length || dir)) throw new Error("--write and --check read both men on both tiers from the tree's bodies: no --tier, --man or --dir with them");
  for (const tier of arg("--tier") ? [arg("--tier") as string] : ["rough", "film"]) await read(T, tree, tier, only, dir);
  if (!write && !check) return;
  if (CUTS_MODE) {
    const out = {
      about: "Made by `npx tsx src/scenes/men/sipyaw.tool.ts --cuts --write`. Do not edit by hand. MEASURED on the body files named in `bodies` (sha256), at the look nearest a shoulders' yaw of 0: every sip cut after each step by every action and variant of the list, `drawnStepsRead` drawn steps read after each cut; the hand's points more than `insideMm` mm inside the standing glass's wall or hollow. `gameAndReact` is what can cut a sip; `business` is printed apart.",
      insideMm: 2, drawnStepsRead: CUT_STEPS, bodies: BODIES, rows: CUTS,
    };
    const file = `${T}/scenes/men/sipcuts.rows.json`;
    const text = `${JSON.stringify(out, null, 1)}\n`;
    const said = `${file.replace(`${tree}/`, "")}: ${CUTS.length} rows; cuts by game and react with a point inside ${CUTS.map((r) => `${r.man} ${r.tier} ${r.gameAndReact.cutsInside} of ${r.gameAndReact.cuts}`).join(", ")}`;
    if (write) { writeFileSync(file, text); console.log(`written ${said}`); return; }
    const same = readFileSync(file, "utf8") === text;
    console.log(`${same ? "same" : "DIFFERS"}  ${said}`);
    if (!same) process.exitCode = 1;
    return;
  }
  // the band: from the row nearest 0 outward on each side while every row reads 0 on both tiers; null where the row nearest 0 reads
  const bandBy = (man: string, is0: (r: Row) => boolean): unknown => {
    const yaws = [...new Set(ROWS.filter((r) => r.man === man).map((r) => r.yawAtRest))].sort((a, b) => a - b);
    const clean = (y: number) => ROWS.filter((r) => r.man === man && r.yawAtRest === y).every(is0);
    const mid = yaws.reduce((a, y) => (Math.abs(y) < Math.abs(a) ? y : a));
    if (!clean(mid)) return null;
    let lo = yaws.indexOf(mid), hi = lo;
    while (lo > 0 && clean(yaws[lo - 1]!)) lo--;
    while (hi + 1 < yaws.length && clean(yaws[hi + 1]!)) hi++;
    return { from: yaws[lo]!, to: yaws[hi]!, firstReadingBelow: lo > 0 ? yaws[lo - 1]! : null, firstReadingAbove: hi + 1 < yaws.length ? yaws[hi + 1]! : null };
  };
  const band: Record<string, unknown> = {}, wristBand: Record<string, unknown> = {};
  for (const man of ["Vince", "Donnie"]) {
    band[man] = bandBy(man, (r) => r.reads0);
    wristBand[man] = bandBy(man, (r) => r.R.stepsOver + r.L.stepsOver === 0);
  }
  const out = {
    about: "Made by `npx tsx src/scenes/men/sipyaw.tool.ts --write`. Do not edit by hand. MEASURED on the body files named in `bodies` (sha256): every sip whole and cut after each step, with the look's shoulders' yaw at rest (degrees, on the tick before the sip's first step) at each row. `band` is by the yaw at rest only: `from` and `to` are the outermost rows between which every row reads 0 on both tiers (wrists, hand, forearm and cuff); null where the row nearest 0 itself reads. `wristBand` is the same by the two wrists' steps alone. Nothing is read between a band's end and the first reading row. Each wrist's steps are also given by where in the sip they are drawn: `beforeGrab` (a sip's step up to its grab, whole or walked back in a cut), `between`, `afterBack` (a step after `back`, whole or in a cut that goes down through it, and the going-over out of it) and `rest` (no step of the sip drawn any more). The rows are this tree's own: the file is made again by the command wherever the men's code or bodies change, never picked from a side.",
    barMm: 60, insideMm: 2, bodies: BODIES, band, wristBand, rows: ROWS,
  };
  const file = `${T}/scenes/men/sipyaw.rows.json`;
  const text = `${JSON.stringify(out, null, 1)}\n`;
  if (write) { writeFileSync(file, text); console.log(`written ${file.replace(`${tree}/`, "")}: ${ROWS.length} rows; band ${JSON.stringify(band)}; wristBand ${JSON.stringify(wristBand)}`); return; }
  const same = readFileSync(file, "utf8") === text;
  console.log(`${same ? "same" : "DIFFERS"}  ${file.replace(`${tree}/`, "")}: ${ROWS.length} rows; band ${JSON.stringify(band)}; wristBand ${JSON.stringify(wristBand)}`);
  if (!same) process.exitCode = 1;
};
const read = async (T: string, tree: string, tier: string, only: string[], dir: string | undefined) => {
  const THREE = await import("three");
  const { startNight } = await import(`${T}/capture/worldtake`);
  const { config } = await import(`${T}/core/config`);
  const { parseGlb, lineOnDisk } = await import(`${T}/scenes/sal/built/testing`);
  const { joinVince, seatVince } = await import(`${T}/scenes/vince/built/man`);
  const { joinDonnie, seatDonnie } = await import(`${T}/scenes/donnie/built/man`);
  const { longestWayToRest } = await import(`${T}/scenes/men/sip`);
  const { ACTIONS } = await import(`${T}/scenes/sal/puppet/actions`);
  const { holdsGlassAt } = await import(`${T}/scenes/men/holds`);
  const { readTheList } = await import(`${T}/sound/testing/listread`);
  const { headOf } = await import(`${T}/faces/head`);
  const { kindOf } = await import(`${T}/scenes/table/kinds`);
  // the men's bound on a look's point, where this tree has it (see the head of this file)
  const bound: any = await import(`${T}/scenes/men/lookbound`).catch(() => null);
  const { seatedHead } = await import(`${T}/scenes/sal/puppet/rest`);
  const { frameOf } = await import(`${T}/scenes/sal/puppet/pose`);
  const handed = bound?.heldLookPoint ? "handed through heldLookPoint, as the puppet hands it" : "written raw (this tree has no src/scenes/men/lookbound.ts)";
  const k = config.clock.tickHz / config.clock.puppetStepHz;
  const BAR = 60, IN_MM = 2, NEAR = 0.25, ARM_NEAR = 0.55;
  // The row of turns asked. A look asked beyond a man's span stands at its end, so the 13 turns first asked stood at
  // 8 different yaws a man (Vince -20.0 to 2.2 degrees, Donnie -2.0 to 20.0). -17 and 19 are here by the lead's
  // B2979 (2), Dec 7, 2026: read at every whole degree on agent/whole-game-inhand a5ba310d, Vince's longest wrist
  // step lay between two asked turns (58.6 mm at -16.8 against 58.4 at -16.1) and Donnie's grows most in his last
  // degree (57.9 mm at 19.0, 59.5 at 20.0). 15 asked turns, 9 different yaws a man.
  const WANT = CUTS_MODE ? [0] : [-20, -17, -16, -12, -9, -6, -3, 0, 3, 6, 9, 12, 16, 19, 20];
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
    const holdR = man.root.getObjectByName(`${low}_hold_R`) ?? wr.R;
    const holdP = new THREE.Vector3();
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
    restAt(T0); const yawWas = yawNow();
    const rp = man.root.getWorldPosition(new THREE.Vector3());
    const lookAt = (deg: number) => { const a = (deg * Math.PI) / 180; const raw = [rp.x + 2 * Math.sin(a), rp.y + 1.2, rp.z + 2 * Math.cos(a)]; const p = bound?.heldLookPoint ? bound.heldLookPoint(raw, seatedHead(who, config), frameOf(who, config).f, null) : raw; Object.assign(s, { lookPoint: p, lookFromPoint: p, lookFromEyes: null, lookFromShoulders: null, lookSince: 0 }); };
    const scan: { deg: number; yaw: number }[] = [];
    for (let deg = -180; deg < 180; deg += 1) { lookAt(deg); restAt(T0); scan.push({ deg, yaw: yawNow() }); }
    const yaws = scan.map((x) => x.yaw);
    console.log(`${who} ${tier}: the look's point ${handed}`);
    console.log(`${who} ${tier}: glass.${who} stands with its middle at ${thing.p.map((x: number) => x.toFixed(4)).join(", ")}; hand ${count(parts.hand)} points, forearm and cuff ${count(parts.arm)} points; the look's shoulders' yaw at rest in the test's own world ${yawWas.toFixed(1)} degrees; over a round of looks ${Math.min(...yaws).toFixed(1)} to ${Math.max(...yaws).toFixed(1)} degrees`);
    Object.assign(s, asWas);
    const readCuts = (pick: { deg: number; yaw: number }): void => {
      const none = (): CutCount => ({ cuts: 0, cutsInside: 0, drawnStepsInside: 0, drawnStepsInWall: 0, drawnStepsInHollow: 0, deepestMm: 0, deepestAt: "" });
      const sum = { gameAndReact: none(), business: none() };
      const byAction: CutRow["byAction"] = {};
      for (const [name, row] of man.sips as Map<string, any>) {
        const short = name.replace(`${low}.action.`, "");
        const sip = { action: "sip", variant: variantOf(name, man.sips.size), since: T0, line: null, lineSince: 0 };
        const whole = () => write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * k, before: rest, befores: [rest], cut: false, cutOf: null });
        for (const action of Object.keys(ACTIONS)) {
          const kind = String(ACTIONS[action].kind);
          if (action === "sip" || (kind !== "game" && kind !== "react" && kind !== "business")) continue;
          const c = kind === "business" ? sum.business : sum.gameAndReact;
          const a = (byAction[action] ??= { kind, cuts: 0, cutsInside: 0, deepestMm: 0 });
          for (let v = 0; v < (ACTIONS[action].variants ?? 1); v++) for (let last = 0; last < row.steps - 1; last++) {
            const since = T0 + (last + 1) * k;
            whole(); at(T0 + last * k);
            let hit = false;
            for (let e = 0; e < CUT_STEPS; e++) {
              write({ action, variant: v, actionSince: since, actionUntil: since + 60 * k, before: sip, befores: [sip, rest], cut: true, cutOf: sip });
              at(since + e * k);
              if (holdsGlassAt(who, shown.now, man.clips.get(shown.now.name)?.steps)) continue;
              if (holdR.getWorldPosition(holdP).distanceTo(mid) > NEAR) continue;
              const g = against("hand");
              if (!g.wall && !g.hollow) continue;
              hit = true;
              c.drawnStepsInside++;
              if (g.wall) c.drawnStepsInWall++;
              if (g.hollow) c.drawnStepsInHollow++;
              if (r1(g.mm) > c.deepestMm) { c.deepestMm = r1(g.mm); c.deepestAt = `${short} cut after step ${last} by ${action}.${v}, drawn step ${e + 1} after the cut, ${g.bone}`; }
              a.deepestMm = Math.max(a.deepestMm, r1(g.mm));
            }
            c.cuts++; a.cuts++;
            if (hit) { c.cutsInside++; a.cutsInside++; }
          }
        }
      }
      BODIES[`${low}-body.${tier}.glb`] = createHash("sha256").update(readFileSync(`${dirOf(low)}/${low}-body.${tier}.glb`)).digest("hex");
      CUTS.push({ man: who, tier, lookDegrees: pick.deg, yawAtRest: r1(pick.yaw), gameAndReact: sum.gameAndReact, business: sum.business, byAction, reads0: sum.gameAndReact.cutsInside === 0 });
      const said = (c: CutCount) => `${c.cutsInside} of ${c.cuts} cuts with a point of the hand more than ${IN_MM} mm inside the standing glass; drawn steps so ${c.drawnStepsInside} (its wall at ${c.drawnStepsInWall}, its hollow at ${c.drawnStepsInHollow}); the deepest ${c.deepestMm.toFixed(1)} mm${c.deepestAt ? ` (${c.deepestAt})` : ""}`;
      console.log(`${who} ${tier} look ${pick.deg} degrees round, the shoulders' yaw at rest ${pick.yaw.toFixed(1)}: a sip cut by another action, ${CUT_STEPS} drawn steps read after each cut`);
      console.log(`  game and react: ${said(sum.gameAndReact)}`);
      console.log(`  business, printed apart: ${said(sum.business)}`);
      const reading = Object.entries(byAction).filter(([, x]) => x.cutsInside > 0);
      console.log(`  actions that read: ${reading.length} of ${Object.keys(byAction).length}${reading.length ? `: ${reading.map(([n, x]) => `${n} ${x.cutsInside} of ${x.cuts} (${x.deepestMm.toFixed(1)} mm)`).join("; ")}` : ""}`);
    };
    for (const want of WANT) {
      const pick = scan.reduce((a, x) => (Math.abs(x.yaw - want) < Math.abs(a.yaw - want) ? x : a));
      lookAt(pick.deg);
      if (CUTS_MODE) { readCuts(pick); continue; }
      const over: Record<"R" | "L", string[]> = { R: [], L: [] };
      const worst: Record<"R" | "L", { mm: number; where: string }> = { R: { mm: 0, where: "" }, L: { mm: 0, where: "" } };
      const hg = { hand: { reads: 0, wall: 0, hollow: 0, mm: 0, where: "", list: [] as string[] }, arm: { reads: 0, wall: 0, hollow: 0, mm: 0, where: "", list: [] as string[] } };
      let yawLo = Infinity, yawHi = -Infinity, cuts = 0, holdAtGrab = NaN, nearAtGrab = NaN;
      type Place = "beforeGrab" | "between" | "afterBack" | "rest";
      const PLACES: readonly Place[] = ["beforeGrab", "between", "afterBack", "rest"];
      const placed = (): Record<Place, { n: number; mm: number; where: string }> => ({ beforeGrab: { n: 0, mm: 0, where: "" }, between: { n: 0, mm: 0, where: "" }, afterBack: { n: 0, mm: 0, where: "" }, rest: { n: 0, mm: 0, where: "" } });
      const byPlace = { R: placed(), L: placed() };
      // The sip's step what is drawn stands on: the sip's own step, or the step a going-over out of it comes from; null at rest.
      const sipStepNow = (name: string): number | null => {
        for (let d = shown?.drawn; d; d = d.from) if (d.name === name) return d.step as number;
        return null;
      };
      const step = (was: any, now: any, where: string, name: string, row: { grab: number; back: number }) => {
        const st = sipStepNow(name);
        const place: Place = st === null ? "rest" : st > row.back ? "afterBack" : st <= row.grab ? "beforeGrab" : "between";
        for (const side of ["R", "L"] as const) {
          const moved = was[side].distanceTo(now[side]) * 1000;
          if (moved > worst[side].mm) worst[side] = { mm: moved, where };
          if (moved > BAR) over[side].push(`${where}: ${moved.toFixed(1)} mm`);
          const p = byPlace[side][place];
          if (moved > BAR) p.n++;
          if (moved > p.mm) { p.mm = moved; p.where = where; }
        }
      };
      const glassRead = (now: any, where: string) => {
        for (const part of ["hand", "arm"] as const) {
          if (holdR.getWorldPosition(holdP).distanceTo(mid) > (part === "arm" ? ARM_NEAR : NEAR)) continue;
          const g = against(part); const row = hg[part];
          row.reads++; if (g.wall) row.wall++; if (g.hollow) row.hollow++;
          if (g.wall || g.hollow) row.list.push(`${where}: ${g.wall} in the wall, ${g.hollow} in the hollow, ${g.mm.toFixed(1)} mm`);
          if (g.mm > row.mm) { row.mm = g.mm; row.where = `${where}, ${g.bone}`; }
        }
      };
      for (const [name, row] of man.sips as Map<string, any>) {
        const short = name.replace(`${low}.action.`, "");
        const sip = { action: "sip", variant: variantOf(name, man.sips.size), since: T0, line: null, lineSince: 0 };
        const whole = () => write({ action: "sip", variant: sip.variant, actionSince: T0, actionUntil: T0 + row.steps * k, before: rest, befores: [rest], cut: false, cutOf: null });
        // the sip whole, from the rest before it to 8 steps of the rest after it
        let was = restAt(T0 - k); { const y = yawNow(); yawLo = Math.min(yawLo, y); yawHi = Math.max(yawHi, y); }
        for (let st = 0; st < row.steps + 8; st++) {
          if (st < row.steps) whole();
          else write({ action: "idle", variant: 0, actionSince: T0 + row.steps * k, actionUntil: T0 + (row.steps + 4) * k, before: sip, befores: [sip, rest], cut: false, cutOf: null });
          const now = at(T0 + st * k);
          const where = `${short} whole, step ${st}`;
          step(was, now, where, name, row);
          if (st <= row.grab || st >= row.back) glassRead(now, where);
          if (st === row.grab) { holdAtGrab = holdR.getWorldPosition(holdP).distanceTo(mid) * 1000; nearAtGrab = nearest(); }
          was = now;
        }
        // the test's loop: cut by his rest after each step
        for (let last = 0; last < row.steps - 1; last++) {
          cuts++;
          whole();
          was = at(T0 + last * k);
          const since = T0 + (last + 1) * k;
          const stands = last <= row.grab || last >= row.back;
          const n = longestWayToRest(row) + 8;
          for (let e = 0; e < n; e++) {
            write({ action: "idle", variant: 0, actionSince: since, actionUntil: since + 4 * k, before: sip, befores: [sip, rest], cut: true, cutOf: sip });
            const now = at(since + e * k);
            const where = `${short} cut after step ${last}, drawn step ${e + 1} of the way`;
            step(was, now, where, name, row);
            if (stands) glassRead(now, where);
            was = now;
          }
        }
      }
      const g = (r: typeof hg.hand) => `${r.reads} reads, more than ${IN_MM} mm inside its wall at ${r.wall}, its hollow at ${r.hollow}, the deepest ${r.mm.toFixed(1)} mm${r.mm > 0 ? ` (${r.where})` : ""}${r.list.length ? `; EACH: ${r.list.slice(0, 8).join(" | ")}` : ""}`;
      console.log(`${who} ${tier} look ${pick.deg} degrees round, the shoulders' yaw at rest ${pick.yaw.toFixed(1)} (drawn before the sips ${yawLo.toFixed(1)} to ${yawHi.toFixed(1)}); the hold ${holdAtGrab.toFixed(1)} mm from the glass's middle at the grab and the hand's nearest point ${nearAtGrab.toFixed(1)} mm outside its wall there; ${cuts} cuts and the sips whole:`);
      for (const side of ["R", "L"] as const) console.log(`  ${side} wrist: steps over ${BAR} mm ${over[side].length}; the longest ${worst[side].mm.toFixed(1)} mm (${worst[side].where})${over[side].length ? `; ${over[side].slice(0, 4).join("; ")}` : ""}`);
      for (const side of ["R", "L"] as const) console.log(`  ${side} wrist by where in the sip, steps over ${BAR} mm and the longest: ${PLACES.map((pl) => `${pl} ${byPlace[side][pl].n}, ${byPlace[side][pl].mm.toFixed(1)} mm${byPlace[side][pl].n ? ` (${byPlace[side][pl].where})` : ""}`).join("; ")}`);
      console.log(`  R hand against his standing glass: ${g(hg.hand)}`);
      console.log(`  R forearm and cuff against his standing glass: ${g(hg.arm)}`);
      {
        const part = (r: typeof hg.hand): Part => ({ reads: r.reads, readsInWall: r.wall, readsInHollow: r.hollow, deepestMm: r1(r.mm) });
        const file = `${dirOf(low)}/${low}-body.${tier}.glb`;
        BODIES[`${low}-body.${tier}.glb`] = createHash("sha256").update(readFileSync(file)).digest("hex");
        const at3 = (x: "R" | "L", pl: Place): Over => ({ stepsOver: byPlace[x][pl].n, longestMm: r1(byPlace[x][pl].mm) });
        const side = (x: "R" | "L"): Wrist => ({ stepsOver: over[x].length, longestMm: r1(worst[x].mm), beforeGrab: at3(x, "beforeGrab"), between: at3(x, "between"), afterBack: at3(x, "afterBack"), rest: at3(x, "rest") });
        const row: Row = { man: who, tier, lookDegrees: pick.deg, yawAtRest: r1(pick.yaw), R: side("R"), L: side("L"), hand: part(hg.hand), forearmAndCuff: part(hg.arm), reads0: false };
        row.reads0 = row.R.stepsOver + row.L.stepsOver + row.hand.readsInWall + row.hand.readsInHollow + row.forearmAndCuff.readsInWall + row.forearmAndCuff.readsInHollow === 0;
        ROWS.push(row);
      }
    }
    Object.assign(s, asWas);
  }
};
await main();
