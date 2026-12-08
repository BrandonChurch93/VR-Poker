#!/bin/bash
for a in "$@"; do case "$(realpath -m -- "$a" 2>/dev/null)/" in */references/approved/*) echo "STOPPED: $a resolves under references/approved (B3428 (3)); copy it to /tmp and name the copy"; exit 9;; esac; done
# laytree.sh <commit>: lays a commit's files into /tmp/wt231 by files (no git checkout there: its HEAD is an older commit and the tree holds only what the
# tests read, for the disk). The files that differ between the tip laid before (/tmp/mi/inhand.commit) and the named commit are written or taken away; then
# every file on disk there that the named commit holds is read back by blob, and the count of files that differ is printed (0 wanted). The tree's out/,
# references/, node_modules/ and .tools/ are links to the clone's own: nothing is written or read under them (on Dec 8 at 1:12 AM this tool's first form
# read references/ back by blob through the link and its hand-made mend wrote four files of out/night into the clone; put back at 1:55 AM).
# Dec 8, 10:10 AM (B3824 (6)): the list of linked folders was written by hand and left out audio/sfx and audio/music, so two sound files of the join's tip
# were written through the link into the clone (untracked there, never added; taken out again). The list is now read off the tree itself: every folder
# under /tmp/wt231 that is a link (node_modules' own inside links aside), and out/; a file under one of them is not laid and not read back. A file that is
# itself a link (audio/sfx is now a folder of links to the clone's files, one a file) is taken away before it is written, so nothing is written through it.
C=$(git -C /home/user/workspace/VR-Poker rev-parse $1); O=$(cat /tmp/mi/inhand.commit); W=/home/user/workspace/VR-Poker; cd /tmp/wt231 || exit 1
{ echo out; find . -path ./node_modules -prune -o -type l -xtype d -print | sed 's|^\./||'; [ -L node_modules ] && echo node_modules; } | sort -u > /tmp/mi/lay.links
under() { while read -r l; do case "$1" in "$l"/*) return 0;; esac; done < /tmp/mi/lay.links; return 1; }
git -C $W diff --name-status --no-renames $O $C | while IFS=$'\t' read -r s f; do
  if under "$f"; then echo "not laid (under a linked folder): $f"; continue; fi
  if [ "$s" = D ]; then rm -f "$f"; else mkdir -p "$(dirname "$f")"; rm -f "$f"; git -C $W cat-file blob "$C:$f" > "$f"; fi
done
echo $C > /tmp/mi/inhand.commit
git -C $W ls-tree -r $C | awk -F'\t' 'NR==FNR {L[$0]; next} {k = 0; for (l in L) if (index($2, l "/") == 1) k = 1; if (!k) print}' /tmp/mi/lay.links - | awk -F'\t' '{split($1, a, " "); print a[3] "\t" $2}' | sort -k2 > /tmp/mi/lay.want
cut -f2 /tmp/mi/lay.want | while read -r f; do [ -f "$f" ] && echo "$f"; done > /tmp/mi/lay.have
git hash-object --stdin-paths < /tmp/mi/lay.have | paste - /tmp/mi/lay.have | sort -k2 > /tmp/mi/lay.got
echo "laid $C: files on disk that the commit holds $(wc -l < /tmp/mi/lay.have) of $(wc -l < /tmp/mi/lay.want); differing by blob $(join -1 2 -2 2 -t $'\t' /tmp/mi/lay.got /tmp/mi/lay.want | awk -F'\t' '$2 != $3' | wc -l)"
join -1 2 -2 2 -t $'\t' /tmp/mi/lay.got /tmp/mi/lay.want | awk -F'\t' '$2 != $3 {print $1}' | head -8
