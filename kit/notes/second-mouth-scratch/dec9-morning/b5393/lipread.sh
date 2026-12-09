#!/bin/bash
# SCRATCH lipread.sh <commit> <name>: B5393 (4), a READ, no build. The tree's own tests/scene.donnie.mouth-inside.test.ts (unit project, -t "film: the reading") with scratch prints, put back after:
# per column of the cell last drawn (film, laugh's peak, from the seat, his head upright; 640 x 480 at 13.3 degrees): every px's part from y of the mouth's box, as one string per column,
# with the head's own mark 6 kept apart (the row's reckoning folds 6 into the skin). Nothing committed; wtJ put back.
C=$1; N=$2; D=/tmp/s100; L=$D/lipread.$N.log; rm -f $D/lipread.$N.done; T(){ TZ=America/Boise date '+%-I:%M:%S %p'; }
M=$(free -m | awk 'NR==2{print $7}'); F=$(df -m /tmp | awk 'NR==2{print $4}'); echo "start memory $M disk $F $(T)" > $L; [ $M -ge 1500 ] && [ $F -ge 1500 ] || { echo STOPPED > $D/lipread.$N.done; exit 1; }
[ -e /tmp/lay ] && { echo "LAY EXISTS" > $D/lipread.$N.done; exit 1; }
cd /tmp/wtJ; git checkout -q -- . ; git checkout -q --detach $C || { echo NOCHECKOUT > $D/lipread.$N.done; exit 1; }
git -C /home/user/workspace/vr-poker archive $C pipeline/look/bench/hands_tools 2>/dev/null | tar -x -C /tmp/wtJ 2>/dev/null
/usr/local/bin/python3 - <<'PY'
p='/tmp/wtJ/tests/scene.donnie.mouth-inside.test.ts'; s=open(p).read()
a="const LIT = new Float32Array(W * H);\n"; assert s.count(a)==1
s=s.replace(a,a+"const RAW = new Uint8Array(W * H).fill(255);\nconst WORLD = new Float32Array(W * H * 3);\n")
a="      const what = underHead ? Math.min(partOf(a), partOf(b), partOf(c)) : 9;\n"; assert s.count(a)==1
s=s.replace(a,a+"      const raw6 = underHead && marks ? [a, b, c].filter((q) => Math.round(marks.getX(q)) === 6).length : 0;\n")
b="            LIT[i] = lit;\n"; assert s.count(b)==1
s=s.replace(b,b+"            RAW[i] = !underHead ? 9 : raw6 === 3 ? 6 : raw6 > 0 ? 7 : what; WORLD[i * 3] = wx; WORLD[i * 3 + 1] = wy; WORLD[i * 3 + 2] = wz;\n")
o="      const dark = under(SLIT_LIT);\n"; assert s.count(o)==1
s=s.replace(o,o+"""      { let x0 = W, x1 = -1, y0 = H, y1 = -1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = RAW[y * W + x]!; if (q >= 1 && q <= 5) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
        const ya = Math.max(0, y0 - 40), yb = Math.min(H - 1, y1 + 10), xa = Math.max(0, x0 - 12), xb = Math.min(W - 1, x1 + 12); const cols: string[] = []; const lum: number[][] = [];
        for (let x = xa; x <= xb; x++) { let c = ""; const l: number[] = []; for (let y = ya; y <= yb; y++) { const q = RAW[y * W + x]!; c += q === 255 ? "." : String(q); l.push(Math.round(paint[y * W + x]! * 100)); } cols.push(c); lum.push(l); }
        console.log(`LIPREAD ${set} ` + JSON.stringify({ box: [x0, y0, x1, y1], from: [xa, ya], cols, lum })); }
""")
open(p,'w').write(s)
PY
echo "tree $(git rev-parse HEAD) film $(sha256sum public/assets/men/donnie-head.film.glb | cut -c1-8); differs: $(git status --short | tr '\n' ' ') $(T)" >> $L
timeout 600 npx vitest run --project unit tests/scene.donnie.mouth-inside.test.ts -t "film" --reporter=verbose 2>&1 | sed -u -E 's/\x1b\[[0-9;]*m//g' > $D/lipread.$N.out
echo "vitest exit ${PIPESTATUS[0]}: $(rg -m1 ' Tests ' $D/lipread.$N.out) $(T)" >> $L
rm -rf pipeline/mouth/__pycache__; git checkout -q -- . ; git checkout -q --detach 4afd7ee6e; rm -rf pipeline/mouth pipeline/look/bench/hands_tools 2>/dev/null; rmdir -p pipeline/look/bench 2>/dev/null
echo "ALL stray $(git -C /tmp/wtJ status --short | wc -l) $(git -C /tmp/wtJ rev-parse --short HEAD) $(T)" > $D/lipread.$N.done
