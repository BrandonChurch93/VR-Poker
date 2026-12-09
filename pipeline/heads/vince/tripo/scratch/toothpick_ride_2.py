#!/usr/bin/env python3
"""toothpick_ride_2.py: the SEARCH of the trial "toothpick ride 2" (bars: scratch/toothpick_ride_2.bars.txt, S1 to S6).

It finds the step (three numbers on the toothpick node's translation, three on its extras.rideM.jawOpen, the same on
both tiers) by reading candidates with the rows' own code. It writes no head file: the make is scratch/toothpick_ride.py
(`make --translation --jaw`), as in the first trial, with the numbers this tool's print gives.

THE READER (S1). `gen` copies tests/faces.head.vince.test.ts of a game tree (blob f4548f5a, checked) to
tests/zz.toothpick-ride-2.search.test.ts in the same tree, untracked, removed again when a run ends. In the copy:
  * the five rows (lines 540, 585, 596, 665, 719) are not handed to vitest as tests but kept as they are written, to be
    called once a candidate; no line inside a row is changed;
  * seatOfTheStick, which the rows call to read the head file, is wrapped: the file is read once a tier and kept, and
    before each row the toothpick node's translation and rideM.jawOpen are set to the tier's standing values plus the
    candidate's step, rounded to 6 decimals as the make writes them;
  * one `it` is added at the end: the carrier that walks the candidates. It is not a test of the tree; its time limit is
    its own. No test's or row's limit in the tree is touched, and the copy never enters a commit or a gate.
A row is green on a candidate when its own expect lines do not throw.

THE LATTICE (S3), written here before the tool reads a head file. Millimetres; the step is added to pair n's standing
values. Bounds: translation's step within 8 mm a component, rideM.jawOpen's within 20 mm.
  COARSE PASS, part 1 (the closed faces, which hold no jawOpen, so only the translation's step speaks):
      translation's step x, y, z each of -8, -6, -4, -2, 0, 2, 4, 6, 8 (729 steps), rideM.jawOpen's step 0.
      Read: lines 719 and 540 on both tiers. A translation SURVIVES when 719 is green and 540's rest, scowl and sideEye
      cells are true on both tiers (540's laugh cell is read in part 2).
  COARSE PASS, part 2 (the laughs): the survivors, at most the 16 nearest to the first trial's translation step
      (-3.8, +5.8, -4.0), each with rideM.jawOpen's step x of -6, 0, 6; y of -20 to 20 by 1 (0.5 mm at jawOpen 0.50,
      where line 585's band is 0.8 mm wide); z of -20 to 20 by 5 (1,107 steps a translation).
      Read: line 585 on both tiers on every candidate; lines 596, 665 and 540 on both tiers on the candidates whose 585
      is green on both (a candidate 585 has put out is not read further; each count is printed with how many were read).
  FINER PASS (the one allowed), about the coarse pass's best: its translation and the six at 1 mm from it along x, y, z
      (those six read on the closed faces first, as part 1); rideM.jawOpen's step about the best's: x by 1.5 to 3 either
      side, y by 0.25 to 1 either side, z by 1 to 3 either side (315 steps a translation). Steps past a bound are left out.
  THE COARSE PASS'S BEST: if candidates qualify, the one S4 chooses. If none: among those with 585 green on both tiers,
      the fewest red among 596, 665, 540 on the two tiers, then the least sum of 665's open places, then the least sum
      of 596's showing places, then the shortest step; if 585 is green on both for none, the least
      |585 film - 0.10| + |585 rough - 0.10|.
  Two NAMED steps are read in full beside the lattice, for the print and for S5: pair n's (all 0) and the first
      trial's (-3.8, +5.8, -4.0; 0, -5.5, 0).
THE STAND-IN (S5), on the named steps and on every candidate that qualifies: places on the stick's skin every 1 mm
  along its middle line and 12 round it at the stick's radius, on the side turned to the eye; a place counts when its
  line to the eye meets no triangle of the head and its line away from the eye meets an upper tooth before anything
  else of the head. Eyes: the seat's (FACES_SEAT_EYE, laugh) and the front (0, 0, 1). Faces: the faces' own laugh at
  its full rise, and the laugh with jawOpen 0.50. Only triangles within 15 mm of the stick's box across and up are
  tried (the eyes stand within 2 degrees of the front). Four counts a tier; a tier's number is their sum.

  python3 toothpick_ride_2.py gen <game tree>
  python3 toothpick_ride_2.py run <game tree> <pair folder> <work dir> --part closed|laugh|fine_closed|fine_laugh|chosen
  python3 toothpick_ride_2.py print <work dir>
  python3 toothpick_ride_2.py run <game tree> <pair folder> <work dir> --part p596    (lead's B5185 (5); after laugh and fine_laugh)
  python3 toothpick_ride_2.py print596 <work dir>
  the trial "toothpick stretch ride" (bars scratch/toothpick_stretch.bars.txt; on the placed pair's folder, in this order):
  python3 toothpick_ride_2.py run <game tree> <placed pair folder> <work dir> --part st_j|st_v|st_vfine|st_pairs
  python3 toothpick_ride_2.py print_stretch <work dir>
"""
import sys, os, json, subprocess, itertools, math, glob, collections

BLOB = "f4548f5a"
NAME = "tests/zz.toothpick-ride-2.search.test.ts"
ROWS = {
    "540": "the toothpick beside F2's in each of its four cells",
    "585": "in the laugh with jawOpen at 0.50 the toothpick lies on the lower lip",
    "596": "at every tenth of the laugh's rise from 0 to 1 the toothpick's middle line passes through no tooth",
    "665": "at every tenth of the laugh's rise the toothpick's inner end is hidden from the seat",
    "719": "in his closed faces the toothpick comes out between the lips",
}
T_AXIS = [-8, -6, -4, -2, 0, 2, 4, 6, 8]
FIRST = [-3.8, 5.8, -4.0, 0.0, -5.5, 0.0]
PAIR_N = [0.0] * 6
MOST_T = 16
JX = [-6, 0, 6]
JY = list(range(-20, 21))
JZ = list(range(-20, 21, 5))
FINE_T = [(0, 0, 0), (1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1)]
FINE_JX = [-3, -1.5, 0, 1.5, 3]
FINE_JY = [-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1]
FINE_JZ = [-3, -2, -1, 0, 1, 2, 3]
T_BOUND, J_BOUND = 8.0, 20.0
SHARDS = 4

PRELUDE = r'''
// ---- toothpick_ride_2.py: the search's carrier (not a row; see the tool) ----
const __ROWS: Record<string, Record<string, () => void>> = {};
const __ROW = (tier: string, line: string) => (_name: string, fn: () => void) => { (__ROWS[tier] ??= {})[line] = fn; };
const __SEATS: Record<string, any> = {};
const __STAND: Record<string, { t: number[]; j: number[]; sl: number[]; sr: number[] }> = {};
let __CAND: number[] | null = null; // the step in millimetres: translation x, y, z, rideM.jawOpen x, y, z
const __r6 = (v: number) => Math.round(v * 1e6) / 1e6;
const __SET = (tier: string) => {
  const s = __SEATS[tier];
  if (!s) return;
  const part = s.glb.parts.get("toothpick")!;
  const st = __STAND[tier]!;
  const c = __CAND;
  part.translation = (c ? [0, 1, 2].map((k) => __r6(st.t[k]! + c[k]! / 1000)) : [...st.t]) as [number, number, number];
  (part.extras as any).rideM.jawOpen = c ? [0, 1, 2].map((k) => __r6(st.j[k]! + c[3 + k]! / 1000)) : [...st.j];
  // the trial "toothpick stretch ride": numbers 7 to 9 of a step are S, added alike to mouthStretchLeft and Right
  const s9 = c && c.length >= 9 ? c : null;
  (part.extras as any).rideM.mouthStretchLeft = s9 ? [0, 1, 2].map((k) => __r6(st.sl[k]! + s9[6 + k]! / 1000)) : [...st.sl];
  (part.extras as any).rideM.mouthStretchRight = s9 ? [0, 1, 2].map((k) => __r6(st.sr[k]! + s9[6 + k]! / 1000)) : [...st.sr];
};
const __SEAT = (tier: string, make: () => any) => {
  if (!(tier in __SEATS)) {
    const s = make();
    __SEATS[tier] = s;
    if (s) {
      const part = s.glb.parts.get("toothpick")!;
      const rm = (part.extras as any).rideM;
      __STAND[tier] = { t: [...part.translation], j: [...(rm.jawOpen as number[])], sl: [...(rm.mouthStretchLeft as number[])], sr: [...(rm.mouthStretchRight as number[])] };
    }
  }
  __SET(tier);
  return __SEATS[tier];
};
// ---- end of the carrier's first part ----

'''

