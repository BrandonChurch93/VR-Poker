# B6481 (3): R2's throwaway copy (copyk.py) with ONE thing changed: (b) reads his sum against his body WITH his reach
# (a third man, seated as tests/men.reach.helpers `seatMen` seats him), drawn on every tick with no list standing.
# The two bare men of the row stay as they are and find the ticks as R2 found them. usage: python3 -P copym.py <out>
import os, subprocess, sys
tmp = "/dev/shm/men_builder-b6106/tmp/zz_m_base.ts"
subprocess.run(["python3", "-P", "out/work/men/b6036/b6394/copyk.py", tmp], check=True, stdout=subprocess.DEVNULL)
s = open(tmp).read()
os.remove(tmp)
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a))
    s = s.replace(a, b)
rep('import { headDrawnAt } from "../src/scenes/vince/built/headdrawn";\n',
    'import { headDrawnAt, headLaidAt } from "../src/scenes/vince/built/headdrawn";\nimport { forgetNoSteps } from "../src/scenes/table/handsteps";\nimport { seatMen, type Seated } from "./men.reach.helpers";\n')
rep('const SAME_RAD = 1e-9;\n', '''const SAME_RAD = 1e-9;
type R3Posed = { name: string; step: number };
type R3Man = { root: THREE.Object3D; stepped: boolean; reach: unknown; head: { root: THREE.Object3D }; drawAt(world: World, tick: number): { now: R3Posed; drawn: R3Posed } };
let r3Seated: Promise<Seated> | null = null;
''')
rep('  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });\n  const world = night.engine.world as World;\n  spied.__joinreadNight = world;\n',
    '''  // B6481 (3): both men seated with their reaches, the givers registered, the night begun as tests/men.headdrawn begins it.
  r3Seated ??= seatMen("rough");
  const r3s = await r3Seated;
  const reached = r3s.men.Vince as unknown as R3Man;
  reached.stepped = false;
  expect(reached.reach).not.toBeNull();
  forgetNoSteps();
  r3s.enter();
  await readTheList();
  const r3 = { late: 0, poseOffW: 0, pW: "", pRest: "", qW: "", qRest: "" };
  const night = startNight({ preset: "night.first", seed, mode: "capture", autoplay: true });
  const world = night.engine.world as World;
  spied.__joinreadNight = world;
''')
rep('    spied.__joinreadAsked = null;\n    spied.__joinreadPairs = null;\n', '''    spied.__joinreadAsked = null;
    spied.__joinreadPairs = null;
    // B6481 (3): his body WITH his reach, drawn with no list standing (its asks are counted nowhere); (b) below reads THIS body.
    const shownR = reached.drawAt(world, tick);
    if (shownR.drawn.name !== shownR.now.name || shownR.drawn.step !== shownR.now.step) r3.late++;
    reached.root.updateMatrixWorld(true);
    reached.head.root.localToWorld(r2p.fromArray(vinceTable.middleOwn as number[]));
    reached.head.root.getWorldQuaternion(r2q);
    const r3where = (): string => { const laid = headLaidAt(world as never, tick, config, { stepped: false, lines } as never); const v = world.men.Vince as unknown as { action: string; actionSince: number; actionUntil: number; lineId?: string | null }; return `tick ${tick}, "${v.action}" since ${v.actionSince} until ${v.actionUntil}, line ${v.lineId ?? "none"}; body drawn ${shownR.drawn.name}:${shownR.drawn.step} (now ${shownR.now.name}:${shownR.now.step}); sum lays ${laid.name}:${laid.step} laugh ${laid.laugh.toFixed(3)}`; };
''')
rep("    // R2 (b): his sum's numbers against his body's on this tick.\n    {\n", '''    if (wd) { const laid = headLaidAt(world as never, tick, config, { stepped: false, lines } as never); if (laid.name !== shownR.drawn.name || laid.step !== shownR.drawn.step) r3.poseOffW++; }
    // R2 (b): his sum's numbers against his body's on this tick.
    {
''')
rep('      if (dp > g.pMost) { g.pMost = dp; g.pMostAt = tick; }\n', '      if (dp > g.pMost) { g.pMost = dp; g.pMostAt = tick; if (wd) r3.pW = r3where(); else r3.pRest = r3where(); }\n')
rep('      if (ang > g.qMost) { g.qMost = ang; g.qMostAt = tick; }\n', '      if (ang > g.qMost) { g.qMost = ang; g.qMostAt = tick; if (wd) r3.qW = r3where(); else r3.qRest = r3where(); }\n')
rep("  console.log(`JOINREAD-R2 seed ${seed} (b) halfM | radiusM of his sum: ${r2.half}; other than on the first tick on ${r2.halfMoved} ticks`);\n",
    '''  console.log(`JOINREAD-R2 seed ${seed} (b) halfM | radiusM of his sum: ${r2.half}; other than on the first tick on ${r2.halfMoved} ticks`);
  console.log(`JOINREAD-R3 seed ${seed}: (b) ABOVE IS READ AGAINST HIS BODY WITH HIS REACH (seatMen); the night ends on tick ${world.tick}; that body drawn on another step than his book's on ${r3.late} ticks; on the ticks where the world asked differs the pose his sum lays is not that body's drawn pose on ${r3.poseOffW}\\n` +
    `JOINREAD-R3 seed ${seed} p's most where the world differs: ${r3.pW}\\nJOINREAD-R3 seed ${seed} p's most on the rest: ${r3.pRest}\\nJOINREAD-R3 seed ${seed} q's most where the world differs: ${r3.qW}\\nJOINREAD-R3 seed ${seed} q's most on the rest: ${r3.qRest}`);
''')
open(sys.argv[1], "w").write(s)
print("copy written", sys.argv[1], len(s), "bytes")
