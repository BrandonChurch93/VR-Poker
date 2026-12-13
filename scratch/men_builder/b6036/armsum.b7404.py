#!/usr/bin/env python3
# armsum.py (men's builder, B7404 (4)(a), B7405). A RECKONING, NOT A MEASURE OF THE DRAWN HAND.
# Adds up the bone turns of src/scenes/<man>/built/arms.json (as src/scenes/men/drawn.ts, wristsOf, does) to the
# right wrist on the first touch step of each push clip (src/scenes/men/pushsteps.ts), puts it in the room by the
# seat (src/scenes/table/layout.ts l.73, l.74; the turn as src/scenes/vince/built/man.ts l.731 to l.732), and
# reckons the pads' middle from it by one offset taken from my own MEASURED print of B7388.
# Run from the repo's top:  python3 armsum.py        Reads two JSON files and one .ts file; writes nothing.
#
# THE TEST, fixed before the run (my mail of 9:24 PM MT, Dec 12; B7405 (3)): the reckoning counts as a sum only if
# it gives back my two MEASURED clips within 15 mm: the gap from the pads' middle to the first pile, 3D,
#   T1  offset taken on push-a-bet.3 step 3 (tick 68,352)  -> call.3 step 4 against 21.2 mm (tick 93,720)
#   T2  the same offset                                    -> call.3 step 5 against 20.1 mm (tick 93,724)
#   T3  offset taken on call.3 step 4 (tick 93,720)        -> push-a-bet.3 step 3 against 20.1 mm (tick 68,352)
# all three by variant H (the offset's flat part turned with the forearm's flat heading, its height kept).
# Variant R (the offset kept as it is in the room) is printed beside it as a reading and decides nothing.
import json, math, re, resource, sys, time
T0 = time.time()
PARTS_DEFAULT = 100000
FELT_Y = 0.740
MEN = {
    "vince": {"seat": (-0.859, 0.0), "piles": ((-0.395, 0.026), (-0.350, 0.088))},
    "donnie": {"seat": (0.857, 0.0), "piles": ((0.343, 0.007), (0.388, 0.070))},
}
# MEASURED, typed from my own prints (rough, seed 1987, on de06a74e). mid = the middle of his right hand's pads.
MEAS = {
    ("vince.action.push-a-bet.3", 3): {"tick": 68352, "mid": (-0.394, 0.758, 0.017), "p0": 20.1, "p0flat": 8.6, "p1": 85.1, "p1flat": 83.1},
    ("vince.action.call.3", 4): {"tick": 93720, "mid": (-0.398, 0.760, 0.019), "p0": 21.2, "p0flat": 7.8, "p1": 86.6, "p1flat": 84.4},
    ("vince.action.call.3", 5): {"tick": 93724, "mid": (-0.394, 0.758, 0.017), "p0": 20.1, "p0flat": 8.6, "p1": 85.1, "p1flat": 83.1},
}
# MEASURED, B7379: his drawn right wrist (hand_R) and pads' middle on the six drawn steps of his top up (ticks 68,312 to 68,335).
TOPUP_WRIST = [(-0.632, 0.807, 0.180), (-0.649, 0.830, 0.132), (-0.666, 0.855, 0.086), (-0.685, 0.868, 0.040), (-0.705, 0.866, -0.004), (-0.723, 0.880, -0.045)]
TOPUP_MID = [(-0.486, 0.760, 0.114), (-0.525, 0.768, 0.046), (-0.572, 0.784, -0.018), (-0.623, 0.794, -0.077), (-0.675, 0.797, -0.127), (-0.717, 0.819, -0.168)]

def qmul(a, b):
    ax, ay, az, aw = a; bx, by, bz, bw = b
    return (ax * bw + aw * bx + ay * bz - az * by, ay * bw + aw * by + az * bx - ax * bz, az * bw + aw * bz + ax * by - ay * bx, aw * bw - ax * bx - ay * by - az * bz)
def rot(q, v):
    x, y, z, w = q; vx, vy, vz = v
    tx = 2 * (y * vz - z * vy); ty = 2 * (z * vx - x * vz); tz = 2 * (x * vy - y * vx)
    return (vx + w * tx + (y * tz - z * ty), vy + w * ty + (z * tx - x * tz), vz + w * tz + (x * ty - y * tx))
def norm4(q):
    n = math.sqrt(sum(c * c for c in q)) or 1.0
    return tuple(c / n for c in q)
def add(a, b): return tuple(x + y for x, y in zip(a, b))
def sub(a, b): return tuple(x - y for x, y in zip(a, b))
def dist(a, b): return math.sqrt(sum((x - y) ** 2 for x, y in zip(a, b)))
def mm(x): return "%.1f" % (x * 1000.0)

def load(man):
    a = json.load(open("src/scenes/%s/built/arms.json" % man))
    return a