CARRIER = r'''

// ---- toothpick_ride_2.py: the search's carrier, second part ----
const __hit = (o: readonly number[], d: readonly number[], P: Float32Array, a: number, b: number, c: number): number => {
  const ax = P[a * 3]!, ay = P[a * 3 + 1]!, az = P[a * 3 + 2]!;
  const e1x = P[b * 3]! - ax, e1y = P[b * 3 + 1]! - ay, e1z = P[b * 3 + 2]! - az;
  const e2x = P[c * 3]! - ax, e2y = P[c * 3 + 1]! - ay, e2z = P[c * 3 + 2]! - az;
  const hx = d[1]! * e2z - d[2]! * e2y, hy = d[2]! * e2x - d[0]! * e2z, hz = d[0]! * e2y - d[1]! * e2x;
  const det = e1x * hx + e1y * hy + e1z * hz;
  if (Math.abs(det) < 1e-18) return Infinity;
  const sx = o[0]! - ax, sy = o[1]! - ay, sz = o[2]! - az;
  const u = (sx * hx + sy * hy + sz * hz) / det;
  if (u < 0 || u > 1) return Infinity;
  const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x;
  const v = (d[0]! * qx + d[1]! * qy + d[2]! * qz) / det;
  if (v < 0 || u + v > 1) return Infinity;
  const t = (e2x * qx + e2y * qy + e2z * qz) / det;
  return t > 1e-6 ? t : Infinity;
};
// the faces' own pose, taken as the rows take it (the rows' own constant stands inside their describe)
const __POSE: OwnPose | null = (facesNames as unknown as { OWN_POSE?: Record<string, OwnPose> }).OWN_POSE?.Vince ?? null;
const __STANDIN = (tier: string): number[] => {
  const seat = __SEATS[tier];
  const eye = FACES_SEAT_EYE?.("Vince", "laugh") ?? null;
  if (!seat || !eye || !FACES_OWN_LAUGH) return [];
  __SET(tier);
  const toTheSeat = seatPicture(eye, [0, 0, 0]).toEye;
  const EYES: ((o: readonly number[]) => readonly number[])[] = [toTheSeat, () => [0, 0, 1]];
  const counts: number[] = [];
  for (const face of [FACES_OWN_LAUGH, LAUGH_AT_JAW_050]) {
    const stick = stickOf(seat.glb, face, __POSE);
    const P = posed(seat.prim, face);
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of [stick.inner, stick.outer]) {
      x0 = Math.min(x0, p[0]!); x1 = Math.max(x1, p[0]!); y0 = Math.min(y0, p[1]!); y1 = Math.max(y1, p[1]!);
    }
    x0 -= 0.015; x1 += 0.015; y0 -= 0.015; y1 += 0.015;
    const near = (tris: ArrayLike<number>): number[] => {
      const out: number[] = [];
      for (let t = 0; t < tris.length; t += 3) {
        const a = tris[t]!, b = tris[t + 1]!, c = tris[t + 2]!;
        const lx = Math.min(P[a * 3]!, P[b * 3]!, P[c * 3]!), hx = Math.max(P[a * 3]!, P[b * 3]!, P[c * 3]!);
        const ly = Math.min(P[a * 3 + 1]!, P[b * 3 + 1]!, P[c * 3 + 1]!), hy = Math.max(P[a * 3 + 1]!, P[b * 3 + 1]!, P[c * 3 + 1]!);
        if (hx < x0 || lx > x1 || hy < y0 || ly > y1) continue;
        out.push(a, b, c);
      }
      return out;
    };
    const all = near(seat.prim.indices);
    const teeth = near(seat.kinds.upperTeeth);
    const d = stick.dir;
    const size = Math.hypot(d[2]!, d[0]!);
    const u = [-d[2]! / size, 0, d[0]! / size];
    const v = [d[1]! * u[2]! - d[2]! * u[1]!, d[2]! * u[0]! - d[0]! * u[2]!, d[0]! * u[1]! - d[1]! * u[0]!];
    for (const towards of EYES) {
      let n = 0;
      for (let k = 0; k < stick.along.length; k += 2) {
        const m = stick.along[k]!;
        for (let a = 0; a < 12; a++) {
          const c = Math.cos((a * Math.PI) / 6), s = Math.sin((a * Math.PI) / 6);
          const out = [c * u[0]! + s * v[0]!, c * u[1]! + s * v[1]!, c * u[2]! + s * v[2]!];
          const o = [m[0]! + stick.radius * out[0]!, m[1]! + stick.radius * out[1]!, m[2]! + stick.radius * out[2]!];
          const e = towards(o);
          if (out[0]! * e[0]! + out[1]! * e[1]! + out[2]! * e[2]! <= 0) continue;
          let hidden = false;
          for (let t = 0; t < all.length && !hidden; t += 3) hidden = __hit(o, e, P, all[t]!, all[t + 1]!, all[t + 2]!) < Infinity;
          if (hidden) continue;
          const back = [-e[0]!, -e[1]!, -e[2]!];
          let tooth = Infinity;
          for (let t = 0; t < teeth.length; t += 3) tooth = Math.min(tooth, __hit(o, back, P, teeth[t]!, teeth[t + 1]!, teeth[t + 2]!));
          if (tooth === Infinity) continue;
          let first = Infinity;
          for (let t = 0; t < all.length && first >= tooth - 1e-9; t += 3) first = Math.min(first, __hit(o, back, P, all[t]!, all[t + 1]!, all[t + 2]!));
          if (first >= tooth - 1e-9) n++;
        }
      }
      counts.push(n);
    }
  }
  return counts;
};
describe("toothpick ride 2 search", () => {
  it("the carrier reads the candidates", () => {
    const spec = JSON.parse(readFileSync(process.env.TPR2_SPEC!, "utf8")) as { part: string; cands: { id: string; step: number[]; full?: boolean; lines?: string[]; then?: string[]; between?: number[] }[] };
    const lines: string[] = [];
    const read = (tier: string, line: string, keep: boolean) => {
      const logs: string[] = [];
      const log0 = console.log;
      console.log = (...a: unknown[]) => { logs.push(a.map(String).join(" ")); };
      let ok = true;
      let actual: unknown = null;
      try {
        __ROWS[tier]![line]!();
      } catch (e) {
        ok = false;
        const act = (e as { actual?: unknown }).actual;
        actual = act === undefined ? String(e).slice(0, 300) : act;
      } finally {
        console.log = log0;
      }
      const text = logs.join("\n");
      const out: Record<string, unknown> = { ok, read: logs.length > 0 };
      if (!ok) out.actual = actual;
      if (line === "585") out.clear = Number(/stands (-?[0-9.]+) mm clear/.exec(text)?.[1] ?? "NaN");
      if (line === "596") out.shows = [...text.matchAll(/of which (\d+) show/g)].map((m) => Number(m[1]));
      if (line === "665") out.open = [...text.matchAll(/: (\d+) of 13/g)].map((m) => Number(m[1]));
      if (line === "540" || line === "719" || keep) out.logs = keep ? logs : logs.map((l) => l.replace(/^faces: Vince's (film|rough) head, /, "").replace(/the toothpick at the faces' own pose \([^)]*\)[^:]*\):?/, "").slice(0, 400));
      return out;
    };
    const TIERS = ["rough", "film"];
    for (const cand of spec.cands) {
      __CAND = cand.step;
      const rows: Record<string, unknown> = {};
      const rec: Record<string, unknown> = { id: cand.id, step: cand.step, rows };
      const full = !!cand.full;
      if (spec.part === "lines") {
        // the trial "toothpick stretch ride": the candidate names its own lines; `then` is read where `lines` are all green
        let ok = true;
        for (const tier of TIERS) for (const line of cand.lines ?? []) {
          const r = read(tier, line, full);
          rows[`${tier}.${line}`] = r;
          ok = ok && (r.ok as boolean);
        }
        if (ok) for (const tier of TIERS) for (const line of cand.then ?? []) rows[`${tier}.${line}`] = read(tier, line, full);
        rec.standing = { film: __STAND.film, rough: __STAND.rough };
        // bars F8 (lead's B5214 (e)): between the beats, the hold whole and the pulse part way; lines 585 and 596 read by
        // their own code with that face set in place of the row's own (the two objects are put back after each read)
        const mix = (facesLive as unknown as { LAUGH_MIX_BY_MAN?: Record<string, { hold: Record<string, number>; pulse: Record<string, number> }> }).LAUGH_MIX_BY_MAN?.Vince;
        if (cand.between && mix && FACES_OWN_LAUGH) {
          const own = FACES_OWN_LAUGH as Record<string, number>;
          const jaw = LAUGH_AT_JAW_050 as Record<string, number>;
          const keepOwn = { ...own }, keepJaw = { ...jaw };
          const put = (o: Record<string, number>, f: Record<string, number>) => { for (const k of Object.keys(o)) delete o[k]; Object.assign(o, f); };
          const faces: Record<string, Record<string, number>> = {};
          for (const q of cand.between) {
            const face: Record<string, number> = {};
            for (const [n, w] of Object.entries(mix.hold)) face[n] = (face[n] ?? 0) + w;
            for (const [n, w] of Object.entries(mix.pulse)) face[n] = (face[n] ?? 0) + w * q;
            faces[String(q)] = face;
            put(own, face); put(jaw, face);
            try {
              for (const tier of TIERS) {
                rows[`${tier}.b585@${q}`] = read(tier, "585", true);
                rows[`${tier}.b596@${q}`] = read(tier, "596", true);
              }
            } finally {
              put(own, keepOwn); put(jaw, keepJaw);
            }
          }
          rec.betweenFaces = faces;
        }
      } else if (spec.part === "closed") {
        for (const tier of TIERS) for (const line of ["719", "540"]) rows[`${tier}.${line}`] = read(tier, line, full);
      } else {
        let ok = true;
        for (const tier of TIERS) {
          const r = read(tier, "585", full);
          rows[`${tier}.585`] = r;
          ok = ok && (r.ok as boolean);
        }
        const only596 = spec.part === "p596"; // lead's B5185 (5): line 596 read where 585 is not green; nothing else
        if (ok || full || only596) {
          let all = ok;
          for (const tier of TIERS) for (const line of full ? ["596", "665", "540", "719"] : only596 ? ["596"] : ["596", "665", "540"]) {
            const r = read(tier, line, full);
            rows[`${tier}.${line}`] = r;
            if (line !== "540" && line !== "719") all = all && (r.ok as boolean);
          }
          if ((all || full) && !only596) rec.standIn = { film: __STANDIN("film"), rough: __STANDIN("rough") };
        }
      }
      lines.push(JSON.stringify(rec));
    }
    __CAND = null;
    writeFileSync(process.env.TPR2_OUT!, lines.join("\n") + "\n");
    expect(lines.length).toBe(spec.cands.length);
  }, 6 * 3600 * 1000);
});
'''


