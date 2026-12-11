# B6092 (3): a scratch copy of tests/men.pacestep.test.ts that prints what the faces' lookAtTick is given and gives
# on raise.3's steps after sip.2's third cut and sip.1's third cut. A wrapper in the copy alone; no source file changed.
s = open("tests/men.pacestep.test.ts").read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a))
    s = s.replace(a, b)
i = s.index("import ")
import re as _re
s = _re.sub(r'import \{ ([^}]*) \} from "vitest";', lambda m: m.group(0) if _re.search(r"\bvi\b", m.group(1)) else 'import { ' + m.group(1) + ', vi } from "vitest";', s, count=1)
i = s.index("import ")
s = s[:i] + '''const REC = vi.hoisted(() => ({ tag: "", rows: [] as string[] }));
vi.mock("../src/faces/live", async (orig) => {
  const m = await orig<typeof import("../src/faces/live")>();
  const D = 180 / Math.PI;
  return { ...m, lookAtTick: (...a: Parameters<typeof m.lookAtTick>) => {
    const r = m.lookAtTick(...a);
    if (REC.tag) {
      const [world, man, tick, , seat, , applied] = a;
      const sl = world.men[man] as unknown as { lookAt?: string; lookPoint?: [number, number, number]; action?: string; lookSince?: number; lookFromShoulders?: unknown };
      const sb = seat ? m.seatHeadYawBounds(seat) : null;
      REC.rows.push(`B6092U ${REC.tag} | tick ${tick} | action ${sl.action} lookAt ${sl.lookAt} since ${tick - (sl.lookSince ?? 0)} fromShoulders ${sl.lookFromShoulders ? "yes" : "no"} | seatYaw ${seat ? (m.turnTo(seat, m.SEAT_EYE_POINT).yaw * D).toFixed(3) : "none"} weight ${sb ? sb.weight.toFixed(4) : "null"} lo ${sb ? (sb.lo * D).toFixed(3) : "-"} hi ${sb ? (sb.hi * D).toFixed(3) : "-"} | gaze yaw ${seat && sl.lookPoint ? (m.turnTo(seat, sl.lookPoint).yaw * D).toFixed(3) : "-"} | applied ${applied ? `head ${(applied.headYaw * D).toFixed(3)} sh ${(applied.shouldersYaw * D).toFixed(3)}` : "no"} | OUT head ${(r.head.yaw * D).toFixed(3)} shoulders ${(r.shoulders.yaw * D).toFixed(3)}`);
    }
    return r;
  } };
});
''' + s[i:]
sub("      const shown = man.drawAt(world, st.since + j * K);\n",
    "      const want = short(clip.name) === \"raise.3\" && from !== \"rest\" && / cut after step (26|32)$/.test(st.said) && st.since + j * K >= st.since + 80 && j <= 27;\n      REC.tag = want ? `${short(from)} ${st.said} j ${j + 1} PACED` : \"\";\n      const shown = man.drawAt(world, st.since + j * K);\n      REC.tag = want ? `${short(from)} ${st.said} j ${j + 1} FREE` : \"\";\n")
sub("      free.push(man.drawAt(world, st.since + j * K, { paced: false }).face.shoulders.yaw);\n",
    "      free.push(man.drawAt(world, st.since + j * K, { paced: false }).face.shoulders.yaw);\n      REC.tag = \"\";\n")
sub("      const r = await readOf(who, from);\n      console.log(saidOf(who, from, r));\n",
    "      const r = await readOf(who, from);\n      console.log(saidOf(who, from, r));\n      for (const l of REC.rows.splice(0)) console.log(l);\n")
open("tests/zz_b6092_u.test.ts", "w").write(s)
print("copy made")
