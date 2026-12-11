# B6092 (3): a scratch copy of tests/men.pacestep.test.ts that prints, for raise.3 begun as the sip's cutter, every
# counted step: the look's own turn, the drawn turn, the turn before, the band. Prints alone; removed after.
s = open("tests/men.pacestep.test.ts").read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a))
    s = s.replace(a, b)
sub("      free.push(man.drawAt(world, st.since + j * K, { paced: false }).face.shoulders.yaw);\n",
    "      free.push(man.drawAt(world, st.since + j * K, { paced: false }).face.shoulders.yaw);\n      ((globalThis as { TH?: number[][] }).TH ??= []).length = j; (globalThis as { TH?: number[][] }).TH![j] = [shown.face.head?.yaw ?? NaN, (shown.face as { eyes?: { yaw?: number } }).eyes?.yaw ?? NaN];\n      if (j === 0 && st === starts[0] && clip === longClipsOf(P)[0]) console.log(`B6092KEYS ${Object.keys(shown.face).join(',')} | shoulders ${JSON.stringify(shown.face.shoulders)}`);\n")
sub("    if (fastHere > 0) out.fastStarts++;\n",
    "    if (fastHere > 0) out.fastStarts++;\n    if (short(clip.name) === \"raise.3\" && from !== \"rest\") for (let j = Math.max(0, j0 - 1); j <= Math.min(READ - 1, n0 + REACH_MORE_STEPS); j++) { const i = j - j0 + 1; const mv = Math.abs(yaw[j]! - (j > 0 ? yaw[j - 1]! : before)); const pc = i >= 1 ? shouldersBandAt(i) - shouldersBandAt(i - 1) : NaN; console.log(`B6092T ${who.who} ${short(from)} | ${said} | begun ${st.since} | j ${j + 1} tick ${st.since + j * K} | clip step i ${i} (${short(now[j]!.name)} step ${now[j]!.step}) | own ${(free[j]! * DEG).toFixed(3)} | drawn ${(yaw[j]! * DEG).toFixed(3)} | before ${(b * DEG).toFixed(3)} | band ${(shouldersBandAt(Math.max(i, 0)) * DEG).toFixed(2)} | off before ${(Math.abs(yaw[j]! - b) * DEG).toFixed(3)} | moved ${(mv * DEG).toFixed(3)} | pace ${(pc * DEG).toFixed(2)} | head ${((globalThis as { TH?: number[][] }).TH![j]![0]! * DEG).toFixed(3)} | n0 ${n0 + 1}${(mv - pc) * DEG > PACE_WITHIN_DEGREES && i >= 1 ? \" | OVER\" : \"\"}`); }\n")
open("tests/zz_b6092_trace.test.ts", "w").write(s)
print("copy made")