def sh(cmd, cwd=None, env=None):
    return subprocess.run(cmd, cwd=cwd, env=env, capture_output=True, text=True)


def gen(tree):
    src_path = os.path.join(tree, "tests/faces.head.vince.test.ts")
    blob = sh(["git", "hash-object", src_path]).stdout.strip()
    if not blob.startswith(BLOB):
        sys.exit(f"the tree's tests/faces.head.vince.test.ts is blob {blob[:8]}, not {BLOB}: nothing written")
    src = open(src_path, encoding="utf8").read()

    def once(old, new, text):
        if text.count(old) != 1:
            sys.exit(f"expected exactly one of: {old[:80]!r}, found {text.count(old)}: nothing written")
        return text.replace(old, new)

    src = once('import { existsSync, readFileSync } from "node:fs";', 'import { existsSync, readFileSync, writeFileSync } from "node:fs";', src)
    first = 'for (const tier of ["film", "rough"] as const) {\n  const file = `${DIR}/vince-head.${tier}.glb`;\n  describe(`Vince\'s ${tier} head, as shipped (${file})`, () => {'
    src = once(first, PRELUDE + first, src)
    for line, name in ROWS.items():
        src = once('    it.skipIf(!there)("' + name, '    __ROW(tier, "' + line + '")("' + name, src)
    src = once("    const seatOfTheStick = () => {", "    const seatOfTheStick = () => __SEAT(tier, seatOfTheStick0);\n    const seatOfTheStick0 = () => {", src)
    src += CARRIER
    out = os.path.join(tree, NAME)
    open(out, "w", encoding="utf8").write(src)
    return out


def load(work, part):
    recs = []
    for p in sorted(glob.glob(os.path.join(work, f"{part}.out.*.jsonl"))):
        recs += [json.loads(l) for l in open(p) if l.strip()]
    # the carrier writes id, step and rows only: a candidate's V and its V's id are taken back from the part's own spec
    said = {c["id"]: c for p in sorted(glob.glob(os.path.join(work, f"{part}.spec.*.json"))) for c in json.load(open(p))["cands"]}
    for r in recs:
        for k in ("v", "vid"):
            if k in said.get(r["id"], {}):
                r.setdefault(k, said[r["id"]][k])
    return recs


def cells_540(r):
    """540's cells as the row's own code laid them: all true when the row is green, else the row's own object."""
    if r["ok"]:
        return {k: True for k in ("laugh", "rest", "scowl", "sideEye")}
    a = r.get("actual")
    if not isinstance(a, dict):
        return None
    return {k: (isinstance(v, dict) and all(v.values())) for k, v in a.items()}


def closed_ok(rec):
    for tier in ("film", "rough"):
        if not rec["rows"][f"{tier}.719"]["ok"]:
            return False
        c = cells_540(rec["rows"][f"{tier}.540"])
        if c is None or not all(c.get(k) for k in ("rest", "scowl", "sideEye")):
            return False
    return True


def laugh_state(rec):
    """(585 green on both, then the reds among 596, 665, 540's laugh cell on two tiers, 665's sum, 596's sum)."""
    rows = rec["rows"]
    ok585 = all(rows[f"{t}.585"]["ok"] for t in ("film", "rough"))
    if not ok585 or "film.596" not in rows:
        return ok585, None
    red, open_sum, show_sum = 0, 0, 0
    for t in ("film", "rough"):
        red += 0 if rows[f"{t}.596"]["ok"] else 1
        red += 0 if rows[f"{t}.665"]["ok"] else 1
        c = cells_540(rows[f"{t}.540"])
        red += 0 if (c and c.get("laugh")) else 1
        open_sum += sum(rows[f"{t}.665"].get("open") or [99])
        show_sum += sum(rows[f"{t}.596"].get("shows") or [99])
    return ok585, (red, open_sum, show_sum)


