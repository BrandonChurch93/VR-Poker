# SCRATCH trial (B4222 (4)): in man.ts's mixPoses the whole man's tree is not built before the hands' places are
# read; three's getWorldPosition builds the hand's own chain of parents itself (updateWorldMatrix(true, false)).
# The build at the mix's end (before reachWrist) stays. Run from the repo's root; revert with git checkout.
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
a = """        posed(base);
        if (straight) {
          root.updateMatrixWorld(true);
          for (const arm of reachArms) arm.hand?.getWorldPosition(arm.at);
        }
"""
b = """        posed(base);
        if (straight) {
          for (const arm of reachArms) arm.hand?.getWorldPosition(arm.at);
        }
"""
c = """          if (straight) {
            root.updateMatrixWorld(true);
            for (const arm of reachArms) if (arm.hand) arm.at.lerp(arm.hand.getWorldPosition(_v), w);
          }
"""
d = """          if (straight) {
            for (const arm of reachArms) if (arm.hand) arm.at.lerp(arm.hand.getWorldPosition(_v), w);
          }
"""
assert s.count(a) == 1 and s.count(c) == 1
open(p, "w").write(s.replace(a, b).replace(c, d))
print("two builds taken out of mixPoses")
