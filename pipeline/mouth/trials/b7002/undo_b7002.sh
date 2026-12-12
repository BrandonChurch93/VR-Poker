#!/bin/bash
# undo_b7002.sh: B7002 (1), way A in the lead's order. Run from the repo's top: bash undo_b7002.sh <stage>
#   stage refs  : list the refs the fetch of 6:36 AM wrote (from the ref logs), delete the new, set the moved back
#   stage move  : move the pack's three files out of .git to /dev/shm/mi/b7002/pack, no links
#   stage check : by file: does any ref, HEAD or index of the eight worktrees reach an object now missing
#   stage back  : move the three files back (only if the check names anything)
#   stage remove: remove the three files from /dev/shm (only if the check ends empty)
# No gc, no repack, no prune. Each stage prints root's free MB before and after.
# Forecast: 966 refs listed, 939 new and 27 moved; after stage refs 217 refs under refs/remotes/origin; the check
# ends empty; root about 573 MB before, about 1,975 MB after stage move and after stage remove.
set -u
cd /home/user/workspace/VR-Poker || exit 9
P=pack-9f32a57bfea3796c50c2aa2bb54c5e4483885a74
S=/dev/shm/mi/b7002; mkdir -p $S/pack
O=pipeline/mouth/trials/b7002/out
G="git -c gc.auto=0 -c maintenance.auto=false"
root() { echo "root free MB $(df -m / | awk 'NR==2{print $4}'), /dev/shm free MB $(df -m /dev/shm | awk 'NR==2{print $4}'), clock $(TZ=America/Boise date '+%-I:%M:%S %p')"; }
echo "== stage $1"; root
case "$1" in
refs)
  # every ref-log line written by the fetch: between 13:36:40 and 13:37:50 UTC, message 'fetch -q origin'
  : > $S/refs_undo.tsv
  find .git/logs/refs/remotes/origin -type f | sort | while read -r f; do
    r=${f#.git/logs/}
    awk -v r="$r" -F'\t' '$2 ~ /^fetch -q origin/ { n=split($1,a," "); t=a[n-1]; if (t>=1797082600 && t<=1797082670) print r "\t" a[1] "\t" a[2] }' "$f"
  done > $S/refs_undo.tsv
  cp $S/refs_undo.tsv $O/refs_undo.tsv
  n=$(wc -l < $S/refs_undo.tsv); new=$(awk -F'\t' '$2 ~ /^0+$/' $S/refs_undo.tsv | wc -l); mov=$((n-new))
  dup=$(cut -f1 $S/refs_undo.tsv | sort | uniq -d | wc -l)
  echo "listed $n, made new $new, moved $mov, a ref listed twice $dup, refs under refs/remotes/origin now $($G for-each-ref refs/remotes/origin | wc -l)"
  # one for-each-ref for all (the first run, with one rev-parse a ref, was too slow and was stopped by hand before any change)
  $G for-each-ref --format='%(refname)%09%(objectname)' refs/remotes/origin | sort > $S/refs_now.tsv
  bad=$(awk -F'\t' 'NR==FNR{v[$1]=$2; next} v[$1]!=$3{c++} END{print c+0}' $S/refs_now.tsv $S/refs_undo.tsv)
  echo "refs whose value now is not the fetch's: $bad"
  if [ "$n" != 966 ] || [ "$new" != 939 ] || [ "$dup" != 0 ] || [ "$bad" != 0 ]; then echo "STOP: the counts are not as forecast; nothing changed"; root; exit 3; fi
  { echo "start"; awk -F'\t' '{ if ($2 ~ /^0+$/) print "delete " $1 " " $3; else print "update " $1 " " $2 " " $3 }' $S/refs_undo.tsv; echo "prepare"; echo "commit"; } > $S/refs_undo.stdin
  $G update-ref -m "b7002: set back, the fetch of 6:36 AM undone" --stdin < $S/refs_undo.stdin; e=$?
  echo "update-ref exit $e"
  echo "refs under refs/remotes/origin after: $($G for-each-ref refs/remotes/origin | wc -l)"
  $G for-each-ref --format='%(refname)%09%(objectname)' refs/remotes/origin | sort > $S/refs_after.tsv
  left=$(awk -F'\t' 'NR==FNR{v[$1]=$2; next} $2 ~ /^0+$/ && ($1 in v){c++} END{print c+0}' $S/refs_after.tsv $S/refs_undo.tsv)
  wrong=$(awk -F'\t' 'NR==FNR{v[$1]=$2; next} $2 !~ /^0+$/ && v[$1]!=$2{c++} END{print c+0}' $S/refs_after.tsv $S/refs_undo.tsv)
  echo "refs not in the list whose value changed: $(awk -F'\t' 'NR==FNR{l[$1]=1; next} FNR==1{f++} f==1{b[$1]=$2; next} !($1 in l) && b[$1]!=$2{c++} END{print c+0}' $S/refs_undo.tsv $S/refs_now.tsv $S/refs_after.tsv)"
  echo "new refs still there: $left; moved refs not at their old value: $wrong"
  echo "own branch here $($G rev-parse --short HEAD), its tracking ref $($G rev-parse --short refs/remotes/origin/agent/mouth-inside-trials)"
  ;;
move)
  $G show-index < .git/objects/pack/$P.idx | awk '{print $2}' | sort > $S/pack_objects.txt
  echo "objects in the pack: $(wc -l < $S/pack_objects.txt)"
  for x in pack idx rev; do sha256sum .git/objects/pack/$P.$x | cut -c1-16,65- ; done | tee $S/pack_sha_before.txt
  for x in pack idx rev; do mv .git/objects/pack/$P.$x $S/pack/ || { echo "STOP: mv of .$x failed"; root; exit 4; }; done
  for x in pack idx rev; do sha256sum $S/pack/$P.$x | cut -c1-16; done | paste -sd' '
  ls -l $S/pack | awk 'NR>1{print $5, $9}'; ls .git/objects/pack | grep -c 9f32a57b
  ;;