def length(step):
    return math.sqrt(sum(v * v for v in step))


def key_t(step):
    return tuple(round(v, 3) for v in step[:3])


def stand_in_speaks(named):
    n = named.get("pair_n", {}).get("standIn"); f = named.get("first_trial", {}).get("standIn")
    if not n or not f or not n["film"] or not f["film"]:
        return False
    return sum(n["film"]) < sum(f["film"])


def choose(quals, speaks):
    def k(rec):
        si = rec.get("standIn") or {"film": [999], "rough": [999]}
        first = (sum(si["film"]), sum(si["rough"])) if speaks else (0, 0)
        return (first, abs(rec["rows"]["film.585"]["clear"] - 0.10), length(rec["step"]), rec["step"])
    return sorted(quals, key=k)[0] if quals else None


def best_of(recs, speaks):
    quals = [r for r in recs if laugh_state(r)[1] is not None and laugh_state(r)[1][0] == 0 and not r["id"].startswith("named")]
    if quals:
        return choose(quals, speaks), quals
    some = [r for r in recs if laugh_state(r)[1] is not None and not r["id"].startswith("named")]
    if some:
        return sorted(some, key=lambda r: (laugh_state(r)[1], length(r["step"]), r["step"]))[0], []
    lat = [r for r in recs if not r["id"].startswith("named")]
    if not lat:
        return None, []
    return sorted(lat, key=lambda r: (abs(r["rows"]["film.585"]["clear"] - 0.10) + abs(r["rows"]["rough.585"]["clear"] - 0.10), length(r["step"]), r["step"]))[0], []


def named_of(recs):
    return {r["id"].split(":")[1]: r for r in recs if r["id"].startswith("named")}


def candidates(work, part):
    if part == "closed":
        return [{"id": f"c{i}", "step": [x, y, z, 0, 0, 0]} for i, (x, y, z) in enumerate(itertools.product(T_AXIS, T_AXIS, T_AXIS))]
    if part == "laugh":
        surv = [r["step"][:3] for r in load(work, "closed") if closed_ok(r)]
        surv.sort(key=lambda t: (math.dist(t, FIRST[:3]), t))
        surv = surv[:MOST_T]
        out = [{"id": "named:pair_n", "step": PAIR_N, "full": True}, {"id": "named:first_trial", "step": FIRST, "full": True}]
        n = 0
        for t in surv:
            for jx, jy, jz in itertools.product(JX, JY, JZ):
                out.append({"id": f"l{n}", "step": [*t, jx, jy, jz]}); n += 1
        return out
    if part == "p596":
        # lead's B5185 (5): the same lattice (both passes as they were read), the candidates where 585 is not green on both tiers
        rows = [r for r in load(work, "laugh") + load(work, "fine_laugh") if not r["id"].startswith("named:")]
        return [{"id": r["id"], "step": r["step"]} for r in rows if not (r["rows"]["film.585"]["ok"] and r["rows"]["rough.585"]["ok"])]
    if part.startswith("st_"):
        return st_candidates(work, part)
    coarse = load(work, "laugh")
    best, _ = best_of(coarse, stand_in_speaks(named_of(coarse)))
    if best is None:
        sys.exit("the coarse pass read no candidate of the lattice (no translation survived the closed faces): no finer pass")
    b = best["step"]
    ts = [[round(b[0] + dx, 3), round(b[1] + dy, 3), round(b[2] + dz, 3)] for dx, dy, dz in FINE_T]
    ts = [t for t in ts if all(abs(v) <= T_BOUND + 1e-9 for v in t)]
    if part == "fine_closed":
        return [{"id": f"fc{i}", "step": [*t, 0, 0, 0]} for i, t in enumerate(ts[1:])]
    if part == "fine_laugh":
        ok_t = {key_t(b)} | {key_t(r["step"]) for r in load(work, "fine_closed") if closed_ok(r)}
        out, n = [], 0
        for t in ts:
            if key_t(t) not in ok_t:
                continue
            for dx, dy, dz in itertools.product(FINE_JX, FINE_JY, FINE_JZ):
                j = [round(b[3] + dx, 3), round(b[4] + dy, 3), round(b[5] + dz, 3)]
                if any(abs(v) > J_BOUND + 1e-9 for v in j):
                    continue
                out.append({"id": f"f{n}", "step": [*t, *j]}); n += 1
        return out
    if part == "chosen":
        allr = coarse + load(work, "fine_laugh")
        _, quals = best_of(allr, stand_in_speaks(named_of(coarse)))
        pick = choose(quals, stand_in_speaks(named_of(coarse)))
        if pick is None:
            sys.exit("no candidate qualifies: nothing to read again (S6)")
        return [{"id": "chosen", "step": pick["step"], "full": True}]
    sys.exit("unknown part")


def run(tree, pair, work, part):
    os.makedirs(work, exist_ok=True)
    for p in glob.glob(os.path.join(work, f"{part}.out.*.jsonl")) + glob.glob(os.path.join(work, f"{part}.spec.*.json")):
        os.remove(p)
    cands = candidates(work, part)
    spec_part = "closed" if part in ("closed", "fine_closed") else "p596" if part == "p596" else "lines" if part.startswith("st_") else "laugh"
    before = sh(["git", "status", "--porcelain"], cwd=tree).stdout
    out = gen(tree)
    procs = []
    try:
        n = min(SHARDS, max(1, len(cands)))
        for s in range(n):
            mine = cands[s::n]
            spec = os.path.join(work, f"{part}.spec.{s}.json")
            json.dump({"part": spec_part, "cands": mine}, open(spec, "w"))
            env = dict(os.environ, NO_COLOR="1", VINCE_HEAD_DIR=os.path.abspath(pair), TPR2_SPEC=spec, TPR2_OUT=os.path.join(work, f"{part}.out.{s}.jsonl"))
            log = open(os.path.join(work, f"{part}.log.{s}.txt"), "w")
            procs.append(subprocess.Popen(["npx", "vitest", "run", NAME, "-t", "the carrier reads the candidates"], cwd=tree, env=env, stdout=log, stderr=subprocess.STDOUT))
        codes = [p.wait() for p in procs]
    finally:
        for p in procs:
            if p.poll() is None:
                p.kill()
        os.remove(out)
    after = sh(["git", "status", "--porcelain"], cwd=tree).stdout
    got = len(load(work, part))
    print(f"{part}: {len(cands)} candidates in {len(procs)} shards, exit codes {codes}, {got} read; the tree's status is {'as before' if before == after else 'NOT AS BEFORE'}")
    if got != len(cands) or any(codes):
        sys.exit(1)


def fmt(step):
    return "translation (" + ", ".join(f"{v:+.2f}" for v in step[:3]) + ") mm, rideM.jawOpen (" + ", ".join(f"{v:+.2f}" for v in step[3:]) + ") mm"


def say_rows(rec, out):
    rows = rec["rows"]
    for t in ("film", "rough"):
        bits = []
        for line in ("540", "585", "596", "665", "719"):
            r = rows.get(f"{t}.{line}")
            if r is None:
                bits.append(f"{line} not read"); continue
            s = f"{line} {'green' if r['ok'] else 'RED'}"
            if line == "585": s += f" ({r['clear']:+.2f} mm)"
            if line == "596": s += f" (showing by tenth, upper then lower row: {r.get('shows')})"
            if line == "665": s += f" (open of 13 by tenth {r.get('open')})"
            if line == "540": s += f" (cells {cells_540(r)})"
            bits.append(s)
        out.append(f"      {t}: " + "; ".join(bits))
    if rec.get("standIn"):
        si = rec["standIn"]
        out.append(f"      stand-in (own laugh seat, own laugh front, jaw 0.50 seat, jaw 0.50 front): film {si['film']} sum {sum(si['film'])}; rough {si['rough']} sum {sum(si['rough'])}")


