#!/bin/bash
# SCRATCH b6650_make.sh <print limit> (B6650, the lead's word, 6:47 PM MT Dec 11): two makes in /tmp, one after the other, NO draw.
#  1 the control cb50: bcbbbe7c's own fit through this road on the head my piece is fitted to (/tmp/l38/in.film.glb, from 708fd212),
#    to see whether the road still gives the base film byte for byte (/tmp/s113/base.film.glb). Deleted after its sha and size.
#  2 the trial s6650: the same fit, the same tool, the same fit file, on Donnie's scratch film head of B6640
#    (/tmp/h6640/head.scratch.glb, commit 7fd82c7c, NOT FITTED by its owner's word). Out: /tmp/l11/s6650.film.glb and its reports.
# The road is /tmp/l11/l11_make.sh as for w13, w11, wr07: make_piece.py, fit_mouth.py, teeth_nodes.py. The tool is a copy of /tmp/l90/tool.
# Nothing in the clone is touched; nothing is carried, placed, offered or named. One process at a time. Stops under the floors
# (memory 1,640 MB to start by B6650; disk 3,250 MB to start).
LIM=${1:-20}; D=/tmp/l99; O=$D/b6650.make.out; : > $O; S=/tmp/h6640/head.scratch.glb; SC=7fd82c7c9f538704fb996e2c9c6a83843e952364; C=708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a
CK(){ TZ=America/Boise date '+%-I:%M:%S %p'; }; DF(){ df -m /tmp | awk 'NR==2{print $4}'; }; MF(){ free -m | awk 'NR==2{print $7}'; }
FIN(){ n=$(wc -l < $O); head -n $LIM $O | cut -c1-420; echo "($(( n > LIM ? n - LIM : 0 )) lines left out of $n; limit $LIM)"; }
echo "start $(CK) disk $(DF) memory $(MF)" >> $O
[ $(MF) -ge 1640 ] && [ $(DF) -ge 3250 ] || { echo "STOPPED under a floor" >> $O; FIN; exit 1; }
[ $(pgrep -f 'vitest|t17_chain|cap.sh|onec.sh' | wc -l) -eq 0 ] || { echo "STOPPED: a draw is open" >> $O; FIN; exit 1; }
[ -s $S ] && [ "$(sha256sum $S | cut -c1-8)" = 13409779 ] || { echo "STOPPED: the scratch head is not the file said" >> $O; FIN; exit 1; }
[ "$(sha256sum $D/base.fit.donnie.json | cut -c1-8)" = 6f35b0bf ] || { echo "STOPPED: the base's fit file is not 6f35b0bf" >> $O; FIN; exit 1; }
rm -rf $D/s6650tool; cp -r /tmp/l90/tool $D/s6650tool; cp $D/base.fit.donnie.json $D/s6650tool/fit/donnie.json
echo "the tool's copy: $(du -sm $D/s6650tool | cut -f1) MB; fit file $(sha256sum $D/s6650tool/fit/donnie.json | cut -c1-8)" >> $O
for f in fit_mouth.py teeth_nodes.py make_piece.py glbio.py; do
  b=$(git hash-object $D/s6650tool/$f | cut -c1-10); t=$(cd /home/user/workspace/vr-poker && GIT_NO_LAZY_FETCH=1 timeout 20 git ls-tree bcbbbe7c pipeline/mouth/$f | awk '{print substr($3,1,10)}')
  echo "tool $f: blob $b; bcbbbe7c's $t; $( [ "$b" = "$t" ] && echo SAME || echo NOT-THE-SAME )" >> $O
done
bash /tmp/l11/l11_make.sh cb50 $D/s6650tool film /tmp/l38/in.film.glb $C
echo "control: $(tail -n 1 /tmp/l11/cb50.film.log | cut -c1-120); exits: $(grep -c 'exit 0' /tmp/l11/cb50.film.log) of 3 at 0; the base film $(sha256sum /tmp/s113/base.film.glb | cut -c1-8) $(stat -c %s /tmp/s113/base.film.glb) B; same bytes: $(cmp -s /tmp/l11/cb50.film.glb /tmp/s113/base.film.glb && echo YES || echo NO)" >> $O
rm -f /tmp/l11/cb50.film.glb
[ $(MF) -ge 1640 ] && [ $(DF) -ge 3250 ] || { echo "STOPPED under a floor before the trial's make" >> $O; FIN; exit 1; }
bash /tmp/l11/l11_make.sh s6650 $D/s6650tool film $S $SC
echo "trial: $(tail -n 1 /tmp/l11/s6650.film.log | cut -c1-120); exits: $(grep -c 'exit 0' /tmp/l11/s6650.film.log) of 3 at 0: $(grep -h 'exit' /tmp/l11/s6650.film.log | cut -c1-40 | tr '\n' ';')" >> $O
echo "the trial's last lines if a step stopped: fit: $(tail -n 1 /tmp/l11/s6650.film.fit.log | cut -c1-200)" >> $O
echo "the trial's files, in B: $(for f in /tmp/l11/s6650.film.*; do echo "$(basename $f) $(stat -c %s $f)"; done | tr '\n' ';')" >> $O
echo "the trial against the base: $(( $(stat -c %s /tmp/l11/s6650.film.glb 2>/dev/null || echo 0) - $(stat -c %s /tmp/s113/base.film.glb) )) B more" >> $O
rm -rf $D/s6650tool/built/__pycache__
echo "end $(CK) disk $(DF) memory $(MF); the tool's copy stays at $D/s6650tool, $(du -sm $D/s6650tool | cut -f1) MB" >> $O
FIN
