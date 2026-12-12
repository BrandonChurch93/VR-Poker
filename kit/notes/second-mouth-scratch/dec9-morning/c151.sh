#!/bin/bash
# c151.sh <print limit> <tree> <run tree>
# B6757 (2). Reads only; writes no file and deletes nothing (git runs with --no-optional-locks so that no index is written).
# (i) the lines of "git status --porcelain" in <tree>, by kind (not tracked; changed; removed; other) with the MB that stand on disk
#     for each kind (du -sk of each path that is there; a removed path has none), and by kind and top folder, largest first.
# (ii) which links of <run tree> (depth 2 or less) point into <tree>; and how many files of <run tree> name <tree>'s folder name
#     (json, ts, mjs, js, sh, py, cjs; node_modules, .git, audio, references and public not read).
LIM=$1; T=$2; RT=$3; N=$(basename "$T")
cd "$T" || { echo "TREE NOT READ"; exit 2; }
S=$(GIT_NO_LAZY_FETCH=1 timeout 150 git --no-optional-locks status --porcelain 2>/dev/null)
O=$(printf '%s\n' "$S" | while IFS= read -r l; do
  [ -n "$l" ] || continue
  xy=${l:0:2}; p=${l:3}; p=${p#\"}; p=${p%\"}; case "$p" in *" -> "*) p=${p##* -> };; esac
  case "$xy" in "??") k="not tracked";; *D*) k="removed";; *M*) k="changed";; *) k="other ($xy)";; esac
  top=${p%%/*}; kb=0; [ -e "$p" ] && kb=$(du -sk -- "$p" 2>/dev/null | cut -f1)
  printf '%s\t%s\t%s\n' "$k" "$top" "${kb:-0}"
done | awk -F'\t' '{n[$1]++; s[$1]+=$3; m[$1 "\t" $2]++; t[$1 "\t" $2]+=$3}
  END{for (k in n) printf "A\t%012d\t(i) %s: %d lines, %.1f MB on disk\n", s[k], k, n[k], s[k]/1024;
      for (k in m) {split(k,a,"\t"); printf "B\t%012d\t(i) %s, top folder %s: %d lines, %.1f MB\n", t[k], a[1], a[2], m[k], t[k]/1024}}' | sort -t"$(printf '\t')" -k1,1 -k2,2nr | cut -f3)
H="(i) $T: status lines $(printf '%s\n' "$S" | grep -c .); core.sparseCheckout: $(git config core.sparseCheckout 2>/dev/null || echo not set); HEAD $(git rev-parse HEAD 2>/dev/null | cut -c1-8)"
L=$(find "$RT" -maxdepth 2 -type l -printf '%p -> %l\n' 2>/dev/null)
L1="(ii) links of $RT at depth 2 or less: $(printf '%s\n' "$L" | grep -c .); into $T: $(printf '%s\n' "$L" | grep -F "$T" | tr '\n' ';')"
G=$(grep -rlF --include='*.json' --include='*.ts' --include='*.mjs' --include='*.js' --include='*.cjs' --include='*.sh' --include='*.py' --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=audio --exclude-dir=references --exclude-dir=public -e "$N" "$RT" 2>/dev/null | head -5 | tr '\n' ';')
L2="(ii) files of $RT that name \"$N\" (first five): ${G:-none}"
ALL=$(printf '%s\n%s\n%s\n%s\n' "$H" "$O" "$L1" "$L2")
TT=$(printf '%s\n' "$ALL" | wc -l); printf '%s\n' "$ALL" | head -n "$LIM" | cut -c1-400
echo "($(( TT > LIM ? TT - LIM : 0 )) lines left out of $TT; limit $LIM)"
