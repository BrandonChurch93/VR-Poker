#!/bin/bash
# readsRp.sh: B5244 (4), trial VT90Rp (BARS_l.md): the made file (carry_piece.py: the refit's film file with the piece's rows from VT90L's) is made and
# read against the bars that read files: the control, (b), (F1), (F2), (F3), (F4), (F5), (F5m), triangles, size. All in /dev/shm; root is not written.
cd /home/user/workspace/VR-Poker; B=pipeline/mouth/trials; V=/dev/shm/mi/v79; O=$V/VT90Rp; R=$V/VT90R79/vince-head.film.glb; L=$V/ctl/VT90L.film.glb
mkdir -p $O $V/ctl $V/rp; cp /tmp/vinB/VT90L/vince-head.film.glb $L
echo "load $(cut -d' ' -f1 /proc/loadavg) mem $(free -m | awk 'NR==2{print $7}') MB; root $(df -m / | awk 'NR==2{print $4}') MB; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"
echo "== controls: a file's piece carried into itself"
python3 pipeline/mouth/carry_piece.py $R $R $V/ctl/self.film.glb $V/ctl/self.json > /dev/null && cmp $R $V/ctl/self.film.glb && echo "the refit into itself: byte for byte the refit's file"
python3 pipeline/mouth/carry_piece.py $L $L $V/ctl/selfL.film.glb $V/ctl/selfL.json > /dev/null && cmp $L $V/ctl/selfL.film.glb && echo "VT90L into itself: byte for byte VT90L's file"
echo "== the made file"
python3 pipeline/mouth/carry_piece.py $R $L $O/vince-head.film.glb $O/vince.film.carry.json | cut -c1-160
cp /tmp/vinB/VT90L/vince-head.rough.glb $O/vince-head.rough.glb
for f in $O/vince-head.film.glb $O/vince-head.rough.glb $L $R /tmp/vinB/VT90L/vince-head.rough.glb; do echo "sha256 $(sha256sum $f | cut -d' ' -f1) blob $(git hash-object $f | cut -c1-8) $(stat -c %s $f) B $f"; done
echo "== (b) lips27 against ce2108cb"; python3 $B/b5006/lips27.py $V/in/vince-head.film.glb $O/vince-head.film.glb $V/rp/lips27.vt90Rp.json 2>&1 | tail -3 | cut -c1-600
echo "== (F1) (F2) refitrows against VT90L"; python3 $B/b5188/refitrows.py $L $O/vince-head.film.glb /tmp/vinB/inn/vince-head.film.glb $V/in/vince-head.film.glb > $V/rp/refitrows.vt90L_vt90Rp.txt 2>&1; head -c 2500 $V/rp/refitrows.vt90L_vt90Rp.txt
echo "== refitmoves against VT90L"; python3 $B/b5188/refitmoves.py $L $O/vince-head.film.glb > $V/rp/refitmoves.vt90L_vt90Rp.txt 2>&1; head -c 1500 $V/rp/refitmoves.vt90L_vt90Rp.txt
echo "== refitrows against the refit (what the carry changed)"; python3 $B/b5188/refitrows.py $R $O/vince-head.film.glb $V/in/vince-head.film.glb $V/in/vince-head.film.glb > $V/rp/refitrows.vt90R_vt90Rp.txt 2>&1; head -c 1200 $V/rp/refitrows.vt90R_vt90Rp.txt
echo "== (F3) normrows against VT90L"; python3 $B/b5160/normrows.py $L $O/vince-head.film.glb > $V/rp/normrows.vt90L_vt90Rp.txt 2>&1; head -c 1200 $V/rp/normrows.vt90L_vt90Rp.txt
echo "== (F5) roomworse: the fit's report (the carry writes none of the room)"; python3 $B/b5112/roomworse.py /tmp/vinB/VT90L/vince.film.json $V/VT90R79/vince.film.json > $V/rp/roomworse.vt90L_vt90Rp.txt 2>&1; head -c 900 $V/rp/roomworse.vt90L_vt90Rp.txt
echo "== (F5m) roomread"; VTOOL=/tmp/vtool python3 $B/b5244/roomread.py $B/vince.VT90R.json film VT90L=$L VT90Rp=$O/vince-head.film.glb VT90R=$R > $V/rp/roomread.vt90L_vt90Rp_vt90R.txt 2>&1; cat $V/rp/roomread.vt90L_vt90Rp_vt90R.txt | cut -c1-300
echo "== triangles"; python3 - $L $O/vince-head.film.glb $R <<'P'
import sys, numpy as np
sys.path.insert(0, 'pipeline/mouth'); import glbio
for p in sys.argv[1:]:
    g, b = glbio.load(p); d = glbio.read_draw(g, b, 'head'); part = np.rint(d['attrs']['_PART'].reshape(-1)).astype(int); pt = np.isin(part, (1, 2, 3, 4, 5))[d["idx"]]; allp = int(pt.all(1).sum()); anyp = int(pt.any(1).sum())
    print(f"{p}: head's draw primitives {len(d['mesh']['primitives'])}, triangles {len(d['idx'])}, all three rows the piece's {allp}, with a row of the piece {anyp}, mouthInside extras {d['mesh'].get('extras', {}).get('mouthInside', {}).get('triangles')}, meshes {len(g['meshes'])}, nodes {len(g['nodes'])}")
P
echo "after: root $(df -m / | awk 'NR==2{print $4}') MB; /dev/shm $(df -m /dev/shm | awk 'NR==2{print $4}') MB"; echo d > $V/readsRp.done