def wrist_of(a, clip, step):
    """The right wrist and the forearm's way, in the body's own frame, by the file's turns of one step."""
    ch = a["chain"]; parts = float(a.get("parts", PARTS_DEFAULT)); row = a["turns"][clip][step]
    n = len(ch["parent"]); world = [None] * n; place = [None] * n
    for i in range(n):
        q = norm4(tuple(row[i * 4 + c] / parts for c in range(4)))
        p = ch["parent"][i]
        if p < 0:
            world[i] = q; place[i] = tuple(ch["at"][i])
        else:
            world[i] = norm4(qmul(world[p], q)); place[i] = add(place[p], rot(world[p], tuple(ch["at"][i])))
    h = ch["hands"][1]
    w = add(place[h["parent"]], rot(world[h["parent"]], tuple(h["at"])))
    way = rot(world[h["parent"]], (0.0, 1.0, 0.0))
    return w, way
def yaw_of(seat):
    f = (-seat[0], -seat[1]); n = math.hypot(f[0], f[1]) or 1.0
    return math.atan2(f[0] / n, f[1] / n)
def to_room(v, seat, turn_only=False):
    th = yaw_of(seat); c, s = math.cos(th), math.sin(th)
    x = v[0] * c + v[2] * s; z = -v[0] * s + v[2] * c
    return (x, v[1], z) if turn_only else (x + seat[0], v[1], z + seat[1])
def room_wrist(a, man, clip, step):
    w, way = wrist_of(a, clip, step)
    seat = MEN[man]["seat"]
    wr = to_room(w, seat); d = to_room(way, seat, True)
    n = math.hypot(d[0], d[2])
    head = (d[0] / n, d[2] / n) if n > 1e-6 else (1.0, 0.0)
    return wr, head, n
def offset_h(mid, wr, head):
    o = sub(mid, wr)
    along = o[0] * head[0] + o[2] * head[1]
    side = o[0] * head[1] - o[2] * head[0]
    return (along, side, o[1])
def mid_h(wr, head, oh):
    along, side, up = oh
    return (wr[0] + along * head[0] + side * head[1], wr[1] + up, wr[2] + along * head[1] - side * head[0])
def gaps(mid, man):
    out = []
    for p in MEN[man]["piles"]:
        flat = math.hypot(mid[0] - p[0], mid[2] - p[1])
        out.append((dist(mid, (p[0], FELT_Y, p[1])), flat))
    return out
def fmt(v): return "(%.3f, %.3f, %.3f)" % v

text = open("src/scenes/men/pushsteps.ts").read()
FIRST = {m.group(1): int(m.group(2)) for m in re.finditer(r'"((?:vince|donnie)\.action\.[a-z-]+\.\d+)":\s*\[\[(\d+),\s*(\d+)\]', text)}
print("ARMSUM push clips read from pushsteps.ts: %d" % len(FIRST))
if len(FIRST) != 18:
    print("ARMSUM SLIP: 18 push clips were looked for"); sys.exit(1)

arms = {m: load(m) for m in MEN}
for m in MEN:
    a = arms[m]
    print("ARMSUM %s: bones %d, performances %d, top-up clip steps %s" % (m, len(a["chain"]["parent"]), len(a["turns"]), {k: len(v) for k, v in a["turns"].items() if "top-up" in k}))

# 1. The file's wrist against my MEASURED drawn wrist on the six drawn steps of Vince's top up (a reading of how far the adding-up stands off the drawn hand).
a = arms["vince"]; tu = "vince.action.top-up-his-money.1"
res = []
for s in range(6):
    wr, head, n = room_wrist(a, "vince", tu, s)
    r = sub(TOPUP_WRIST[s], wr); res.append(r)
    print("ARMSUM check wrist | top up step %d | file's wrist in the room %s | MEASURED drawn wrist %s | off %s mm (x %s, y %s, z %s) | flat off %s mm" % (s, fmt(wr), fmt(TOPUP_WRIST[s]), mm(dist(TOPUP_WRIST[s], wr)), mm(r[0]), mm(r[1]), mm(r[2]), mm(math.hypot(r[0], r[2]))))
spread = max(dist(res[i], res[j]) for i in range(6) for j in range(6))
print("ARMSUM check wrist | the six offs stand apart by %s mm at the most" % mm(spread))

