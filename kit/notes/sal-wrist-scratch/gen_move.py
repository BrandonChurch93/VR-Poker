# SCRATCH (the lead's B4807 (3), the fourth way): makes zz.foldmove.test.ts from the head of zz.foldrise4.test.ts
# (its points, the row's numbers, the seat's camera, the draws alone) and the body below.
# python3 gen_move.py   (reads and writes beside itself)
import os
d = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(d, "zz.foldrise4.test.ts")).read()
cut = s.index("  let table: number[] = [];\n")
head = s[s.index('import * as THREE from "three";'):cut]
def put(a, b):
    global head
    assert head.count(a) == 1, a
    head = head.replace(a, b)
put("__zzFoldLift?: number[]; ", "__zzFoldLift?: number[]; __zzFoldMove?: [number, number][]; __zzGrow?: number; __zzDeep?: (r: Record<string, unknown>) => void; __zzStage?: (name: string, said?: string) => void; ")
put('it("zz foldrise4"', 'it("zz foldmove"')
put("RISE ${tier}: the table's making", "MOVE ${tier}: the table's making")
put("RISE the seat's camera", "MOVE the seat's camera")
put('''  const setTable = (t: number[] | null): void => {
    if (FINAL) return;
    if (t) g.__zzFoldLift = t.map((v) => v / 1000);
''', '''  const setTable = (t: number[] | null, mv?: [number, number][]): void => {
    if (FINAL) return;
    if (t) g.__zzFoldLift = t.map((v) => v / 1000);
    if (mv) g.__zzFoldMove = mv.map((m) => [m[0] / 1000, m[1] / 1000]);
''')
put('''  let calls = 0;
  let recs: string[] = [];
  g.__zzGuard = (r) => { calls++; recs.push(`stage ${r.stage} in ${(Number(r.firstIn) * 1000).toFixed(1)} mm moved ${(Number(r.moved) * 1000).toFixed(1)} mm`); };
''', '''  let calls = 0;
  let recs: string[] = [];
  let stageNow = "";
  let deep: Record<string, unknown> | null = null;
  g.__zzStage = (name) => { stageNow = name; };
  g.__zzDeep = (r) => { deep = r; };
  g.__zzGuard = (r) => { calls++; recs.push(`[after "${stageNow}"] stage ${r.stage} in ${(Number(r.firstIn) * 1000).toFixed(1)} mm moved ${(Number(r.moved) * 1000).toFixed(1)} mm`); };
''')
put("  type Drawn = { p: THREE.Vector3; calls: number; recs: string };", "  type Drawn = { p: THREE.Vector3; calls: number; recs: string; deep: Record<string, unknown> | null };\n  type Mode = boolean | \"today\";")
put("file: the table off and the guard off. */", "file true: the table off and the guard off; \"today\": the table off, the guard on. */")
put("  const draw = (tier: string, variant: number, step: number, file: boolean): Drawn => {", "  const draw = (tier: string, variant: number, step: number, file: Mode): Drawn => {")
put('''    g.__zzGuardOff = file;
    g.__zzFoldOff = file;
''', '''    g.__zzGuardOff = file === true;
    g.__zzFoldOff = file !== false;
''')
put('''    calls = 0;
    recs = [];
''', '''    calls = 0;
    recs = [];
    stageNow = "";
    deep = null;
''')
put('recs: recs.join(" & ") };', 'recs: recs.join(" & "), deep };')
body = r'''
  // The third way's table (steps 4 to 11, mm) and, beside it, the fourth way's move of his wrist in the felt's
  // plane on step 8 alone, away from the glass's axis: along the line from the axis to the deepest point of his
  // hand in the mix read at its half (rough, variant 1, the move 0).
  const lifts = (process.env.TABLE ?? "22.0,33.0,40.5,47.5,63.0,46.5,48.0,50.5").split(",").map(Number);
  const zero = (): [number, number][] => lifts.map(() => [0, 0] as [number, number]);
  const I8 = 8 - 4;
  let found = NaN;
  let dir: [number, number] = [0, 0];
  if (!FINAL) {
    setTable(lifts, zero());
    for (const tier of TIERS) for (const variant of [1, 2]) {
      const r = draw(tier, variant, 8, false);
      const dp = r.deep as { at: number[]; glass: number[]; depth: number; underTop: number; bones: string[]; mesh: string } | null;
      if (!dp) { out.push(`MOVEDIR ${tier} v${variant} step 8, the move 0: ${r.calls} calls, no deepest point handed`); continue; }
      const dx = dp.at[0]! - dp.glass[0]!, dz = dp.at[2]! - dp.glass[2]!, n = Math.hypot(dx, dz);
      out.push(`MOVEDIR ${tier} v${variant} step 8, the move 0: ${r.calls} call ${r.recs}; the deepest point ${mm(n)} mm from the axis (x ${mm(dx)}, z ${mm(dz)}), ${mm(dp.depth)} mm in, carried by ${dp.bones.join(", ")}; away from the axis: (${(dx / n).toFixed(3)}, ${(dz / n).toFixed(3)})`);
      if (tier === "rough" && variant === 1) dir = [Math.round(dx / n * 1000) / 1000, Math.round(dz / n * 1000) / 1000];
    }
    if (process.env.DIR) { const [x, z] = process.env.DIR.split(",").map(Number); dir = [x!, z!]; }
    out.push(`MOVE the direction taken (x, z): (${dir[0].toFixed(3)}, ${dir[1].toFixed(3)})`);
    // The least move, 1 mm steps to 12 mm, that leaves step 8 with 0 calls of the guard with its cylinder 1 mm
    // wider (so the mix read at its half, and every other reading of that draw, stands 1 mm clear of its side).
    for (let d = 0; d <= 12; d++) {
      const mv = zero();
      mv[I8] = [dir[0] * d, dir[1] * d];
      setTable(lifts, mv);
      const said: string[] = [];
      let wide = 0;
      for (const tier of TIERS) for (const variant of [1, 2]) {
        g.__zzGrow = 0;
        const a = draw(tier, variant, 8, false);
        g.__zzGrow = 0.001;
        const b = draw(tier, variant, 8, false);
        g.__zzGrow = 0;
        wide += b.calls;
        said.push(`${tier} v${variant}: ${a.calls} / ${b.calls}${b.calls ? ` (${b.recs})` : ""}`);
      }
      out.push(`MOVETRY ${String(d).padStart(2)} mm on step 8 | the guard's calls on step 8 as it is / with its cylinder 1 mm wider: ${said.join("; ")}`);
      if (wide === 0 && Number.isNaN(found)) { found = d; if (!process.env.ALL) break; }
    }
    out.push(`MOVE the least move that leaves the half's reading 1 mm clear on both tiers: ${Number.isNaN(found) ? "NOT FOUND within 12 mm" : `${found} mm = (x ${(dir[0] * found).toFixed(1)}, z ${(dir[1] * found).toFixed(1)}) mm`}`);
    const use = process.env.USE !== undefined ? Number(process.env.USE) : Number.isNaN(found) ? 0 : found;
    const mv = zero();
    mv[I8] = [Math.round(dir[0] * use * 10) / 10, Math.round(dir[1] * use * 10) / 10];
    out.push(`MOVE the table read below: lifts, steps 4 to 11, mm: ${lifts.map((v) => v.toFixed(1)).join(", ")}; the move on step 8, mm: (x ${mv[I8]![0].toFixed(1)}, z ${mv[I8]![1].toFixed(1)})`);
    setTable(lifts, mv);
  } else out.push("MOVE FINAL: the table baked in man.ts is read as it stands");

  for (const tier of TIERS) {
    const man = men[tier]!;
    // (a) by the row's own numbers: on the clip alone (man.pose, as the row reads), and on the pose AS DRAWN.
    const missed: string[] = [];
    for (const name of ["sal.action.fold.2", "sal.action.fold.3"]) for (let st = 0; st < 12; st++) {
      man.pose(name, st);
      const r = rowAt(points(man), gAt[0], gAt[1]);
      if (r.hand < 0.01) missed.push(`${name} s${st} hand ${mm(r.hand)}`);
      if (r.fore > 0.0001) missed.push(`${name} s${st} forearm ${mm(r.fore)} in`);
    }
    out.push(`MOVEBAR (a) ${tier}, the clip alone: the row's numbers on fold.2 and fold.3, steps 0 to 11: ${missed.length} missed${missed.length ? `: ${missed.join("; ")}` : ""}`);
    for (const variant of [0, 1, 2]) {
      const { on, file, over: o } = over(tier, variant);
      let callsAll = 0, worst = -Infinity, worstAt = -1;
      const lines: string[] = [];
      for (let st = 0; st <= 12; st++) {
        const i = st + 1;
        if (st <= 11) callsAll += on[i]!.calls;
        const a = on[i]!.p.distanceTo(on[i - 1]!.p) * 1000, b = file[i]!.p.distanceTo(file[i - 1]!.p) * 1000;
        if (st >= 4 && o[st]! > worst) { worst = o[st]!; worstAt = st; }
        lines.push(`MOVESTEP ${tier} v${variant} s${String(st).padStart(2)} | drawn ${a.toFixed(1).padStart(5)} / the file's ${b.toFixed(1).padStart(5)} mm (${(o[st]! >= 0 ? "+" : "") + o[st]!.toFixed(1)}${o[st]! > 15 ? " OVER 15" : ""}) | wrist above the file's ${((on[i]!.p.y - file[i]!.p.y) * 1000).toFixed(1).padStart(5)} mm, off its place ${(on[i]!.p.distanceTo(file[i]!.p) * 1000).toFixed(1).padStart(5)} mm${on[i]!.calls ? ` | guard ${on[i]!.calls}: ${on[i]!.recs}` : ""}`);
      }
      out.push(`MOVEBAR (b) ${tier} variant ${variant}: the guard's calls that moved his arm on steps 0 to 11: ${callsAll}`);
      out.push(`MOVEBAR (c) ${tier} variant ${variant}: the most any step 4 to 12 is longer than the file's: ${worst.toFixed(1)} mm at step ${worstAt}${worst > 15 ? "  UNMET" : "  met"}`);
      if (variant > 0) out.push(...lines);
    }
    // (a) on the pose as drawn, and steps 6 to 13: his drawn hand from the wall and from today's drawn pose.
    for (const variant of [1, 2]) {
      const missedDrawn: string[] = [], missedToday: string[] = [];
      const lines: string[] = [];
      for (let st = 0; st <= 13; st++) {
        const t = draw(tier, variant, st, "today");
        const rt = rowAt(points(man), gAt[0], gAt[1]);
        const n = draw(tier, variant, st, false);
        const rn = rowAt(points(man), gAt[0], gAt[1]);
        if (st < 12) {
          if (rn.hand < 0.01) missedDrawn.push(`s${st} hand ${mm(rn.hand)}`);
          if (rn.fore > 0.0001) missedDrawn.push(`s${st} forearm ${mm(rn.fore)} in`);
          if (rt.hand < 0.01) missedToday.push(`s${st} hand ${mm(rt.hand)}`);
          if (rt.fore > 0.0001) missedToday.push(`s${st} forearm ${mm(rt.fore)} in`);
        }
        if (st >= 6) lines.push(`MOVEHAND ${tier} v${variant} s${String(st).padStart(2)} | hand from the wall: today ${mm(rt.hand).padStart(5)}, with the table ${mm(rn.hand).padStart(5)} mm (${(rn.hand - rt.hand >= 0 ? "+" : "") + mm(rn.hand - rt.hand)}) | forearm in: today ${mm(rt.fore)}, with the table ${mm(rn.fore)} mm | his wrist from today's drawn: (${mm(n.p.x - t.p.x)}, ${mm(n.p.y - t.p.y)}, ${mm(n.p.z - t.p.z)}) = ${mm(n.p.distanceTo(t.p))} mm | the guard's calls: today ${t.calls}${t.calls ? ` (${t.recs})` : ""}, with the table ${n.calls}${n.calls ? ` (${n.recs})` : ""}`);
      }
      out.push(`MOVEBAR (a) ${tier} variant ${variant}, the pose AS DRAWN, the row's numbers on steps 0 to 11: with the table ${missedDrawn.length} missed${missedDrawn.length ? `: ${missedDrawn.join("; ")}` : ""} | today ${missedToday.length} missed${missedToday.length ? `: ${missedToday.join("; ")}` : ""}`);
      out.push(...lines);
    }
  }
  console.log(out.join("\n"));
  for (const tier of TIERS) men[tier]!.dispose();
  delete g.__zzFoldLift; delete g.__zzFoldMove; delete g.__zzFoldMs; delete g.__zzGuard; delete g.__zzGuardOff; delete g.__zzFoldOff; delete g.__zzGrow; delete g.__zzDeep; delete g.__zzStage;
}, 600_000);
'''
hdr = '''// SCRATCH, never committed as a row (the lead's B4807 (3), the fourth way; made by gen_move.py from the head of
// zz.foldrise4.test.ts). Needs in man.ts: mend_foldlift.py STAGE=trial FIRST=4, mend_foldmove.py STAGE=trial,
// stage_hook.py, why_hook.py; in sip.ts: deep_hook.py, guard_hook.py, grow_hook.py.
// The third way's table with, on step 8 alone, a move of his wrist in the felt's plane away from the glass's axis:
// the least move in 1 mm steps to 12 mm that leaves the mix read at its half 1 mm clear of the cylinder's side on
// both tiers (0 calls of the guard on step 8 with its cylinder 1 mm wider). Then (a) on the clip alone and on the
// pose as drawn, (b), (c), and on steps 6 to 13 his drawn hand from the wall and from today's drawn pose.
// Env TABLE (lifts, mm), DIR ("x,z"), USE (mm, the move read below), ALL=1 (every move to 12 mm is tried),
// FINAL=1: no search, the table baked in man.ts is read as it stands.
'''
open(os.path.join(d, "zz.foldmove.test.ts"), "w").write(hdr + head + body)
