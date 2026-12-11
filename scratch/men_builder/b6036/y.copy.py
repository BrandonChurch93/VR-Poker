# B6106 (3): a scratch copy of tests/men.pacestep.test.ts that prints, for every counted step over the band's pace
# of the reads it is run on (Vince from his rest; Donnie from his rest and cutting sip.1, sip.2, sip.3), that step
# and the step before it: the look's own turn of his shoulders, the drawn turn, the turn before, the band (T lines),
# and what the faces' lookAtTick is given and gives on the unpaced drawing of each (U lines). Prints alone: a
# wrapper in the copy, no source file changed. Made by this tool, removed after the run.
import re
s = open("tests/men.pacestep.test.ts").read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a))
    s = s.replace(a, b)
s = re.sub(r'import \{ ([^}]*) \} from "vitest";', lambda m: m.group(0) if re.search(r"\bvi\b", m.group(1)) else 'import { ' + m.group(1) + ', vi } from "vitest";', s, count=1)
i = s.index("import ")
s = s[:i] + '''const REC = vi.hoisted(() => ({ on: false, j: -1, rows: [] as { j: number; line: string }[] }));
vi.mock("../src/faces/live", async (orig) => {
  const m = await orig<typeof import("../src/faces/live")>();
  const D = 180 / Math.PI;
  return { ...m, lookAtTick: (...a: Parameters<typeof m.lookAtTick>) => {
    const r = m.lookAtTick(...a);
    if (REC.on) {
      const [world, man, tick, c, seat, , applied] = a;
      const sl = world.men[man] as unknown as { lookAt?: string; lookPoint?: [number, number, number]; lookFromPoint?: [number, number, number]; action?: string; lookSince?: number; lookFromShoulders?: unknown; lookFromEyes?: unknown };
      const L = m.liveOf(c);
      const both = !!(sl.lookFromEyes && sl.lookFromShoulders);
      const aims = m.lookFromNow(world, man, tick, c);
      const aim = seat ? m.turnTo(seat, aims.shoulders).yaw * D : NaN;
      const to = seat && sl.lookPoint ? m.turnTo(seat, sl.lookPoint).yaw * D : NaN;
      const from0 = seat && (sl.lookFromPoint ?? sl.lookPoint) ? m.turnTo(seat, (sl.lookFromPoint ?? sl.lookPoint)!).yaw * D : NaN;
      const shareOf = (y: number): number => (Math.abs(y) > L.shoulderFromDegrees ? Math.sign(y) * Math.min(L.shoulderMaxDegrees, (Math.abs(y) - L.shoulderFromDegrees) * L.shoulderShare) : 0);
      const sb = seat ? m.seatHeadYawBounds(seat) : null;
      const p = aims.shoulders;
      REC.rows.push({ j: REC.j, line: `tick ${tick} | lookAt ${sl.lookAt} begun ${tick - (sl.lookSince ?? 0)} ticks before | slice ${both ? "a from-point for each part" : "one from-point"} | the look's point for the shoulders now (${p[0].toFixed(3)}, ${p[1].toFixed(3)}, ${p[2].toFixed(3)}) | the turn from his trunk to it ${aim.toFixed(3)} | to the look's own point ${to.toFixed(3)} | to the from-point ${from0.toFixed(3)} | his trunk's turn to the seat's eye point ${seat ? (m.turnTo(seat, m.SEAT_EYE_POINT).yaw * D).toFixed(3) : "none"} | the share's sum (${L.shoulderShare} of the turn past ${L.shoulderFromDegrees}, most ${L.shoulderMaxDegrees}) ${shareOf(aim).toFixed(3)} | seat bound weight ${sb ? sb.weight.toFixed(4) : "null"} lo ${sb ? (sb.lo * D).toFixed(3) : "-"} hi ${sb ? (sb.hi * D).toFixed(3) : "-"} | applied ${applied ? "yes" : "no"} | GIVEN OUT head ${(r.head.yaw * D).toFixed(3)} shoulders ${(r.shoulders.yaw * D).toFixed(3)} | the share's sum is what is given out: ${Math.abs(shareOf(aim) - r.shoulders.yaw * D) < 5e-4 ? "YES" : "NO"}` });
    }
    return r;
  } };
});
''' + s[i:]
sub("    write(st.was);\n    const before = man.drawAt(world, st.wasTick).face.shoulders.yaw;\n",
    "    write(st.was);\n    REC.rows.length = 0;\n    const before = man.drawAt(world, st.wasTick).face.shoulders.yaw;\n")
sub("      free.push(man.drawAt(world, st.since + j * K, { paced: false }).face.shoulders.yaw);\n",
    "      REC.on = true; REC.j = j;\n      free.push(man.drawAt(world, st.since + j * K, { paced: false }).face.shoulders.yaw);\n      REC.on = false;\n")
sub("    const said = `${short(clip.name)} ${st.said}`;\n",
    "    const said = `${short(clip.name)} ${st.said}`;\n    if (from !== \"rest\" && [\"call.1\", \"push-a-bet.1\", \"raise.1\", \"push-a-bet.3\"].includes(short(clip.name))) for (let j = Math.max(0, j0 - 2); j <= Math.min(READ - 1, j0 + 11); j++) { const b2 = await parseGlb(repoPath(\"public\", \"assets\", \"men\", `${who.low}-body.rough.glb`)); const h2 = await parseGlb(repoPath(\"public\", \"assets\", \"men\", `${who.low}-head.rough.glb`)); const lone = who.join(b2 as never, headOf(who.who, \"rough\", h2.scene), (globalThis as { __l?: unknown }).__l as never) as Built; const a = lone.drawAt(world, st.since + j * K).face.shoulders.yaw; const x = (a * DEG).toFixed(6), y = (yaw[j]! * DEG).toFixed(6); console.log(`B6106C ${who.who} ${short(from)} | ${said} | drawn step ${j + 1} (the clip's drawn step ${j - j0 + 1}) | made alone ${x} | in order ${y} | ${x === y ? \"THE SAME\" : \"NOT THE SAME\"}`); }\n")
sub("      return { man: who.join(b as never, headOf(who.who, \"rough\", h.scene), lines) as Built, world: night.engine.world as World };\n",
    "      (globalThis as { __l?: unknown }).__l = lines;\n      return { man: who.join(b as never, headOf(who.who, \"rough\", h.scene), lines) as Built, world: night.engine.world as World };\n")
open("tests/zz_b6106_c.test.ts", "w").write(s)
print("copy made")
