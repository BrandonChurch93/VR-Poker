# B6433 (3): R2's throwaway copy of tests/men.joinread.test.ts: R1's copy (copyj.py) and the prints of (a) and (b).
# usage: python3 -P copyk.py <out>
import subprocess, sys
tmp = "/dev/shm/men_builder-b6106/tmp/zz_k_base.ts"
subprocess.run(["python3", "-P", "out/work/men/b6036/b6394/copyj.py", tmp], check=True, stdout=subprocess.DEVNULL)
s = open(tmp).read()
import os; os.remove(tmp)
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a))
    s = s.replace(a, b)
rep('import { beforeAll, describe, expect, it, vi } from "vitest";\n',
    'import * as THREE from "three";\nimport { beforeAll, describe, expect, it, vi } from "vitest";\nimport vinceTable from "../src/scenes/vince/built/head.json";\n')
rep('    return (tick: number): number => (man.drawAt(world as never, tick) as unknown as { face: { shoulders: { yaw: number } } }).face.shoulders.yaw;\n',
    '    const yawOf = (tick: number): number => (man.drawAt(world as never, tick) as unknown as { face: { shoulders: { yaw: number } } }).face.shoulders.yaw;\n'
    '    return Object.assign(yawOf, { man: man as unknown as { root: THREE.Object3D; head: { root: THREE.Object3D } } });\n')
rep('    const b = smooth(tick);\n', '''    const b = smooth(tick);
    // R2 (b): where his body's head is drawn on this tick (as tests/men.headdrawn reads it: the table's middle carried by the head's root, and the root's turn).
    smooth.man.root.updateMatrixWorld(true);
    smooth.man.head.root.localToWorld(r2p.fromArray(vinceTable.middleOwn as number[]));
    smooth.man.head.root.getWorldQuaternion(r2q);
''')
rep('    headDrawnAt(world as never, tick, config, { stepped: false, lines } as never);\n',
    '    const summed = headDrawnAt(world as never, tick, config, { stepped: false, lines } as never);\n')