def count_rows(recs, lines, out, lead):
    for t in ("film", "rough"):
        for line in lines:
            rd = [r["rows"][f"{t}.{line}"] for r in recs if f"{t}.{line}" in r["rows"]]
            out.append(f"{lead}{t} line {line}: read on {len(rd)}, green on {sum(1 for r in rd if r['ok'])}")


def print_(work):
    out = []
    closed = load(work, "closed"); coarse = load(work, "laugh"); fc = load(work, "fine_closed"); fine = load(work, "fine_laugh"); chosen = load(work, "chosen")
    named = named_of(coarse); speaks = stand_in_speaks(named)
    out.append("toothpick ride 2: THE SEARCH'S PRINT (toothpick_ride_2.py print). Steps in millimetres, added to pair n's standing values.")
    out.append(f"COARSE PASS, part 1 (closed faces): {len(closed)} translation steps read.")
    count_rows(closed, ("719", "540"), out, "    ")
    surv = [r for r in closed if closed_ok(r)]
    out.append(f"    survive (719 green and 540's rest, scowl, sideEye true on both tiers): {len(surv)}")
    for r in sorted(surv, key=lambda r: (math.dist(r['step'][:3], FIRST[:3]), r['step']))[:MOST_T]:
        out.append(f"      carried to part 2: ({r['step'][0]:+d}, {r['step'][1]:+d}, {r['step'][2]:+d})")
    lat = [r for r in coarse if not r["id"].startswith("named")]
    out.append(f"COARSE PASS, part 2 (laughs): {len(lat)} candidates read.")
    count_rows(lat, ("585", "596", "665", "540"), out, "    ")
    out.append(f"    585 green on both tiers: {sum(1 for r in lat if laugh_state(r)[0])}")
    _, q1 = best_of(coarse, speaks)
    out.append(f"    QUALIFY (all five rows green on both tiers): {len(q1)}")
    out.append("NAMED STEPS, read in full:")
    for k in ("pair_n", "first_trial"):
        if k in named:
            out.append(f"    {k}: {fmt(named[k]['step'])}"); say_rows(named[k], out)
    out.append(f"THE STAND-IN (S5): {'parts pair n from the first trial on film; (i) of S4 is used' if speaks else 'does NOT part pair n from the first trial on film; (i) of S4 is left out'}")
    best, _ = best_of(coarse, speaks)
    if best:
        out.append(f"THE COARSE PASS'S BEST: {fmt(best['step'])}"); say_rows(best, out)
    out.append(f"FINER PASS: {len(fc)} neighbouring translations read on the closed faces, {sum(1 for r in fc if closed_ok(r))} survive; {len(fine)} candidates read.")
    count_rows(fine, ("585", "596", "665", "540"), out, "    ")
    _, q2 = best_of(fine, speaks)
    out.append(f"    QUALIFY: {len(q2)}")
    _, quals = best_of(coarse + fine, speaks)
    pick = choose(quals, speaks)
    if pick is None:
        out.append("NO CANDIDATE QUALIFIES (S6): NOTHING IS MADE.")
        b2, _ = best_of(coarse + fine, speaks)
        if b2:
            out.append(f"    the candidate nearest by the tool's order: {fmt(b2['step'])}"); say_rows(b2, out)
    else:
        out.append(f"QUALIFY in both passes: {len(quals)}. THE CHOSEN STEP (S4): {fmt(pick['step'])}")
        say_rows(pick, out)
        s = pick["step"]
        out.append("    for the make (metres, added to each tier's standing values): translation step [" + ", ".join(f"{v / 1000:+.6f}" for v in s[:3]) + "], rideM.jawOpen step [" + ", ".join(f"{v / 1000:+.6f}" for v in s[3:]) + "]")
        if chosen:
            out.append("    the chosen step read again in full, the rows' own lines:")
            say_rows(chosen[0], out)
            green = all(r["ok"] for r in chosen[0]["rows"].values()) and len(chosen[0]["rows"]) == 10
            out.append(f"    all five rows green on both tiers in that read: {'yes' if green else 'NO'}")
            for k, r in chosen[0]["rows"].items():
                for l in r.get("logs", []):
                    out.append("        " + l[:1500])
    print("\n".join(out))


# ---- the trial "toothpick stretch ride" (bars: scratch/toothpick_stretch.bars.txt, F1 to F7) ----
ST_TWO = [(-4, 6, -4), (-6, 6, -4)]
ST_VX = list(range(-18, 19, 6))
ST_VY = [k * 1.5 for k in range(-16, 17)]
ST_VZ = list(range(-24, 25, 3))
ST_FINE = ([-4, -2, 0, 2, 4], [-1.0, -0.5, 0, 0.5, 1.0], [-2, -1, 0, 1, 2])
ST_BOUND, ST_MOST_V, ST_PAIRS_A_V = 20.0, 60, 3
ALL5 = ["540", "585", "596", "665", "719"]
ST_BETWEEN = [0.25, 0.5, 0.75]


def st_passes_f7(rec):
    """F7 as the lead's B5214 narrows it: 585 and 596 green on both tiers and nothing F1 read green turned red."""
    rows = rec["rows"]
    return all(rows[f"{t}.{l}"]["ok"] for t in ("film", "rough") for l in ("585", "596")) and closed_ok(rec)


def st_between(rec):
    """F8: by tier and face, (585's own row green, its number, 596's showing crossings at the row's last tenth)."""
    out = {}
    for t in ("film", "rough"):
        for q in ST_BETWEEN:
            a = rec["rows"].get(f"{t}.b585@{q:g}"); b = rec["rows"].get(f"{t}.b596@{q:g}")
            if a is None or b is None:
                return None
            sh = b.get("shows") or []
            out[(t, q)] = (a["ok"], a.get("clear"), sum(sh[-2:]) if len(sh) >= 2 else None)
    return out


def st_between_red(rec):
    b = st_between(rec)
    return b is None or any((not ok) or n != 0 for ok, _, n in b.values())


def st_214(work):
    rows = [r for r in load(work, "laugh") + load(work, "fine_laugh") if not r["id"].startswith("named:")]
    return [r for r in rows if r["rows"]["film.585"]["ok"] and r["rows"]["rough.585"]["ok"]]


def st_j_holds(rec):
    return all(rec["rows"][f"{t}.585"]["ok"] for t in ("film", "rough")) and closed_ok(rec)


def st_v_key(rec):
    """F5 without its first line, on a V's read: reds among 665 and 540, 665's open sum, the shortest V."""
    rows = rec["rows"]
    red = sum(0 if rows[f"{t}.{l}"]["ok"] else 1 for t in ("film", "rough") for l in ("665", "540"))
    opens = sum(sum(rows[f"{t}.665"].get("open") or [99]) for t in ("film", "rough"))
    return (red, opens, length(rec["v"]), rec["v"])


def st_v_green(work, parts=("st_v", "st_vfine")):
    recs = [r for p in parts for r in load(work, p)]
    return [r for r in recs if key_t(r["step"]) in ST_TWO and r["rows"]["film.596"]["ok"] and r["rows"]["rough.596"]["ok"]]


