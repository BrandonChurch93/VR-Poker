# SCRATCH, not committed (named in Report 180): in wrist.ts's swing-clear the forearms alone are turned between
# two readings of the hands, and the whole body's tree was built again for each try (up to 17 in a call). The
# tree is current from the guard's own update before the first reading; so only the turned forearms' own
# subtrees are built again: the same arithmetic on the same numbers for every object under them, and no other
# object's numbers have changed. Undo: git checkout -- src/scenes/sal/built/wrist.ts
p='src/scenes/sal/built/wrist.ts'; s=open(p).read()
a='''      forearmL.quaternion.copy(qBaseForeL).multiply(qStep);
    }
    root.updateMatrixWorld(true);
    return minHandDistSq();
'''
assert s.count(a)==1
s=s.replace(a,'''      forearmL.quaternion.copy(qBaseForeL).multiply(qStep);
    }
    if (clampedR) forearmR.updateMatrixWorld(true);
    if (clampedL) forearmL.updateMatrixWorld(true);
    return minHandDistSq();
''')
a='''      forearmR.quaternion.copy(qBaseForeR);
      forearmL.quaternion.copy(qBaseForeL);
      root.updateMatrixWorld(true);
'''
assert s.count(a)==1
s=s.replace(a,'''      forearmR.quaternion.copy(qBaseForeR);
      forearmL.quaternion.copy(qBaseForeL);
      forearmR.updateMatrixWorld(true);
      forearmL.updateMatrixWorld(true);
''')
open(p,'w').write(s)
print('wrist tree scratch laid')