# 2. The offsets from the MEASURED clips, and THE TEST.
OFF_H = {}; OFF_R = {}; ROOM = {}
for (clip, step), me in MEAS.items():
    wr, head, n = room_wrist(a, "vince", clip, step)
    ROOM[(clip, step)] = (wr, head)
    OFF_H[(clip, step)] = offset_h(me["mid"], wr, head); OFF_R[(clip, step)] = sub(me["mid"], wr)
    print("ARMSUM offset | %s step %d (tick %d) | file's wrist %s | heading (%.3f, %.3f), flat share %.3f | MEASURED mid %s | offset H along %s side %s up %s mm | offset R %s mm | length %s mm" % (clip, step, me["tick"], fmt(wr), head[0], head[1], n, fmt(me["mid"]), mm(OFF_H[(clip, step)][0]), mm(OFF_H[(clip, step)][1]), mm(OFF_H[(clip, step)][2]), ", ".join(mm(c) for c in OFF_R[(clip, step)]), mm(dist(me["mid"], wr))))
PB, C4, C5 = ("vince.action.push-a-bet.3", 3), ("vince.action.call.3", 4), ("vince.action.call.3", 5)
tests = [("T1", PB, C4), ("T2", PB, C5), ("T3", C4, PB)]
worst = 0.0
for name, src, dst in tests:
    wr, head = ROOM[dst]
    mh = mid_h(wr, head, OFF_H[src]); mr = add(wr, OFF_R[src])
    gh = gaps(mh, "vince"); gr = gaps(mr, "vince"); me = MEAS[dst]
    miss = abs(gh[0][0] - me["p0"] / 1000.0); worst = max(worst, miss)
    print("ARMSUM TEST %s | offset of %s step %d on %s step %d | H: mid %s, first pile %s mm (flat %s), second %s mm (flat %s) | MEASURED first %.1f (flat %.1f), second %.1f (flat %.1f) | H off the MEASURED first-pile gap by %s mm; mid off by %s mm | R: first pile %s mm, mid off by %s mm" % (name, src[0], src[1], dst[0], dst[1], fmt(mh), mm(gh[0][0]), mm(gh[0][1]), mm(gh[1][0]), mm(gh[1][1]), me["p0"], me["p0flat"], me["p1"], me["p1flat"], mm(miss), mm(dist(mh, me["mid"])), mm(gr[0][0]), mm(dist(mr, me["mid"]))))
ok = worst <= 0.015
print("ARMSUM TEST RESULT | the worst of T1, T2, T3 is %s mm against 15.0 mm: %s" % (mm(worst), "WITHIN: the reckoning counts as a sum" if ok else "NOT WITHIN: the ways are NOT READ"))

# 3. Every push clip of both men on its first touch step and the step after: the file's wrist, and the pads' middle reckoned with the offset of push-a-bet.3 step 3 (H).
ref_wr = ROOM[PB][0]
for man in ("vince", "donnie"):
    a = arms[man]
    for clip in sorted(k for k in FIRST if k.startswith(man)):
        steps = len(a["turns"][clip]); first = FIRST[clip]
        for s in (first, first + 1):
            if s >= steps: continue
            wr, head, n = room_wrist(a, man, clip, s)
            wf = [math.hypot(wr[0] - p[0], wr[2] - p[1]) for p in MEN[man]["piles"]]
            mh = mid_h(wr, head, OFF_H[PB]); g = gaps(mh, man)
            extra = " | wrist off push-a-bet.3 step 3's by %s mm" % mm(dist(wr, ref_wr)) if man == "vince" else " | pads by VINCE'S offset: a guess, not Donnie's hand"
            print("ARMSUM clip | %s | steps %d | first touch step %d | step %d | file's wrist %s, %s mm over the felt | wrist to first pile flat %s mm, to second flat %s mm | pads reckoned %s | pads to first pile %s mm (flat %s), to second %s mm (flat %s)%s" % (clip, steps, first, s, fmt(wr), mm(wr[1] - FELT_Y), mm(wf[0]), mm(wf[1]), fmt(mh), mm(g[0][0]), mm(g[0][1]), mm(g[1][0]), mm(g[1][1]), extra))

# 4. Each man's top-up clip, every step of the file: the wrist's flat way to his two piles (the drawn top up of the 1987 night showed steps 0 to 5 only).
for man in ("vince", "donnie"):
    a = arms[man]; clip = "%s.action.top-up-his-money.1" % man
    best = None
    for s in range(len(a["turns"][clip])):
        wr, head, n = room_wrist(a, man, clip, s)
        wf = [math.hypot(wr[0] - p[0], wr[2] - p[1]) for p in MEN[man]["piles"]]
        if best is None or wf[0] < best[1]: best = (s, wf[0])
        print("ARMSUM topup | %s step %d | file's wrist %s | wrist to first pile flat %s mm, to second flat %s mm" % (clip, s, fmt(wr), mm(wf[0]), mm(wf[1])))
    print("ARMSUM topup | %s | the file's wrist is flat-nearest his first pile on step %d: %s mm" % (clip, best[0], mm(best[1])))
print("ARMSUM done | %.2f s | max memory %.1f MB" % (time.time() - T0, resource.getrusage(resource.RUSAGE_SELF).ru_maxrss / 1024.0))
