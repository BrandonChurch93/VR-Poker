p='src/scenes/sal/built/sip.ts'
s=open(p).read()
old="""        const gm = gripShare * u;
"""
new="""        // The grip's weight in the push. While the mix is still mostly the sip's (the share from 0.8 up: the
        // step of the cut and the two after it in a mix of 9 steps) the weight is the share alone, so the push
        // is continuous with the sip's own guard the step before (share 1) and turns with the mix; by `u` from
        // the first of those steps, the direction changed its side in one step where his chest stood low
        // (tests/scene.sal.walkhome-seeds: 66.2 mm on seed 8, the seventh cutter, a sip cut at its step 8).
        // Under a share of 0.7 the weight is share x `u` as it stood, to the bit; between, a line.
        const held = Math.max(0, Math.min(1, (gripShare - 0.7) / 0.1));
        const gm = gripShare * Math.max(0, Math.min(1, (nearDx + 0.04 + 0.12 * held) / 0.12));
"""
assert s.count(old)==1
open(p,'w').write(s.replace(old,new))