check)
  miss=$S/check_missing.txt; : > $miss
  echo "-- all refs and every worktree's HEAD: rev-list --objects --all --missing=print"
  $G rev-list --objects --all --missing=print > $S/revlist_all.txt 2> $S/revlist_all.err; echo "exit $?; objects walked $(grep -vc '^?' $S/revlist_all.txt); missing $(grep -c '^?' $S/revlist_all.txt); err lines $(wc -l < $S/revlist_all.err)"
  grep '^?' $S/revlist_all.txt | sed 's/^?//;s/^/all-refs /' >> $miss; sed 's/^/all-refs-err /' $S/revlist_all.err | head -20 >> $miss
  for gd in .git .git/worktrees/*; do
    h=$(git --git-dir=$gd rev-parse -q --verify HEAD 2>&1); t=$(git --git-dir=$gd cat-file -t "$h" 2>&1)
    m1=$(git --git-dir=$gd rev-list --objects HEAD --missing=print 2>$S/h.err | grep '^?' | tee -a $S/h.miss | wc -l); e1=$(wc -l < $S/h.err)
    git --git-dir=$gd ls-files -s 2>$S/i.err | awk '{print $2}' | sort -u > $S/i.ids; ni=$(wc -l < $S/i.ids)
    mi=$(git --git-dir=$gd cat-file --batch-check < $S/i.ids | grep -c ' missing$')
    git --git-dir=$gd cat-file --batch-check < $S/i.ids | grep ' missing$' | sed "s|^|index-of-$gd |" >> $miss
    [ "$m1" = 0 ] || sed "s|^|head-of-$gd |" $S/h.miss >> $miss; : > $S/h.miss
    [ "$e1" = 0 ] || sed "s|^|head-err-of-$gd |" $S/h.err | head -5 >> $miss
    [ "$t" = commit ] || echo "head-of-$gd not a commit held: $h $t" >> $miss
    echo "$gd: HEAD ${h:0:9} ($t); from HEAD missing $m1, err lines $e1; index ids $ni, missing $mi, err $(wc -l < $S/i.err)"
  done
  echo "-- the pack's objects against what refs and HEADs reach"
  grep -v '^?' $S/revlist_all.txt | cut -c1-40 | sort -u > $S/reached.txt
  echo "reached objects that were in the moved pack and are held nowhere else: $(comm -12 $S/reached.txt $S/pack_objects.txt | git cat-file --batch-check | grep -c ' missing$')"
  echo "-- fsck --connectivity-only --no-dangling --no-reflogs (refs, HEADs, indexes)"
  timeout 600 $G fsck --connectivity-only --no-dangling --no-reflogs > $S/fsck.txt 2>&1; echo "exit $?; lines $(wc -l < $S/fsck.txt)"; head -12 $S/fsck.txt | cut -c1-160
  echo "-- beside the lead's check, printed only: ref-log lines that name an object now missing"
  $G rev-list --objects --reflog --missing=print > $S/revlist_reflog.txt 2> $S/revlist_reflog.err; echo "exit $?; missing $(grep -c '^?' $S/revlist_reflog.txt); err lines $(wc -l < $S/revlist_reflog.err)"; head -3 $S/revlist_reflog.err | cut -c1-160
  echo "== the check's list (refs, HEADs, indexes): $(wc -l < $miss) lines"; head -20 $miss | cut -c1-160
  cp $miss $O/check_missing.txt
  ;;
back)
  for x in pack idx rev; do mv $S/pack/$P.$x .git/objects/pack/ || echo "mv back of .$x failed"; done
  for x in pack idx rev; do sha256sum .git/objects/pack/$P.$x | cut -c1-16; done | paste -sd' '; cat $S/pack_sha_before.txt
  ;;
remove)
  [ -s $S/check_missing.txt ] && { echo "STOP: the check's list is not empty; nothing removed"; root; exit 5; }
  [ -f $S/check_missing.txt ] || { echo "STOP: no check has run; nothing removed"; root; exit 6; }
  for x in pack idx rev; do rm $S/pack/$P.$x && echo "removed $S/pack/$P.$x"; done
  ls -la $S/pack | wc -l; ls .git/objects/pack | grep -c 9f32a57b
  ;;
*) echo "no such stage"; exit 2;;
esac
root
