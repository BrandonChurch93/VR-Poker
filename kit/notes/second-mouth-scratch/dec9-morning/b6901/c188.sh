#!/bin/bash
# c188.sh <print limit>  -- B6901 (1), first read: by git alone, in the one-commit folder /tmp/h6640 (its own .git, made
# last evening by c131.sh), what commit 7fd82c7c9f53 is: its title, its date, whose it is. Nothing fetched
# (GIT_NO_LAZY_FETCH=1), nothing changed, nothing written but this print, nothing deleted.
L=${1:?print limit}; S0=$(date +%s); R=/tmp/h6640; O=/tmp/l99/c188.full.txt; C=7fd82c7c9f538704fb996e2c9c6a83843e952364
G() { (cd "$R" && GIT_NO_LAZY_FETCH=1 timeout 20 git --no-optional-locks "$@" 2>/dev/null); }
{
echo "FOLDER $R: its own .git: $([ -d $R/.git ] && echo YES || echo NO); shallow lines $(wc -l < $R/.git/shallow 2>/dev/null || echo 0); names (refs) $(G for-each-ref | wc -l); FETCH_HEAD $(cut -c1-12 $R/.git/FETCH_HEAD 2>/dev/null | head -1)"
T=$(G cat-file -t $C); echo "COMMIT ${C:0:12} in that folder: $([ "$T" = "commit" ] && echo YES || echo "NO ($T)")"
if [ "$T" = "commit" ]; then
  echo "   TITLE: $(G show -s --format='%s' $C | cut -c1-185)"
  echo "   WHOSE: author $(G show -s --format='%an <%ae>' $C | cut -c1-100); committer $(G show -s --format='%cn <%ce>' $C | cut -c1-80)"
  echo "   DATE: author's $(G show -s --format='%ad' --date=iso $C); commit's $(G show -s --format='%cd' --date=iso $C); the commit's in Mountain Time: $(TZ=America/Boise date -d "$(G show -s --format='%cI' $C)" '+%b %-d %Y %-I:%M:%S %p')"
  echo "   PARENTS named: $(G show -s --format='%P' $C | cut -c1-90) (their bytes here: $(for p in $(G show -s --format='%P' $C); do [ "$(G cat-file -t $p)" = "commit" ] && echo -n 'YES ' || echo -n 'NO '; done))"
  echo "   BODY: $(G show -s --format='%b' $C | wc -l) lines; trailer lines Co-authored-by: $(G show -s --format='%b' $C | grep -c '^Co-authored-by: '); the first 6 lines:"
  G show -s --format='%b' $C | head -6 | cut -c1-185 | sed 's/^/      /'
  G ls-tree -r $C > /tmp/l99/c188.tree.txt; echo "   ITS TREE read here: $(wc -l < /tmp/l99/c188.tree.txt) paths; with 'scratch' in the name: $(grep -c 'scratch' /tmp/l99/c188.tree.txt); the first 4 of them:"
  grep 'scratch' /tmp/l99/c188.tree.txt | head -4 | awk '{print "      " substr($3,1,8) " " $4}' | cut -c1-180
  echo "   the head's maker pipeline/heads/donnie/tripo/fit.py in that tree: $(grep -c '	pipeline/heads/donnie/tripo/fit.py$' /tmp/l99/c188.tree.txt) (its bytes here: $(id=$(grep '	pipeline/heads/donnie/tripo/fit.py$' /tmp/l99/c188.tree.txt | awk '{print $3}'); [ -n "$id" ] && G cat-file -e "$id" && echo YES || echo NO))"
fi
echo "BRANCHES THAT HOLD IT: in that folder 0 names stand; in my main clone the commit does not stand (c187). On the remote: NOT READ."
echo "Nothing fetched, changed or deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box; 0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