def st_candidates(work, part):
    if part == "st_j":  # F1
        return [{"id": "j" + r["id"], "step": r["step"][:6] + [0, 0, 0], "lines": ["585", "719", "540"]} for r in st_214(work)]
    if part == "st_v":  # F2
        ts = sorted({key_t(r["step"]) for r in st_214(work)})
        out = []
        for t in ts:
            for vx, vy, vz in itertools.product(ST_VX, ST_VY, ST_VZ):
                out.append({"id": f"v{len(out)}", "step": [*t, 0, 0, 0, vx / 0.9, vy / 0.9, vz / 0.9], "v": [vx, vy, vz], "lines": ["596"], "then": ["665", "540"]})
        return out
    if part == "st_vfine":  # F3
        green = st_v_green(work, ("st_v",))
        if not green:
            sys.exit("F2 found no V with 596 green on both tiers at one of the two T: no finer pass (bars F3)")
        b = sorted(green, key=st_v_key)[0]
        out = []
        for dx, dy, dz in itertools.product(*ST_FINE):
            if (dx, dy, dz) == (0, 0, 0):
                continue
            v = [b["v"][0] + dx, b["v"][1] + dy, b["v"][2] + dz]
            out.append({"id": f"w{len(out)}", "step": [*key_t(b["step"]), 0, 0, 0, v[0] / 0.9, v[1] / 0.9, v[2] / 0.9], "v": v, "lines": ["596"], "then": ["665", "540"]})
        return out
    if part == "st_pairs":  # F4
        vs = sorted(st_v_green(work), key=st_v_key)[:ST_MOST_V]
        js = [r for r in load(work, "st_j") if st_j_holds(r)]
        out = [{"id": "named:placed", "step": [0] * 9, "lines": ALL5, "between": ST_BETWEEN}]
        for v in vs:
            t = key_t(v["step"])
            pairs = []
            for j in js:
                if key_t(j["step"]) != t:
                    continue
                J = j["step"][3:6]
                S = [round((v["v"][k] - 0.36 * J[k]) / 0.9, 3) for k in range(3)]
                if max(abs(x) for x in S) <= ST_BOUND:
                    pairs.append((length(S), length(J), J, S))
            for _, _, J, S in sorted(pairs)[:ST_PAIRS_A_V]:
                out.append({"id": f"p{len(out)}", "step": [*t, *J, *S], "v": v["v"], "vid": v["id"], "lines": ALL5, "between": ST_BETWEEN})
        if len(out) == 1:
            sys.exit("no pair stands (no V with 596 green on both tiers at one of the two T, or no J that holds within S's bound): nothing to read (bars F4, F7)")
        return out
    sys.exit("unknown part " + part)


def st_fmt(step):
    f = lambda v: "(" + ", ".join(f"{x:+.3f}".rstrip("0").rstrip(".") if x else "0" for x in v) + ")"
    return f"T {f(step[:3])} J {f(step[3:6])}" + (f" S {f(step[6:9])}" if len(step) >= 9 else "") + " mm"


def st_pair_key(rec):
    rows = rec["rows"]
    qual = all(rows[f"{t}.{l}"]["ok"] for t in ("film", "rough") for l in ALL5)
    red = sum(0 if rows[f"{t}.{l}"]["ok"] else 1 for t in ("film", "rough") for l in ("665", "540", "719"))
    opens = sum(sum(rows[f"{t}.665"].get("open") or [99]) for t in ("film", "rough"))
    return (not qual, red, opens, abs(rows["film.585"]["clear"] - 0.10), length(rec["step"][6:9]), length(rec["step"][3:6]), rec["step"])


def st_laugh_cell(row):
    for l in row.get("logs") or []:
        if l.startswith("laugh:"):
            return l[l.index("the toothpick's thickness"):] if "the toothpick's thickness" in l else l
    return "not said"


