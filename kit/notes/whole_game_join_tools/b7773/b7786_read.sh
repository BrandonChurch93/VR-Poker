#!/bin/bash
# B7786 (5) reading by git alone. usage: b7786_read.sh <full sha> <ref>; prints one TSV row; detail to /dev/shm/b7786_detail/<short>.txt
G=/dev/shm/b7786.git; B=07307998cb2eca1b0b812caa47e09c7a6c1c002a; T=$1; ref=${2#refs/heads/}; s=${T:0:12}
mkdir -p /dev/shm/b7786_detail; D=/dev/shm/b7786_detail/$s.txt
git -C $G cat-file -e "$T^{commit}" 2>/dev/null || { printf '%s\t%s\tNOT IN STORE\n' $s "$ref"; exit 0; }
if git -C $G merge-base --is-ancestor $T $B; then printf '%s\t%s\tANCESTOR\n' $s "$ref"; exit 0; fi
mb=$(git -C $G merge-base $B $T | head -1)
ahead=$(git -C $G rev-list --count $B..$T); behind=$(git -C $G rev-list --count $T..$B)
d2=$(git -C $G diff --numstat $B $T -- src tests tools config | awk '{a+=$1; d+=$2; n++} END{printf "%d/%d/%d", a, d, n}')
git -C $G diff --numstat $mb $T -- src tests tools config > $D.ns
d3=$(awk '{a+=$1; d+=$2; n++} END{printf "%d/%d/%d", a, d, n}' $D.ns)
cut -f3 $D.ns | rg '^tests/' | sort -u > $D.tests
nt=$(rg -c '\.test\.' $D.tests || true); nb=$(comm -12 $D.tests /dev/shm/b7786_browser.txt | wc -l); nn=$(comm -12 $D.tests /dev/shm/b7786_night.txt | wc -l)
out=$(git -C $G merge-tree --write-tree --name-only --no-messages $B $T 2>&1); rc=$?
if [ $rc -eq 0 ]; then mt="NO CONFLICT"; nc=0; elif [ $rc -eq 1 ]; then nc=$(echo "$out" | tail -n +2 | rg -c . || true); mt="CONFLICT"; else mt="ERROR rc=$rc"; nc=-1; fi
{ echo "top $T $ref"; echo "merge-base $mb ahead $ahead behind $behind"; echo "against 07307998 (two trees) in/out/files $d2"; echo "from merge-base in/out/files $d3"; echo "tests touched from merge-base:"; cat $D.tests; echo "in browser list:"; comm -12 $D.tests /dev/shm/b7786_browser.txt; echo "in nights list:"; comm -12 $D.tests /dev/shm/b7786_night.txt; echo "merge-tree rc=$rc"; echo "$out" | head -60; } > $D
printf '%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' $s "$ref" "${mb:0:12}" "$ahead" "$behind" "$d2" "$d3" "${nt:-0}" "$nb" "$nn" "$mt $nc"
