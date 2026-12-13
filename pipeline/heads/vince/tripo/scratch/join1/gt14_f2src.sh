#!/bin/bash
# gt14_f2src.sh -- PART 1 of the lead's B7416: ONE read by file, no python, no start; words and forecast in gt14_words.txt (8bf03a80).
# It reads: the helper /dev/shm/texel11/texel11_appr.sh (its own lines), the export's config/showcase.json (the names the helper
# takes), the checkout /tmp/vh/game by git (ls-files, status, hash-object) and by sha256sum, and the clone ONLY through git's
# objects (ls-tree and "git show HEAD:references/approved/MANIFEST.sha256"): no file inside the clone's references/approved is opened.
# It writes nothing. Run under "timeout 15".
H=/dev/shm/texel11/texel11_appr.sh; G=/tmp/vh/game; C=/home/user/workspace/VR-Poker; T=/tmp/vh/tip; N="VR Poker - R4 F2 - 2400x1792.png"; t0=$(date +%s)
echo "gt14_f2src.sh | the bound 15 s (timeout from outside) | root free $(df -m / | awk 'NR==2{print $4}') MB | $(TZ=America/Boise date '+%-I:%M:%S %p') MT"
echo "######## (1) THE HELPER'S OWN LINES that say where it reads (its git blob $(git hash-object --no-filters $H)):"
grep -n '^T=\|cp "\$G\|appr.list' $H | cut -c1-260
echo "   the export's name for F2 (config/showcase.json): $(grep -o 'references/approved/[^"]*' $T/config/showcase.json | sort -u | grep -F 'R4 F2')"
P="$G/references/approved/$N"
echo "######## (2) THE PATH IT READS FOR F2: $P"
if [ -f "$P" ]; then echo "   it is a file | a link: $([ -L "$P" ] && echo YES || echo NO) | $(stat -c %s "$P") B | changed $(TZ=America/Boise date -r "$P" '+%b %-d %-I:%M:%S %p') MT | sha256 $(sha256sum "$P" | cut -d' ' -f1)"; else echo "   NOT a file"; fi
echo "   the checkout: $G | git top level: $(git -C $G rev-parse --show-toplevel 2>&1) | HEAD $(git -C $G rev-parse HEAD 2>&1)"
echo "   tracked there (git ls-files -s): $(git -C $G ls-files -s -- "references/approved/$N" 2>&1)"
echo "   git hash-object of the file: $(git hash-object --no-filters "$P" 2>&1)"
echo "   git status --short -- references (every line; none = nothing changed, nothing untracked): [$(git -C $G status --short -- references 2>&1 | tr '\n' ';')]"
echo "   git status --short --ignored -- references: [$(git -C $G status --short --ignored -- references 2>&1 | tr '\n' ';')]"
echo "   the clone's tree at HEAD for that name (git ls-tree; no file opened): $(git -C $C ls-tree HEAD -- "references/approved/$N" 2>&1)"
M=$(git -C $C show "HEAD:references/approved/MANIFEST.sha256" 2>/dev/null | grep -F 'R4 F2')
echo "   the manifest's line for it (from git's object, not the file): $M"
echo "   the file's sha256 is the manifest's: $([ "$(sha256sum "$P" | cut -d' ' -f1)" = "$(echo "$M" | cut -d' ' -f1)" ] && echo YES || echo NO)"
echo "######## (3) EVERY FILE UNDER $G/references (changed, MT | B | tracked | path), and the sha256 of each that is NOT tracked or is changed on Dec 9:"
find $G/references -type f | sort | while IFS= read -r f; do r=${f#$G/}; tr=$(git -C $G ls-files --error-unmatch -- "$r" >/dev/null 2>&1 && echo tracked || echo "NOT TRACKED"); d=$(TZ=America/Boise date -r "$f" '+%b %-d %-I:%M %p')
  x=""; case "$tr$d" in "NOT TRACKED"*|*"Dec 9 "*) x=" | sha256 $(sha256sum "$f" | cut -d' ' -f1)";; esac
  echo "   $d | $(stat -c %s "$f") B | $tr | $f$x"; done
echo "   files in all: $(find $G/references -type f | wc -l) | not tracked: $(git -C $G ls-files --others -- references | wc -l) | links: $(find $G/references -type l | wc -l)"
echo "######## (4) MY PAPERS THAT NAME B7256 (file names alone):"
grep -rl 'B7256' /dev/shm/join1 /dev/shm/texel11 /tmp/vh/u2 2>/dev/null | head -20
echo "######## ended in $(( $(date +%s) - t0 )) s | nothing was written"
