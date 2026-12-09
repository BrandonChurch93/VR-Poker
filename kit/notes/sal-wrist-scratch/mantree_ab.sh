# The count of whole-man builds from above on the tree as it is (before), then with mend_mixtree.py laid (after); the trial is taken back out at the end.
cd /home/user/workspace/VR-Poker
sh /tmp/zz/mantree.sh before2
python3 /tmp/zz/mend_mixtree.py > /dev/null
sh /tmp/zz/mantree.sh after2
git checkout -q -- src/scenes/sal/built/man.ts
touch /tmp/zz/mantree_ab.done
