#!/usr/bin/env bash
# stick_solve.sh <name> <candidates.json> [candidates a test, default 4] [folder with a pair]
# With a fourth word: that folder's vince-head.film.glb and vince-head.rough.glb are laid over the merge's in public/assets/men for the reading (a trial pair that is in no commit of the game), their
# blobs written to solve.<name>.tree after the merge's own, and put back after with the rest.
# A print for the stick's solve (lead's B4411 B, B4505, B4554 (1)): the toothpick's five rows of tests/faces.head.vince.test.ts on both tiers for MANY candidates in one reading run. No gate, nothing
# committed in src/faces, no head file changed. In the scratch merge /tmp/vh/join alone, put back after: the faces' 70206af5d's change of src/faces is laid on; this tree's test file is laid over the
# merge's and changed for the print alone: the five rows' bodies are named so they can be called again, and one test more a handful of candidates calls them with the candidate's pose (in place of
# src/faces/names.ts OWN_POSE.Vince), its mm added at the outer end, its mm cut off the inner end and its mm added to the file's move a shape (the node's extras.rideM), and writes a line a candidate and
# tier to /dev/shm/vh/solve/<name>.jsonl: which rows threw, and what the rows said. No row's bar and no test's limit is changed; the test more runs under the default limit.
# It also prints at each tenth of the faces' own laugh's rise: STICK_RISE (mm the stick at its thickest stands clear of the lower jaw's skin and where along it; mm from its middle line to the nearest
# of the upper teeth and where; mm to the lower lip's showing skin and where) and STICK_GAP (at each place the middle line passes through an upper tooth, or failing one at the place nearest the upper
# teeth: mm along from the inner end; shows or hidden; mm the line stands over the lowest point of the upper teeth within 2.5 mm (5, 8 failing that) across and deep of that place; mm that lowest point
# stands over the highest showing point of the lower lip within 2.5 mm across; mm the line stands over that lip point; mm the upper lip's lowest showing point there stands over it).
# candidates.json: [{"pose": [x, y, z mm, turn about z degrees], "more": mm, "cut": mm, "ride": {"shape": [mm x, mm y, mm z], ...}}, ...]. Read with stick_solve_read.py. Nothing may run beside it.
set -u; G=/tmp/vh/join; N=$1; C=$(readlink -f "$2"); CH=${3:-4}; L=/tmp/vh/rr/solve.$N; O=/dev/shm/vh/solve/$N.jsonl; W=/home/user/workspace/VR-Poker; cd "$G"; rm -f $L.done $L.log $O; mkdir -p /dev/shm/vh/solve
git status --porcelain | grep -v node_modules > $L.before; git rev-parse HEAD > $L.tree; git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb >> $L.tree
git -C $W show 70206af5d -- src/faces | git apply - 2> $L.apply; echo "apply $?" >> $L.apply
cp $W/tests/faces.head.vince.test.ts tests/
[ -n "${4:-}" ] && { cp "$4/vince-head.film.glb" "$4/vince-head.rough.glb" public/assets/men/; git hash-object public/assets/men/vince-head.film.glb public/assets/men/vince-head.rough.glb >> $L.tree; }
python3 -B - <<'PY' || { echo "the lines were not found" > $L.done; git checkout -q -- src public tests pipeline; exit 1; }
p = "tests/faces.head.vince.test.ts"; s = open(p).read()
def one(a, b):
    global s
    assert s.count(a) == 1, a[:60]
    s = s.replace(a, b)
one("const FACES_OWN_POSE: OwnPose | null = (facesNames as unknown as { OWN_POSE?: Record<string, OwnPose> }).OWN_POSE?.Vince ?? null;",
    "let FACES_OWN_POSE: OwnPose | null = { offsetM: [0, 0, 0], turnZRad: 0 };")
one("const far = hi - lo;",
    "const SC = (globalThis as unknown as { SC?: { more: number; cut: number; ride: Record<string, number[]> } }).SC ?? { more: 0, cut: 0, ride: {} }; const CUT = SC.cut / 1000; inner = [inner[0]! + CUT * dir[0]!, inner[1]! + CUT * dir[1]!, inner[2]! + CUT * dir[2]!]; const far = hi - lo - CUT + SC.more / 1000; outer = [inner[0]! + far * dir[0]!, inner[1]! + far * dir[1]!, inner[2]! + far * dir[2]!];")
one("const at = rideOf(part.translation, rideMOf(part.extras) ?? {}, face);",
    "const RM: Record<string, number[]> = { ...((rideMOf(part.extras) ?? {}) as Record<string, number[]>) }; for (const [name, d] of Object.entries((globalThis as unknown as { SC?: { ride: Record<string, number[]> } }).SC?.ride ?? {})) { const m = RM[name] ?? [0, 0, 0]; RM[name] = [m[0]! + d[0]! / 1000, m[1]! + d[1]! / 1000, m[2]! + d[2]! / 1000]; } const at = rideOf(part.translation, RM, face);")