def print_stretch(work):
    P = print
    old = {("j" + r["id"]): r for r in st_214(work)}
    js = load(work, "st_j"); vs = load(work, "st_v"); vf = load(work, "st_vfine"); ps_all = load(work, "st_pairs")
    ps = [r for r in ps_all if not r["id"].startswith("named:")]
    placed = [r for r in ps_all if r["id"].startswith("named:")]

    def say_between(rec, lead):
        b = st_between(rec)
        if b is None:
            P(f"{lead}between the beats: NOT READ"); return
        for t in ("film", "rough"):
            P(f"{lead}{t}, the hold whole and the pulse at " + "; ".join(f"{q:g}: 585's measure {'green' if b[(t, q)][0] else 'RED'} ({b[(t, q)][1]:+.2f} mm), 596's showing crossings {b[(t, q)][2]}" for q in ST_BETWEEN))
    P('toothpick stretch ride: THE FORECAST\'S PRINT (toothpick_ride_2.py print_stretch; bars scratch/toothpick_stretch.bars.txt F1 to F7).')
    P("Steps in millimetres, added to the placed files' standing values. T the translation, J rideM.jawOpen, S added alike to rideM.mouthStretchLeft and Right, V = 0.36 J + 0.90 S.")
    for r in js[:1]:
        for t in ("film", "rough"):
            st = r["standing"][t]
            P(f"    standing, {t}: translation {st['t']}, rideM.jawOpen {st['j']}, mouthStretchLeft {st['sl']}, mouthStretchRight {st['sr']} (metres)")
    P(f"F1  THE 214 ON THE PLACED FILES: {len(js)} read (S 0).")
    for t in ("film", "rough"):
        c540 = [cells_540(r["rows"][f"{t}.540"]) for r in js]
        P(f"    {t}: 585 green on {sum(r['rows'][f'{t}.585']['ok'] for r in js)}; 719 green on {sum(r['rows'][f'{t}.719']['ok'] for r in js)}; 540's rest, scowl and sideEye cells true on {sum(1 for c in c540 if c and all(c.get(k) for k in ('rest', 'scowl', 'sideEye')))}; 540's laugh cell true on {sum(1 for c in c540 if c and c.get('laugh'))}")
        d = [abs(r["rows"][f"{t}.585"]["clear"] - old[r["id"]]["rows"][f"{t}.585"]["clear"]) for r in js if r["id"] in old]
        P(f"    {t}: line 585's number against pair n's on the same step: the same on {sum(1 for x in d if x < 0.005)} of {len(d)}, the greatest difference {max(d) if d else 0:.2f} mm")
    hold = [r for r in js if st_j_holds(r)]
    byt = collections.Counter(key_t(r["step"]) for r in hold)
    P(f"    J that HOLD (585 green, 719 green, 540's three closed cells true, both tiers): {len(hold)} of {len(js)}; by T: " + ", ".join(f"{t}: {n}" for t, n in sorted(byt.items())) + f"; at one of the two T: {sum(n for t, n in byt.items() if t in ST_TWO)}")
    for name, recs in (("F2  THE LATTICE OF V", vs), ("F3  THE FINER PASS", vf)):
        P(f"{name}: {len(recs)} read.")
        for t in sorted({key_t(r["step"]) for r in recs}):
            sel = [r for r in recs if key_t(r["step"]) == t]
            g = lambda r, tier: r["rows"][f"{tier}.596"]["ok"]
            both = [r for r in sel if g(r, "film") and g(r, "rough")]
            P(f"    T {t}{' (one of the two)' if t in ST_TWO else ' (not one of the two; not made)'}: {len(sel)} V; 596 green on film {sum(g(r, 'film') for r in sel)}, on rough {sum(g(r, 'rough') for r in sel)}, on both {len(both)}")
            if both:
                for i, n in enumerate(("x", "y", "z")):
                    P(f"        on those {len(both)}: V {n} from {min(r['v'][i] for r in both):+g} to {max(r['v'][i] for r in both):+g}")
                for tier in ("film", "rough"):
                    c540 = [cells_540(r["rows"][f"{tier}.540"]) for r in both]
                    P(f"        {tier}: 665 green on {sum(r['rows'][f'{tier}.665']['ok'] for r in both)}; 665's places open at the top (tenth 1.0) 0 of 13 on {sum(1 for r in both if (r['rows'][f'{tier}.665'].get('open') or [9])[-1] == 0)}; 540's laugh cell true on {sum(1 for c in c540 if c and c.get('laugh'))}; 540 green on {sum(r['rows'][f'{tier}.540']['ok'] for r in both)}")
                P(f"        665 green on both tiers and 540's laugh cell true on both: {sum(1 for r in both if all(r['rows'][f'{x}.665']['ok'] and (cells_540(r['rows'][f'{x}.540']) or {}).get('laugh') for x in ('film', 'rough')))}")
                P("        the five first by the order (fewest red among 665 and 540, least sum of 665's open places, shortest V):")
                for r in sorted(both, key=st_v_key)[:5]:
                    P(f"          V ({r['v'][0]:+g}, {r['v'][1]:+g}, {r['v'][2]:+g}):")
                    for tier in ("film", "rough"):
                        P(f"            {tier}: 665 open of 13 by tenth {r['rows'][f'{tier}.665'].get('open')}; 540 {'green' if r['rows'][f'{tier}.540']['ok'] else 'red'}, laugh cell: {st_laugh_cell(r['rows'][f'{tier}.540'])}")
            else:
                def shows(r, tier):
                    a = r["rows"][f"{tier}.596"].get("actual")
                    return sum(v["upperTeeth"] + v["lowerTeeth"] for v in a.values()) if isinstance(a, dict) else 0
                best = sorted(sel, key=lambda r: (shows(r, "film") + shows(r, "rough"), length(r["v"]), r["v"]))[:3]
                P("        none on both. The three with the fewest crossings at a showing place, the two tiers together: " + "; ".join(f"V ({r['v'][0]:+g}, {r['v'][1]:+g}, {r['v'][2]:+g}) film {shows(r, 'film')} rough {shows(r, 'rough')}" for r in best))
    P(f"F4  THE PAIRS read whole: {len(ps)}.")
    fore = [r for r in ps if all(r["rows"][f"{t}.{l}"]["ok"] for t in ("film", "rough") for l in ("585", "596"))]
    qual = [r for r in ps if all(r["rows"][f"{t}.{l}"]["ok"] for t in ("film", "rough") for l in ALL5)]
    if ps:
        count_rows(ps, ALL5, out := [], "    ")
        for l in out: P(l)
        vmap = {r["id"]: r for r in vs + vf}
        diff = 0
        for r in ps:
            v = vmap[r["vid"]]
            for t in ("film", "rough"):
                same = r["rows"][f"{t}.596"]["ok"] == v["rows"][f"{t}.596"]["ok"] and r["rows"][f"{t}.665"].get("open") == v["rows"][f"{t}.665"].get("open") and (cells_540(r["rows"][f"{t}.540"]) or {}).get("laugh") == (cells_540(v["rows"][f"{t}.540"]) or {}).get("laugh")
                diff += 0 if same else 1
        P(f"    a pair's whole read against its V's read (596 green or red, 665's open places by tenth, 540's laugh cell), a tier a time: {2 * len(ps) - diff} of {2 * len(ps)} the same" + ("" if diff == 0 else "; NOT THE SAME ON " + str(diff) + ": V's reads are not relied on"))
    P(f"    pairs that FORECAST 596 (585 and 596 green on both tiers): {len(fore)}; pairs that QUALIFY (all five lines green on both tiers): {len(qual)}")
    passing = [r for r in ps if st_passes_f7(r)]
    P(f"F7  AS THE LEAD'S B5214 NARROWS IT (585 and 596 green on both tiers; 719 green and 540's rest, scowl and sideEye cells true on both): {len(passing)} pairs pass.")
    P(f"F8  BETWEEN THE BEATS (the hold whole, the pulse at 0.25, 0.5, 0.75; line 585's own row on that face, line 596's own row's last tenth on that face):")
    for r in placed:
        P("    the placed pair as it stands (for the side):")
        say_rows(r, out := [])
        for l in out: P(l)
        say_between(r, "      ")
        for q, f in (r.get("betweenFaces") or {}).items():
            P(f"      the face at the pulse's {q}: " + ", ".join(f"{n} {w:.3f}".rstrip("0").rstrip(".") for n, w in sorted(f.items()) if w))
    P(f"    of the {len(passing)} pairs that pass F7: F8 green on {sum(1 for r in passing if not st_between_red(r))}; of all {len(ps)} pairs read: F8 green on {sum(1 for r in ps if not st_between_red(r))}")
    if passing:
        ch = sorted(passing, key=st_pair_key)[0]
        P(f"F5  THE CHOSEN PAIR ({'it qualifies' if ch in qual else 'it does NOT qualify'}): {st_fmt(ch['step'])}; its V ({', '.join(f'{x:+g}' for x in ch['v'])})")
        say_rows(ch, out := [])
        for l in out: P(l)
        for t in ("film", "rough"):
            P(f"      {t}: 665 open of 13 by tenth {ch['rows'][f'{t}.665'].get('open')}; 596 showing by tenth {ch['rows'][f'{t}.596'].get('shows')}; 540's laugh cell: {st_laugh_cell(ch['rows'][f'{t}.540'])}")
            st = ch["standing"][t]
            w = lambda a, k0: [round(a[k] + ch["step"][k0 + k] / 1000, 6) for k in range(3)]
            P(f"      {t}, as the make would write it (metres): translation {w(st['t'], 0)}, rideM.jawOpen {w(st['j'], 3)}, mouthStretchLeft {w(st['sl'], 6)}, mouthStretchRight {w(st['sr'], 6)}")
        say_between(ch, "      F8, the chosen pair: ")
        if st_between_red(ch):
            P("RESULT BY THE BARS: F8 IS RED ON THE CHOSEN PAIR. NOTHING IS MADE. The trial \"toothpick stretch ride\" is CLOSED UNMADE by name; lines 540, 585, 596, 665 and 719 stay NOT MET by name.")
            others = [r for r in sorted(passing, key=st_pair_key) if not st_between_red(r)]
            if others:
                P(f"    for the lead (the bars do not let me take it): the first pair by F5's order that passes F7 with F8 green: {st_fmt(others[0]['step'])}")
        else:
            red = [f"{t} {l}" for t in ("film", "rough") for l in ("665", "540") if not ch["rows"][f"{t}.{l}"]["ok"]]
            P("RESULT BY THE BARS: A PAIR PASSES F7 AND F8. The chosen pair is to be made (T0 to T7 then read on the made files)." + (" Red on it today and NOT MET by name on the made file: " + ", ".join(red) + "." if red else " All five lines are green on it on both tiers."))
    else:
        P("RESULT BY THE BARS: F7. NO PAIR PASSES. NOTHING IS MADE. The trial \"toothpick stretch ride\" is CLOSED UNMADE by name; lines 540, 585, 596, 665 and 719 stay NOT MET by name.")


