#!/bin/bash
# c159.sh <print limit> <folder> <main clone> <work tree 1> <work tree 2> <a commit by name>
# B6781 item 3. Reads alone: git with --no-optional-locks, find, stat. It writes no file, deletes nothing, pushes nothing.
# Every regular file under <folder> (links not followed): its path, size and git blob id (git hash-object --no-filters), set
# against five trees: T origin's tip of scratch/mouth_builder_second-tools (git ls-remote), M the main clone's HEAD,
# B the commit named, W work tree 1's HEAD, J work tree 2's HEAD. For each file: on which trees its bytes stand (at any path),
# and whether T holds its own path (the path under <folder>) with other bytes.
# Prints: the trees read with their path counts; for M, B, W, J the remote names of my clone that hold the commit (by my clone's
# own remote names, not read from origin now); the files by where their bytes stand; by top folder; then by name every file whose
# bytes stand on NO tree read, with size and whether T holds the path, up to the limit, with the count left out.
export LC_ALL=C
LIM=$1; F=$2; CL=$3; W1=$4; W2=$5; BN=$6
OUT=""
say() { OUT="$OUT$1"$'\n'; }
fin() { T=$(printf '%s' "$OUT" | grep -c .); printf '%s' "$OUT" | head -n "$LIM" | cut -c1-400; echo "($(( T > LIM ? T - LIM : 0 )) lines left out of $T; limit $LIM)"; exit "$1"; }
g() { GIT_NO_LAZY_FETCH=1 timeout 60 git --no-optional-locks -C "$CL" "$@" 2>/dev/null; }
T=$(g ls-remote origin refs/heads/scratch/mouth_builder_second-tools | cut -c1-40)
[ ${#T} -eq 40 ] || { say "ORIGIN'S TIP NOT READ; stopped"; fin 2; }
M=$(g rev-parse HEAD); B=$(g rev-parse "$BN^{commit}")
W=$(GIT_NO_LAZY_FETCH=1 git --no-optional-locks -C "$W1" rev-parse HEAD 2>/dev/null); J=$(GIT_NO_LAZY_FETCH=1 git --no-optional-locks -C "$W2" rev-parse HEAD 2>/dev/null)
ALL=""
for pair in "T:$T" "M:$M" "B:$B" "W:$W" "J:$J"; do
  k=${pair%%:*}; c=${pair#*:}
  tr_=$(g ls-tree -r "$c"); n=$(printf '%s\n' "$tr_" | grep -c .)
  rn=""; [ "$k" != T ] && rn=$(g branch -r --contains "$c" | head -3 | tr -d ' ' | tr '\n' ',')
  say "TREE $k ${c:0:8}: paths read $n$([ "$k" != T ] && echo "; remote names of my clone that hold it: ${rn:-none}")"
  ALL="$ALL$(printf '%s\n' "$tr_" | awk -F'\t' -v k="$k" '$2!=""{split($1,a," "); print k "\t" a[3] "\t" $2}')"$'\n'
done
FILES=$(find "$F" -xdev -type f -printf '%s\t%p\n' 2>/dev/null | while IFS=$'\t' read -r z p; do printf 'F\t%s\t%s\t%s\n' "$(git hash-object --no-filters -- "$p" 2>/dev/null)" "$z" "${p#$F/}"; done)
RES=$( { printf '%s' "$ALL"; printf '%s\n' "$FILES"; } | awk -F'\t' '
  $1!="F" { if (!(($2 SUBSEP $1) in seen)) { seen[$2 SUBSEP $1]=1; on[$2]=on[$2] $1 }; if ($1=="T") tp[$3]=$2; next }
  { id=$2; z=$3; p=$4; w=(id in on) ? on[id] : "NONE"; th=(p in tp) ? ((tp[p]==id) ? "same" : "other bytes") : "not there"; print w "\t" z "\t" th "\t" p }')
say "FILES under $F: $(printf '%s\n' "$FILES" | grep -c .); links (not followed): $(find "$F" -xdev -type l | wc -l)"
OUT="$OUT$(printf '%s\n' "$RES" | awk -F'\t' '$4!=""{n[$1]++; s[$1]+=$2} END{for (k in n) printf "BYTES STAND ON %s: %d files, %.1f MB\n", k, n[k], s[k]/1048576}' | sort)"$'\n'
OUT="$OUT$(printf '%s\n' "$RES" | awk -F'\t' '$1=="NONE"{split($4,a,"/"); t=($4 ~ /\//) ? a[1] : "(top)"; n[t]++; s[t]+=$2; if ($3=="other bytes") o[t]++; if ($3=="not there") x[t]++} END{for (k in n) printf "ON NO TREE READ, under %s: %d files, %.2f MB; the tip holds the path with other bytes at %d, holds no such path at %d\n", k, n[k], s[k]/1048576, o[k]+0, x[k]+0}' | sort)"$'\n'
OUT="$OUT$(printf '%s\n' "$RES" | awk -F'\t' '$1=="NONE"{print "ON NO TREE READ: " $4 " (" $2 " B; the tip holds the path: " $3 ")"}' | sort)"$'\n'
say "No file written by this tool. Nothing deleted. df -m /: $(df -m / | tail -1 | awk '{print $4}') MB free"
fin 0