d = "        through[(k / 10).toFixed(1)] = { upperTeeth: upShown.length, lowerTeeth: lowShown.length };"
one(d, d + " { const G = globalThis as unknown as { stickRise?: string[] }; if (k === 0) G.stickRise = []; const nj = nearestTo(stick.along, P, seat.kinds.lowerJaw!); const nu = nearestTo(stick.along, P, seat.kinds.upperTeeth!); const nl = nearestTo(stick.along, P, seat.kinds.lowerShowing!); G.stickRise!.push(`${(k / 10).toFixed(1)} ${mm(nj.m - stick.radius)} ${(nj.at * 0.5).toFixed(1)} ${mm(nu.m)} ${(nu.at * 0.5).toFixed(1)} ${mm(nl.m)} ${(nl.at * 0.5).toFixed(1)}`); if (k === 10) console.log(`STICK_RISE ${tier} ` + G.stickRise!.join('; ')); }")
one(d, d + r""" { const G = globalThis as unknown as { stickGap?: string[] }; if (k === 0) G.stickGap = []; const ut = seat.kinds.upperTeeth!; const ls = seat.kinds.lowerShowing!; const us = seat.kinds.upperShowing!;
          const edgeAt = (o: readonly number[]) => { for (const far of [0.0025, 0.005, 0.008]) { let y = Infinity; for (const i of ut) if (Math.hypot(P[i * 3]! - o[0]!, P[i * 3 + 2]! - o[2]!) <= far) y = Math.min(y, P[i * 3 + 1]!); if (y < Infinity) return y; } return Infinity; };
          const lipAt = (o: readonly number[], tris: readonly number[], top: boolean) => { let y = top ? -Infinity : Infinity; for (const i of tris) if (Math.abs(P[i * 3]! - o[0]!) <= 0.0025 && Math.abs(P[i * 3 + 1]! - o[1]!) <= 0.015 && Math.abs(P[i * 3 + 2]! - o[2]!) <= 0.02) y = top ? Math.max(y, P[i * 3 + 1]!) : Math.min(y, P[i * 3 + 1]!); return y; };
          const one = (along: number, shown: boolean | null) => { const o = [stick.inner[0]! + along * e[0]!, stick.inner[1]! + along * e[1]!, stick.inner[2]! + along * e[2]!]; const ed = edgeAt(o); const lt = lipAt(o, ls, true); const ub = lipAt(o, us, false); return `${(along * stick.length * 1000).toFixed(1)} ${shown === null ? '-' : shown ? 'shows' : 'hidden'} ${mm(o[1]! - ed)} ${mm(ed - lt)} ${mm(o[1]! - lt)} ${mm(ub - lt)}`; };
          const parts = up.map((x) => one(x, shows(x))); if (!parts.length) parts.push(one((nearestTo(stick.along, P, ut).at * 0.0005) / stick.length, null));
          G.stickGap!.push(`${(k / 10).toFixed(1)}: ` + parts.join(' / ')); if (k === 10) console.log(`STICK_GAP ${tier} ` + G.stickGap!.join('; ')); }""".replace("\n", " "))
L = s.split("\n"); names = []
starts = ["the toothpick beside F2's in each of its four cells", "in the laugh with jawOpen at 0.50 the toothpick lies on the lower lip", "at every tenth of the laugh's rise from 0 to 1 the toothpick's middle line passes through no tooth",
          "at every tenth of the laugh's rise the toothpick's inner end is hidden from the seat", "in his closed faces the toothpick comes out between the lips"]
last = -1
for n, t in enumerate(starts):
    at = [i for i, l in enumerate(L) if l.startswith('    it.skipIf(!there)("' + t)]
    assert len(at) == 1, t
    i = at[0]; assert L[i].endswith(", () => {")
    L[i] = "    const SOLVE_ROW_%d = () => {" % n
    j = next(k for k in range(i + 1, len(L)) if L[k] == "    });")
    L[j] = "    };"; last = j
add = r'''
    {
      const CANDS = JSON.parse(SOLVE_READ(process.env.STICK_CANDS!, "utf8")) as { pose: number[]; more: number; cut: number; ride: Record<string, number[]> }[];
      const CH = Number(process.env.STICK_CHUNK ?? 4);
      const ROWS: readonly (readonly [string, () => void])[] = [["cells", SOLVE_ROW_0], ["lip", SOLVE_ROW_1], ["tooth", SOLVE_ROW_2], ["end", SOLVE_ROW_3], ["out", SOLVE_ROW_4]];
      for (let c0 = 0; c0 < CANDS.length; c0 += CH)
        it.skipIf(!there)(`toothpick solve ${c0}`, () => {
          const log = console.log;
          for (let c = c0; c < Math.min(CANDS.length, c0 + CH); c++) {
            const cand = CANDS[c]!;
            (globalThis as unknown as { SC?: unknown }).SC = cand;
            FACES_OWN_POSE = { offsetM: [cand.pose[0]! / 1000, cand.pose[1]! / 1000, cand.pose[2]! / 1000], turnZRad: (cand.pose[3]! * Math.PI) / 180 };
            const said: string[] = [];
            const red: string[] = [];
            const t0 = Date.now();
            console.log = (...a: unknown[]) => { said.push(a.join(" ")); };
            try {
              for (const [name, row] of ROWS) {
                try {
                  row();
                } catch {
                  red.push(name);
                }
              }
            } finally {
              console.log = log;
            }
            SOLVE_APPEND(process.env.STICK_OUT!, JSON.stringify({ c, tier, red, ms: Date.now() - t0, said }) + "\n");
          }
        });
    }
'''
L[last + 1:last + 1] = add.split("\n")
s = "\n".join(L)
s = 'import { appendFileSync as SOLVE_APPEND, readFileSync as SOLVE_READ } from "node:fs";\n' + s
open(p, "w").write(s)
PY
T0=$(date +%s)
STICK_CANDS="$C" STICK_CHUNK="$CH" STICK_OUT="$O" NO_COLOR=1 npx vitest run tests/faces.head.vince.test.ts -t "toothpick solve" > $L.log 2>&1; R=$?
git checkout -q -- src public tests pipeline 2>/dev/null
git status --porcelain | grep -v node_modules > $L.after; { cmp -s $L.before $L.after && echo "tree back" || echo "TREE NOT BACK"; echo "vitest $R in $(( $(date +%s) - T0 )) s; lines $(wc -l < $O 2>/dev/null)"; date -u +%H:%M:%S; } > $L.done
