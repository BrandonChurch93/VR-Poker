#!/bin/bash
# c194.sh <print limit>  -- B6923 (1): by file alone, READ ONLY. The WHAT_THIS_IS.md of the scratch commit 7fd82c7c9f53
# (pipeline/heads/donnie/tripo/second_builder/scratch_b6609/WHAT_THIS_IS.md) and the script(s) it names, IF their bytes
# stand on this machine: which file and line makes the numbers of the NORMAL steps and from what it reckons them.
# The head's files are his builder's: no line changed, nothing fetched (GIT_NO_LAZY_FETCH=1), nothing deleted.
# Blob ids come from my print c188.tree.txt (ls-tree of that commit). Bytes are looked for in the git folders I know
# (main clone, /tmp/wtJ, /tmp/wt26, /tmp/h6640) and as plain files in their work trees. Contents are read ONLY of the
# md and of the .py files it names; of the other files of second_builder only whether their bytes stand here (no content).
# Prints: c194.full.txt (all), c194.what.txt (the md, numbered), c194.script.<name>.txt (each named script, numbered),
# c194.here.txt (paths of second_builder and b6609 whose bytes stand here). Copies under /tmp/l99/c194files.
L=${1:?print limit}; S0=$(date +%s); O=/tmp/l99/c194.full.txt; TR=/tmp/l99/c188.tree.txt; D=/tmp/l99/c194files
WP=pipeline/heads/donnie/tripo/second_builder/scratch_b6609/WHAT_THIS_IS.md
REPOS="/home/user/workspace/vr-poker /tmp/wtJ /tmp/wt26 /tmp/h6640"
G() { (cd "$1" && shift && GIT_NO_LAZY_FETCH=1 timeout 20 git --no-optional-locks "$@" 2>/dev/null); }
mkdir -p $D
{
[ -s $TR ] || { echo "STOPPED: my print c188.tree.txt is wanting"; }
# which blobs of second_builder and of the b6609 paths stand in some git folder here (ids only, no content)
grep -E 'second_builder/|b6609' $TR | awk '{print $3}' | sort -u > $D/ids.txt
: > $D/have.txt
for r in $REPOS; do [ -e $r/.git ] || continue; G $r cat-file --batch-check < $D/ids.txt | awk -v r=$r '$2!="missing" && NF>=3 {print $1, r}' >> $D/have.txt; done
grep -E 'second_builder/|b6609' $TR | awk 'NR==FNR{if(!($1 in h))h[$1]=$2;next} {split($0,a,"\t"); split(a[1],f," "); if(f[3] in h) print substr(f[3],1,8) " " a[2] " (" h[f[3]] ")"}' $D/have.txt - > /tmp/l99/c194.here.txt
hereof() { awk -v id="$1" '$1==id{print $2; exit}' $D/have.txt; }   # first folder holding that blob
id=$(grep "	$WP\$" $TR | awk '{print $3}')
echo "WHAT_THIS_IS.md AS COMMIT 7fd82c7c9f53 LISTS IT (my print c188.tree.txt): blob ${id:0:8}"
for r in $REPOS; do [ -e $r/.git ] || continue; has=NO; [ -n "$id" ] && G $r cat-file -e $id && has=YES; f=no; [ -f $r/$WP ] && f="yes, sha256 $(sha256sum $r/$WP | cut -c1-8)"; echo "   its bytes in $r: $has; as a plain file in that work tree: $f"; done
FOUND=$(hereof "$id")
if [ -n "$id" ] && [ -n "$FOUND" ]; then
  G $FOUND cat-file blob $id > $D/WHAT_THIS_IS.md
  echo "READ from $FOUND: $(wc -l < $D/WHAT_THIS_IS.md) lines, $(wc -c < $D/WHAT_THIS_IS.md) bytes, sha256 $(sha256sum $D/WHAT_THIS_IS.md | cut -c1-8). All of it, numbered, in c194.what.txt. Its first lines:"
  grep -n '' $D/WHAT_THIS_IS.md | cut -c1-240 > /tmp/l99/c194.what.txt
  head -14 /tmp/l99/c194.what.txt | cut -c1-190 | sed 's/^/   | /'
  echo "   its lines with NORMAL or normal: $(grep -ci 'normal' $D/WHAT_THIS_IS.md)"
  grep -ni 'normal' $D/WHAT_THIS_IS.md | head -8 | cut -c1-190 | sed 's/^/   | /'
  grep -oE '[A-Za-z0-9_./-]*[A-Za-z0-9_]\.py' $D/WHAT_THIS_IS.md | sort -u > $D/named.txt
  echo "SCRIPTS IT NAMES (.py): $(wc -l < $D/named.txt)"
  while read -r nm; do b=$(basename "$nm"); n=0
    while IFS= read -r line; do [ -z "$line" ] && continue; n=$((n+1)); p=${line#*	}; bid=$(echo "$line" | awk '{print $3}'); w=$(hereof "$bid")
      if [ -z "$w" ]; then for r in $REPOS; do G $r cat-file -e $bid && { w=$r; break; }; done; fi
      if [ -n "$w" ]; then S=$D/$b; G $w cat-file blob $bid > $S; grep -n '' $S | cut -c1-240 > /tmp/l99/c194.script.$b.txt
        echo "   $nm -> $p blob ${bid:0:8}: bytes here ($w). $(wc -l < $S) lines, sha256 $(sha256sum $S | cut -c1-8); lines with NORMAL: $(grep -c 'NORMAL' $S); with normal in any case: $(grep -ci 'normal' $S). Numbered in c194.script.$b.txt"
        grep -n 'NORMAL' $S | head -14 | cut -c1-185 | sed 's/^/      /'
        echo "      defs: $(grep -cE '^ *def ' $S); defs with normal in the name:"; grep -nE '^ *def [A-Za-z_0-9]*[Nn]ormal' $S | head -6 | cut -c1-175 | sed 's/^/      DEF /'
      else echo "   $nm -> $p blob ${bid:0:8}: ITS BYTES DO NOT STAND HERE. NOT READ."; fi
    done <<EOF
$(grep -E "(/|	)$b\$" $TR)
EOF
    [ -z "$(grep -E "(/|	)$b\$" $TR)" ] && echo "   $nm: no path of that commit's tree ends in $b"
  done < $D/named.txt
  echo "OTHER FILES IT NAMES (.json, .glb, .md, .txt, .sh): $(grep -oE '[A-Za-z0-9_./-]*[A-Za-z0-9_]\.(json|glb|md|txt|sh)' $D/WHAT_THIS_IS.md | sort -u | wc -l)"
  grep -oE '[A-Za-z0-9_./-]*[A-Za-z0-9_]\.(json|glb|md|txt|sh)' $D/WHAT_THIS_IS.md | sort -u | head -8 | cut -c1-180 | sed 's/^/   /'
else
  echo "WHAT_THIS_IS.md: ITS BYTES DO NOT STAND ON THIS MACHINE (none of those folders, no plain file). NOT READ. So the script it names is not known from it."
fi
echo "WHETHER THE BYTES STAND HERE, ids only, no content read:"
echo "   .py under pipeline/heads/donnie/tripo/second_builder in that tree: $(grep -E 'tripo/second_builder/.*\.py$' $TR | wc -l); with bytes here: $(grep -cE 'tripo/second_builder/.*\.py \(' /tmp/l99/c194.here.txt)"
echo "   of them with normal in the name: $(grep -E 'tripo/second_builder/' $TR | grep -ciE 'normal[^/]*\.py$'); with bytes here: $(grep -E 'tripo/second_builder/' /tmp/l99/c194.here.txt | grep -ciE 'normal[^/]*\.py \(')"
grep -E 'tripo/second_builder/' /tmp/l99/c194.here.txt | grep -iE 'normal[^/]*\.py \(' | head -6 | cut -c1-190 | sed 's/^/      /'
echo "   paths with b6609 in that tree: $(grep -c 'b6609' $TR); with bytes here: $(grep -c 'b6609' /tmp/l99/c194.here.txt). Those that are not .json:"
grep 'b6609' $TR | grep -v '\.json$' | while IFS= read -r line; do p=${line#*	}; bid=$(echo "$line" | awk '{print $3}'); w=$(hereof "$bid"); echo "      ${bid:0:8} $p: bytes here ${w:-NO}"; done | head -8 | cut -c1-190
echo "   all paths of second_builder or b6609 with bytes here: $(wc -l < /tmp/l99/c194.here.txt) of $(grep -cE 'second_builder/|b6609' $TR) (list in c194.here.txt)"
echo "Nothing of the head's changed. Nothing fetched. Nothing deleted. SECONDS: $(( $(date +%s) - S0 ))"
echo "COUNT NAMES: far dots film at least 0, 71, 78, 0 by the old rule on the list; 0, 78, 93, 0 by the old rule with the box;"
echo "   0, 58, 66, 0 by what the stills draw. Rough 6, 1, 4, 2. The base's; the trial's own not shown by a draw."
} > "$O" 2>&1
N=$(wc -l < "$O"); head -n "$L" "$O" | cut -c1-200; LEFT=$(( N > L ? N - L : 0 )); echo "($LEFT lines left out of $N; limit $L)"