def print596(work):
    """Lead's B5185 (5): can line 596 be met at all by the two entries? Every candidate of both passes, 596 by tier."""
    old = [r for r in load(work, "laugh") + load(work, "fine_laugh") if not r["id"].startswith("named:")]
    new = {r["id"]: r for r in load(work, "p596")}
    P = print
    ok = lambda r, k: r["rows"].get(k, {}).get("ok") is True
    recs = []
    for r in old:
        g585 = ok(r, "film.585") and ok(r, "rough.585")
        src = r if "film.596" in r["rows"] else new.get(r["id"])
        recs.append({"id": r["id"], "step": r["step"], "g585": g585, "f585": ok(r, "film.585"), "r585": ok(r, "rough.585"), "clear": {t: r["rows"][t + ".585"].get("clear") for t in ("film", "rough")},
                     "src": src, "again": (r["id"] in new) and ("film.596" in r["rows"])})
    P("toothpick_ride_2: LINE 596 OVER THE WHOLE LATTICE (lead's B5185 (5)). No build, no draw. The rows' own code on pair n.")
    P(f"candidates of both passes: {len(recs)} (coarse {sum(1 for r in recs if r['id'].startswith('l'))}, finer {sum(1 for r in recs if r['id'].startswith('f'))});"
      f" 585 green on both tiers: {sum(r['g585'] for r in recs)} (596 read in the search); 585 not green on both: {sum(not r['g585'] for r in recs)} (596 read now: {len(new)})")
    P(f"596 not read at all: {sum(r['src'] is None for r in recs)}")
    recs = [r for r in recs if r["src"] is not None]
    def g(r, t): return ok(r["src"], t + ".596")
    def shows(r, t):
        a = r["src"]["rows"][t + ".596"].get("actual")
        return sum(v["upperTeeth"] + v["lowerTeeth"] for v in a.values()) if isinstance(a, dict) else (0 if g(r, t) else None)
    for name, sel in (("ALL", recs), ("where 585 is green on both tiers", [r for r in recs if r["g585"]]), ("where 585 is NOT green on both tiers", [r for r in recs if not r["g585"]])):
        P(f"{name}: {len(sel)} candidates; 596 green on film {sum(g(r, 'film') for r in sel)}, on rough {sum(g(r, 'rough') for r in sel)}, on both {sum(g(r, 'film') and g(r, 'rough') for r in sel)}")
    both = [r for r in recs if g(r, "film") and g(r, "rough")]
    P(f"596 GREEN ON BOTH TIERS: {len(both)}")
    if both:
        both.sort(key=lambda r: (not r["g585"], length(r["step"]), r["step"]))
        P("    of them: 585 green on film " + str(sum(r["f585"] for r in both)) + ", on rough " + str(sum(r["r585"] for r in both)) + ", on both " + str(sum(r["g585"] for r in both)))
        for i in range(6):
            lo = [r["step"][i] for r in both]
            P(f"    {['translation x','translation y','translation z','rideM.jawOpen x','rideM.jawOpen y','rideM.jawOpen z'][i]}: from {min(lo):+g} to {max(lo):+g} mm")
        cl = [r["clear"] for r in both]
        P(f"    line 585's clearing on them (asked: within 0.5 mm of the lower jaw's skin and nowhere over 0.3 mm in it): film {min(c['film'] for c in cl):+.2f} to {max(c['film'] for c in cl):+.2f} mm, rough {min(c['rough'] for c in cl):+.2f} to {max(c['rough'] for c in cl):+.2f} mm")
        P("    the twelve first by the tool's order (585 green on both tiers first, then the shortest step):")
        for r in both[:12]:
            P(f"        {fmt(r['step'])}: 585 clear film {r['clear']['film']:+.2f} rough {r['clear']['rough']:+.2f} mm")
    else:
        P("    none. The least teeth crossed at a showing place, summed over the eleven tenths, by tier:")
        for t in ("film", "rough"):
            c = collections.Counter(shows(r, t) for r in recs)
            P(f"        {t}: " + ", ".join(f"{k} crossings on {v} candidates" for k, v in sorted(c.items(), key=lambda kv: (kv[0] is None, kv[0]))[:6]))
        nn = lambda v: 999 if v is None else v
        best = sorted(recs, key=lambda r: (nn(shows(r, "film")) + nn(shows(r, "rough")), length(r["step"]), r["step"]))[:8]
        P("    the eight with the fewest on the two tiers together:")
        for r in best:
            P(f"        {fmt(r['step'])}: film {shows(r, 'film')}, rough {shows(r, 'rough')}; 585 clear film {r['clear']['film']:+.2f} rough {r['clear']['rough']:+.2f} mm; 585 green on both {'yes' if r['g585'] else 'no'}")
    one = [r for r in recs if g(r, "film") != g(r, "rough")]
    P(f"596 green on one tier alone: {len(one)} (film alone {sum(g(r, 'film') for r in one)}, rough alone {sum(g(r, 'rough') for r in one)})")
    NAMES = ["translation x", "translation y", "translation z", "rideM.jawOpen x", "rideM.jawOpen y", "rideM.jawOpen z"]
    for t in ("film", "rough"):
        sel = [r for r in one if g(r, t)]
        if sel:
            P(f"    green on {t} alone, {len(sel)}: " + "; ".join(f"{NAMES[i]} {min(r['step'][i] for r in sel):+g} to {max(r['step'][i] for r in sel):+g}" for i in range(6)) + " mm")
            o = "film" if t == "rough" else "rough"
            c = collections.Counter(shows(r, o) for r in sel)
            P(f"        on them {o} counts: " + ", ".join(f"{k} on {v}" for k, v in sorted(c.items())))
            P(f"        on them line 585 clears: film {min(r['clear']['film'] for r in sel):+.2f} to {max(r['clear']['film'] for r in sel):+.2f} mm, rough {min(r['clear']['rough'] for r in sel):+.2f} to {max(r['clear']['rough'] for r in sel):+.2f} mm")
    P("WHICH TEETH AND WHICH TENTHS (the row's own counts where it is red; a candidate is counted once at each tenth it is crossed):")
    for t in ("film", "rough"):
        up = lo = 0
        tenth = collections.Counter()
        for r in recs:
            a = r["src"]["rows"][t + ".596"].get("actual")
            if not isinstance(a, dict):
                continue
            up += any(v["upperTeeth"] for v in a.values()); lo += any(v["lowerTeeth"] for v in a.values())
            for k, v in a.items():
                if v["upperTeeth"] + v["lowerTeeth"]:
                    tenth[k] += 1
        P(f"    {t}: candidates crossing upper teeth {up}, lower teeth {lo}; by tenth of the rise: " + ", ".join(f"{k}: {v}" for k, v in sorted(tenth.items())))
    P("THE LATTICE AS IT WAS READ (steps from pair n's own entries, mm; no candidate lies outside it):")
    for name, sel in (("coarse", [r for r in recs if r["id"].startswith("l")]), ("finer", [r for r in recs if r["id"].startswith("f")])):
        P(f"    {name}, {len(sel)}: " + "; ".join((lambda vs: f"{NAMES[i]} " + (", ".join(f"{v:+g}" for v in vs) if len(vs) <= 3 else f"{vs[0]:+g} to {vs[-1]:+g} ({len(vs)} values)"))(sorted(set(r["step"][i] for r in sel))) for i in range(6)))
    P("    The translation's values are the ones the closed pass left (lines 719 and 540 at rest); at any other translation line 596 is NOT READ.")
    for r in load(work, "laugh"):
        if r["id"].startswith("named:"):
            bits = []
            for t in ("film", "rough"):
                a = r["rows"].get(t + ".596", {}).get("actual")
                bits.append(f"{t} " + ("green" if r["rows"].get(t + ".596", {}).get("ok") else ", ".join(f"{k}: {v['upperTeeth']} upper {v['lowerTeeth']} lower" for k, v in a.items() if v["upperTeeth"] + v["lowerTeeth"]) if isinstance(a, dict) else "not read"))
            P(f"    for the side: {r['id'][6:]} ({fmt(r['step'])}), line 596: " + "; ".join(bits))


if __name__ == "__main__":
    a = sys.argv[1:]
    if a[:1] == ["gen"] and len(a) == 2:
        print(gen(a[1]))
    elif a[:1] == ["run"] and len(a) == 6 and a[4] == "--part":
        run(a[1], a[2], a[3], a[5])
    elif a[:1] == ["print"] and len(a) == 2:
        print_(a[1])
    elif a[:1] == ["print596"] and len(a) == 2:
        print596(a[1])
    elif a[:1] == ["print_stretch"] and len(a) == 2:
        print_stretch(a[1])
    else:
        sys.exit(__doc__)
