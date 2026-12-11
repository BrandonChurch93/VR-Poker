# B6106 (5): a scratch copy of tests/men.pacestep.test.ts that counts, for every drawing of the seven reads, how
# many times the faces' lookAtTick is called inside that one drawing (a counting wrapper in the copy; no source
# file changed), and prints for each read the drawings, the most (and where) and the mean; the same for the
# drawing with the pace off. For Vince's two cut rows, on the window of bar (c), the count of a drawing by a man
# built new for it beside the count of the same drawing by the man in order. Made by this tool, removed after.
import re
s = open("tests/men.pacestep.test.ts").read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a))
    s = s.replace(a, b)
s = re.sub(r'import \{ ([^}]*) \} from "vitest";', lambda m: m.group(0) if re.search(r"\bvi\b", m.group(1)) else 'import { ' + m.group(1) + ', vi } from "vitest";', s, count=1)
i = s.index("import ")
s = s[:i] + '''const REC = vi.hoisted(() => ({ n: 0 }));
vi.mock("../src/faces/live", async (orig) => {
  const m = await orig<typeof import("../src/faces/live")>();
  return { ...m, lookAtTick: (...a: Parameters<typeof m.lookAtTick>) => { REC.n++; return m.lookAtTick(...a); } };
});
''' + s[i:]
sub('    const yaw: number[] = [], free: number[] = [], now: Shown["now"][] = [];\n',
    '    const yaw: number[] = [], free: number[] = [], now: Shown["now"][] = [], cnt: number[] = [], cntFree: number[] = [];\n')
sub("      const shown = man.drawAt(world, st.since + j * K);\n",
    "      const c0 = REC.n;\n      const shown = man.drawAt(world, st.since + j * K);\n      cnt.push(REC.n - c0);\n")
sub("      free.push(man.drawAt(world, st.since + j * K, { paced: false }).face.shoulders.yaw);\n",
    "      const c1 = REC.n;\n      free.push(man.drawAt(world, st.since + j * K, { paced: false }).face.shoulders.yaw);\n      cntFree.push(REC.n - c1);\n")
sub("    const said = `${short(clip.name)} ${st.said}`;\n",
    "    const said = `${short(clip.name)} ${st.said}`;\n"
    "    for (let j = 0; j < READ; j++) { COST.n++; COST.sum += cnt[j]!; COST.free += cntFree[j]!; if (cntFree[j]! > COST.freeMost) COST.freeMost = cntFree[j]!; if (cnt[j]! > COST.most) { COST.most = cnt[j]!; COST.at = `${said}, drawn step ${j + 1} (the clip's drawn step ${j - j0 + 1})`; } const k = Math.min(9, Math.floor(Math.log2(Math.max(1, cnt[j]!)))); COST.hist[k] = (COST.hist[k] ?? 0) + 1; }\n"
    "    if (who.who === \"Vince\" && from !== \"rest\" && [\"call.1\", \"push-a-bet.1\", \"raise.1\", \"push-a-bet.3\"].includes(short(clip.name))) for (let j = Math.max(0, j0 - 2); j <= Math.min(READ - 1, j0 + 11); j++) { const b2 = await parseGlb(repoPath(\"public\", \"assets\", \"men\", `${who.low}-body.rough.glb`)); const h2 = await parseGlb(repoPath(\"public\", \"assets\", \"men\", `${who.low}-head.rough.glb`)); const lone = who.join(b2 as never, headOf(who.who, \"rough\", h2.scene), (globalThis as { __l?: unknown }).__l as never) as Built; const c2 = REC.n; lone.drawAt(world, st.since + j * K); const a = REC.n - c2; COST.lone++; COST.loneSum += a; if (a > COST.loneMost) COST.loneMost = a; if (a === cnt[j]!) COST.loneSame++; }\n")
sub("      return { man: who.join(b as never, headOf(who.who, \"rough\", h.scene), lines) as Built, world: night.engine.world as World };\n",
    "      (globalThis as { __l?: unknown }).__l = lines;\n      return { man: who.join(b as never, headOf(who.who, \"rough\", h.scene), lines) as Built, world: night.engine.world as World };\n")
sub("  const starts: { since: number;", "  const COST = { n: 0, sum: 0, most: 0, at: \"\", free: 0, freeMost: 0, hist: [] as number[], lone: 0, loneSum: 0, loneMost: 0, loneSame: 0 };\n  const starts: { since: number;")
sub("  out.seconds = (performance.now() - t0) / 1000;\n",
    "  out.seconds = (performance.now() - t0) / 1000;\n  console.log(`B6106K ${who.who} ${short(from)} | drawings ${COST.n} | readings of the look a drawing: most ${COST.most} (${COST.at}), mean ${(COST.sum / Math.max(1, COST.n)).toFixed(2)}, sum ${COST.sum} | the same drawing with the pace off: most ${COST.freeMost}, mean ${(COST.free / Math.max(1, COST.n)).toFixed(2)} | drawings by readings 1, 2-3, 4-7, 8-15, 16-31, 32-63, 64-127, 128-255, 256-511, 512 and more: ${Array.from({ length: 10 }, (_, k) => COST.hist[k] ?? 0).join(\" \")} | made alone on the window of (c): ${COST.lone} drawings, most ${COST.loneMost}, mean ${(COST.loneSum / Math.max(1, COST.lone)).toFixed(2)}, the same count as in order on ${COST.loneSame} of ${COST.lone} | seconds ${out.seconds.toFixed(1)}`);\n")
open("tests/zz_b6106_k.test.ts", "w").write(s)
print("copy made")
