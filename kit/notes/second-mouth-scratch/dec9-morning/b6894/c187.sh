#!/bin/bash
# c187.sh <print limit>  -- B6894 (1): by file and by git alone. Nothing fetched (GIT_NO_LAZY_FETCH=1). Nothing changed. Nothing deleted.
# (a) Does the scratch head (sha256 13409779..., named head.scratch.glb in the trial's own record) stand on this machine,
#     as a file under /tmp or /home/user/workspace (by name, then by sha256 of .glb files, node_modules and
#     references/approved left out, depth 5 at most), or as a blob of commit 7fd82c7c9f53?
# (b) If it stands: what its file says of NORMAL steps (c181.py header; c173.py count of steps not 0). Both as pushed.
# (c) By git alone: what commit 7fd82c7c9f53 is: title, date, whose, the branches that hold it.
# If the head stands only as a blob, ONE copy is written to /tmp/t6894/ for the header read and is LEFT there (nothing deleted).
L=${1:?print limit}; S0=$(date +%s); CL=/home/user/workspace/vr-poker; O=/tmp/l99/c187.full.txt
WANT=1340977927953863af6c07aabf8b14e294773a14664aee0ca2357195c26ecbe6; C=7fd82c7c9f538704fb996e2c9c6a83843e952364
G() { (cd "$CL" && GIT_NO_LAZY_FETCH=1 timeout 20 git --no-optional-locks "$@" 2>/dev/null); }
{
echo "WHAT MY OWN FILES SAY OF WHERE IT WAS (top of /tmp/l11, /tmp/l99, /tmp/g1, /tmp/don; .sh .log .txt .json): files that name head.scratch.glb: $(grep -l 'head\.scratch\.glb' /tmp/l11/*.sh /tmp/l11/*.log /tmp/l11/*.json /tmp/l99/*.sh /tmp/g1/*.sh /tmp/don/*.sh 2>/dev/null | wc -l)"
grep -h -o '[A-Za-z0-9_./$"{}-]*head\.scratch\.glb' /tmp/l11/*.sh /tmp/l99/*.sh /tmp/g1/*.sh /tmp/don/*.sh 2>/dev/null | sort | uniq -c | sort -rn | head -6 | cut -c1-170 | sed 's/^/   /'
echo "BY NAME (find, depth 5, /tmp and /home/user/workspace, node_modules and references/approved left out):"
timeout 15 find /tmp /home/user/workspace -xdev -maxdepth 5 \( -name node_modules -o -path '*/references/approved' \) -prune -o -type f -name 'head.scratch*.glb' -print 2>/dev/null > /tmp/l99/c187.names.txt
echo "   files named head.scratch*.glb: $(wc -l < /tmp/l99/c187.names.txt)"
FOUND=""
while read -r f; do h=$(sha256sum "$f" | cut -c1-64); echo "   $f: $(stat -c %s "$f") B, sha256 ${h:0:8}$([ "$h" = "$WANT" ] && echo ' = THE SCRATCH HEAD')"; [ "$h" = "$WANT" ] && [ -z "$FOUND" ] && FOUND="$f"; done < /tmp/l99/c187.names.txt
echo "BY SHA256 (every .glb of 1 MB or more, same folders and depth, bound 25 s):"
timeout 10 find /tmp /home/user/workspace -xdev -maxdepth 5 \( -name node_modules -o -path '*/references/approved' \) -prune -o -type f -name '*.glb' -size +1000k -print 2>/dev/null > /tmp/l99/c187.glbs.txt
T0=$(date +%s); n=0; hit=0
while read -r f; do [ $(( $(date +%s) - T0 )) -ge 25 ] && break; n=$((n+1)); h=$(sha256sum "$f" | cut -c1-64); if [ "$h" = "$WANT" ]; then hit=$((hit+1)); [ $hit -le 4 ] && echo "   = THE SCRATCH HEAD: $f ($(stat -c %s "$f") B)"; [ -z "$FOUND" ] && FOUND="$f"; fi; done < /tmp/l99/c187.glbs.txt
echo "   .glb files listed: $(wc -l < /tmp/l99/c187.glbs.txt); read: $n; with that sha256: $hit"
echo "BY GIT: commit ${C:0:12} on this machine: $([ "$(G cat-file -t $C)" = "commit" ] && echo YES || echo NO)"
if [ "$(G cat-file -t $C)" = "commit" ]; then
  echo "   title: $(G show -s --format='%s' $C | cut -c1-170)"
  echo "   whose: author $(G show -s --format='%an <%ae>' $C | cut -c1-90); committer $(G show -s --format='%cn' $C | cut -c1-40)"
  echo "   date: author $(G show -s --format='%ad' --date=iso $C); commit $(G show -s --format='%cd' --date=iso $C); in Mountain Time $(TZ=America/Boise date -d "$(G show -s --format='%cI' $C)" '+%b %-d %-I:%M:%S %p')"
  echo "   parents: $(G show -s --format='%p' $C); trailer lines: $(G show -s --format='%b' $C | grep -c 'Co-authored-by')"
  G for-each-ref --contains $C --format='%(refname)' > /tmp/l99/c187.refs.txt; echo "   names that hold it (main clone): $(wc -l < /tmp/l99/c187.refs.txt); shown the first 8:"
  head -8 /tmp/l99/c187.refs.txt | cut -c1-120 | sed 's/^/      /'
  echo "   names of which it is the very tip: $(G for-each-ref --points-at $C --format='%(refname)' | tr '\n' ' ' | cut -c1-170)"
  echo "   held by my tips: wtJ 4afd7ee6 $(G merge-base --is-ancestor $C 4afd7ee6 && echo YES || echo NO); wt26 fafa093e $(G merge-base --is-ancestor $C fafa093e && echo YES || echo NO); main clone f0e620d0 $(G merge-base --is-ancestor $C f0e620d0 && echo YES || echo NO); draw tree bcbbbe7c $(G merge-base --is-ancestor $C bcbbbe7cec31e2bd19432646fd0917d77837c39b && echo YES || echo NO); 708fd212 holds it $(G merge-base --is-ancestor $C 708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a && echo YES || echo NO); it holds 708fd212 $(G merge-base --is-ancestor 708fd2123fe4a05a212e9d5a2f9f4d2c3c24ca4a $C && echo YES || echo NO)"
  G ls-tree -r $C > /tmp/l99/c187.tree.txt; echo "   its tree read without a fetch: $(wc -l < /tmp/l99/c187.tree.txt) paths; with 'scratch' in the name: $(grep -c 'scratch' /tmp/l99/c187.tree.txt); .glb with 'donnie' in the name: $(grep -c 'donnie.*\.glb' /tmp/l99/c187.tree.txt)"
  grep 'donnie.*\.glb\|scratch.*\.glb' /tmp/l99/c187.tree.txt | head -12 | while read -r mode typ id p; do
    if G cat-file -e "$id"; then h=$(G cat-file blob "$id" | sha256sum | cut -c1-64); echo "      $p: blob ${id:0:8}, $(G cat-file -s "$id") B, sha256 ${h:0:8}$([ "$h" = "$WANT" ] && echo ' = THE SCRATCH HEAD')"; [ "$h" = "$WANT" ] && echo "$id $p" > /tmp/l99/c187.blobhit.txt
    else echo "      $p: blob ${id:0:8}, its bytes not on this machine"; fi; done
fi
if [ -z "$FOUND" ] && [ -s /tmp/l99/c187.blobhit.txt ]; then read -r id p < /tmp/l99/c187.blobhit.txt; mkdir -p /tmp/t6894; [ -e /tmp/t6894/head.scratch.13409779.glb ] || G cat-file blob "$id" > /tmp/t6894/head.scratch.13409779.glb; FOUND=/tmp/t6894/head.scratch.13409779.glb; echo "   ONE COPY of that blob written to $FOUND and left there"; fi
if [ -n "$FOUND" ]; then
  echo "THE SCRATCH HEAD STANDS HERE: $FOUND ($(stat -c %s "$FOUND") B; written $(TZ=America/Boise date -r "$FOUND" '+%b %-d %-I:%M:%S %p') MT by the file's own clock). WHAT ITS FILE SAYS:"
  timeout 30 python3 -B /tmp/l99/c181.py "$FOUND" 2>&1 | cut -c1-200
  timeout 30 python3 -B /tmp/l99/c173.py 6 "$FOUND" 2>&1 | head -3 | cut -c1-200
else echo "THE SCRATCH HEAD: no file and no blob read here has sha256 13409779. What its file says of NORMAL steps: NOT READ"; fi
echo "Nothing fetched, nothing changed, nothing deleted. SECONDS: $(( $(date +%s) - S0 )). Root free $(df -m / | awk 'NR==2{print $4}') MB"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
