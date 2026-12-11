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
sub("    if (fastHere > 0) out.fastStarts++;\n",
    "    if (fastHere > 0) out.fastStarts++;\n    { const ov = new Set<number>(); for (let j = j0; j <= Math.min(READ - 1, n0 + REACH_MORE_STEPS); j++) { const i = j - j0 + 1; const mv = Math.abs(yaw[j]! - (j > 0 ? yaw[j - 1]! : before)); if ((mv - (shouldersBandAt(i) - shouldersBandAt(i - 1))) * DEG > PACE_WITHIN_DEGREES) ov.add(j); } for (let j = 0; j < READ; j++) { if (!ov.has(j) && !ov.has(j + 1)) continue; const i = j - j0 + 1; const was = j > 0 ? yaw[j - 1]! : before; const mv = Math.abs(yaw[j]! - was); const pc = i >= 1 ? shouldersBandAt(i) - shouldersBandAt(i - 1) : NaN; const head = `B6106 ${who.who} ${short(from)} | ${said} | begun ${st.since} | drawn step ${j + 1} tick ${st.since + j * K} | the clip's drawn step ${i} (${short(now[j]!.name)} step ${now[j]!.step})`; console.log(`${head} | T | own ${(free[j]! * DEG).toFixed(3)} (moved ${j > 0 ? ((free[j]! - free[j - 1]!) * DEG).toFixed(3) : \"none before\"}) | drawn ${(yaw[j]! * DEG).toFixed(3)} | before ${(b * DEG).toFixed(3)} | band ${(shouldersBandAt(Math.max(i, 0)) * DEG).toFixed(2)} | own off before ${(Math.abs(free[j]! - b) * DEG).toFixed(3)}: ${Math.abs(free[j]! - b) <= shouldersBandAt(Math.max(i, 0)) + 1e-9 ? \"INSIDE the band\" : \"outside the band\"} | drawn off own ${(Math.abs(yaw[j]! - free[j]!) * DEG).toFixed(3)} | moved ${(mv * DEG).toFixed(3)} against ${(pc * DEG).toFixed(2)}${ov.has(j) ? \" | OVER\" : \" | the step before one over\"}`); for (const r of REC.rows) if (r.j === j) console.log(`${head} | U | ${r.line}`); } }\n")
open("tests/zz_b6106_trace.test.ts", "w").write(s)
print("copy made")
