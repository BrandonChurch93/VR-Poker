# Per draw, the whole night of seed 2 on film: the whole-man builds on the tree as it is, then with mend_mixtree.py laid; the trial is taken back out.
cd /home/user/workspace/VR-Poker
DUMP=/tmp/zz/mantree.ticks.before.txt sh /tmp/zz/mantree.sh tb
python3 /tmp/zz/mend_mixtree.py > /dev/null
DUMP=/tmp/zz/mantree.ticks.after.txt sh /tmp/zz/mantree.sh ta
git checkout -q -- src/scenes/sal/built/man.ts
touch /tmp/zz/mantree_ticks.done