rep("  const ran: string[] = [];\n", '''  const ran: string[] = [];
  const r2p = new THREE.Vector3(), r2q = new THREE.Quaternion();
  const r2g = () => ({ n: 0, pAny: 0, pOver: 0, pMost: 0, pMostAt: -1, pSum: 0, ax: [0, 0, 0], qAny: 0, qOver: 0, qMost: 0, qMostAt: -1, qSum: 0, qc: [0, 0, 0, 0] });
  const r2 = { w: r2g(), rest: r2g(), wRed: 0, wNotRed: 0, red: 0, wRuns: 0, wLast: -9, wRan: [] as string[], wFrom: -1, acts: new Map<string, number>(), half: "", halfMoved: 0 };
''')
rep('    if (body.length !== sum.length || body.some((t, i) => t !== sum[i])) { if (sTwo) r1.differTwo++; else r1.differRest++; }\n', '''    if (body.length !== sum.length || body.some((t, i) => t !== sum[i])) { if (sTwo) r1.differTwo++; else r1.differRest++; }
    // R2 (a): the row's own count (asks of the whole face alone, as the row in the tree writes them down) against the ticks where the world asked differs.
    const wholeOf = [...new Set(bodyPairs.filter((x) => x.endsWith(":whole")).map((x) => Number(x.split(":")[0])))].sort((x, y) => x - y);
    const red = wholeOf.length !== sum.length || wholeOf.some((t, i) => t !== sum[i]);
    const wd = bw.length !== sw.length || bw.some((x, i) => x !== sw[i]);
    if (red) r2.red++;
    if (wd) {
      if (red) r2.wRed++; else r2.wNotRed++;
      r2.acts.set(world.men.Vince.action, (r2.acts.get(world.men.Vince.action) ?? 0) + 1);
      if (tick !== r2.wLast + 1) { if (r2.wFrom >= 0) r2.wRan.push(`${r2.wFrom} to ${r2.wLast}`); r2.wFrom = tick; r2.wRuns++; }
      r2.wLast = tick;
    }
    // R2 (b): his sum's numbers against his body's on this tick.
    {
      const g = wd ? r2.w : r2.rest;
      const d = [summed.p[0]! - r2p.x, summed.p[1]! - r2p.y, summed.p[2]! - r2p.z];
      const dp = Math.hypot(d[0]!, d[1]!, d[2]!);
      const bq = [r2q.x, r2q.y, r2q.z, r2q.w];
      const dot = summed.q[0]! * bq[0]! + summed.q[1]! * bq[1]! + summed.q[2]! * bq[2]! + summed.q[3]! * bq[3]!;
      const sg = dot < 0 ? -1 : 1;
      const ang = 2 * Math.acos(Math.min(1, Math.abs(dot)));
      g.n++;
      if (dp !== 0) g.pAny++;
      if (dp > 1e-9) g.pOver++;
      if (dp > g.pMost) { g.pMost = dp; g.pMostAt = tick; }
      g.pSum += dp;
      for (let i = 0; i < 3; i++) g.ax[i] = Math.max(g.ax[i]!, Math.abs(d[i]!));
      let qa = false;
      for (let i = 0; i < 4; i++) { const c = Math.abs(sg * summed.q[i]! - bq[i]!); if (c !== 0) qa = true; g.qc[i] = Math.max(g.qc[i]!, c); }
      if (qa) g.qAny++;
      if (ang > 1e-9) g.qOver++;
      if (ang > g.qMost) { g.qMost = ang; g.qMostAt = tick; }
      g.qSum += ang;
      const half = `${summed.halfM.join(" ")} | ${summed.radiusM}`;
      if (!r2.half) r2.half = half; else if (half !== r2.half) r2.halfMoved++;
    }
''')
rep("  return { ticks, unseen, differ, joined, joinedDiffer, yaw };\n", '''  if (r2.wFrom >= 0) r2.wRan.push(`${r2.wFrom} to ${r2.wLast}`);
  const mm = (m: number) => (m * 1000).toFixed(6);
  const said = (g: ReturnType<typeof r2g>) =>
    `${g.n} ticks: p differs at all on ${g.pAny}, by over 1e-9 m on ${g.pOver}, at the most ${mm(g.pMost)} mm (tick ${g.pMostAt}), mean ${mm(g.n ? g.pSum / g.n : 0)} mm, by axis at the most x ${mm(g.ax[0]!)} y ${mm(g.ax[1]!)} z ${mm(g.ax[2]!)} mm; ` +
    `q differs at all on ${g.qAny}, by a turn over 1e-9 rad on ${g.qOver}, at the most ${g.qMost.toFixed(9)} rad (tick ${g.qMostAt}), mean ${(g.n ? g.qSum / g.n : 0).toFixed(9)} rad, by number at the most ${g.qc.map((c) => c.toExponential(3)).join(" ")}`;
  console.log(
    `JOINREAD-R2 seed ${seed} (a): the row's own count (asks of the whole face alone) differs on ${r2.red} ticks; of the ${r2.wRed + r2.wNotRed} ticks where the world asked differs ${r2.wRed} are among them and ${r2.wNotRed} are not; ` +
      `they lie in ${r2.wRuns} runs (${r2.wRan.slice(0, 8).join("; ")}); his action on them: ${[...r2.acts].map(([k, v]) => `${k} ${v}`).join(", ")}`,
  );
  console.log(`JOINREAD-R2 seed ${seed} (b) ON THE TICKS WHERE THE WORLD ASKED DIFFERS, his sum's p and q against his body's head: ${said(r2.w)}`);
  console.log(`JOINREAD-R2 seed ${seed} (b) ON THE REST: ${said(r2.rest)}`);
  console.log(`JOINREAD-R2 seed ${seed} (b) halfM | radiusM of his sum: ${r2.half}; other than on the first tick on ${r2.halfMoved} ticks`);
  return { ticks, unseen, differ, joined, joinedDiffer, yaw };
''')
open(sys.argv[1], "w").write(s)
print("copy written", sys.argv[1], len(s), "bytes")
