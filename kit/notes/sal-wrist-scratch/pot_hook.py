# SCRATCH (the lead's B3926: "pull in the pot", a print of where its ms go before any change). Marks and timers
# in src/scenes/sal/built/man.ts as it stands with the copy-back (50294ae1): the draw's sections, the rigs'
# calls (sipRig, wristGuard, headFit), the tree updates and the local functions of the mix, each inclusive.
# Read by zz.pot (ACT="pull in the pot"). Undo: git checkout -- src/scenes/sal/built/man.ts
p='src/scenes/sal/built/man.ts'; s=open(p).read()
G='(globalThis as any)'
def before(anchor, name):
    global s
    assert s.count(anchor)==1, anchor
    s=s.replace(anchor, '    %s.__zzMark?.("%s");\n'%(G,name) + anchor)
before("    // 0. The cigar. Into a hand it is taken at the pose", "0 the face's row, the cut sip's state")
before("    // 1. The action writes every bone", "1 the cigar")
before("    // 1b. Sal's shop serve (B368)", "2 the action, the mix, the carry")
before("    // 2. The face. The seat is his own", "3 the serve")
before("    // 3 and 4.\n", "4 the face")
before("    // B1162 (5)(a) & B1288 (4): whenever glass.Sal is standing on the felt", "5 body and head laid, eyes, sip grip")
before("    // B1344 (3): keep Sal's right forearm, cuff, and hand clear of standing roll.Sal.0 and stack.Sal.* on the felt,\n    // and of the stacks he has won", "6 the standing glass's guard")
before("    // Smooth cigar hand-to-mouth return glide", "7 the right arm clear of his money")
def wrapobj(a, make, pre):
    global s
    assert s.count(a)==1, a
    s=s.replace(a, a.split(' = ')[0] + ' = (%s.__zzWrap ? %s.__zzWrap(%s, "%s") : %s) as ReturnType<typeof %s>;\n'%(G,G,make,pre,make,make.split('(')[0]))
wrapobj('  const sipRig = makeSipRig(root, body, head, clips, pose);\n', 'makeSipRig(root, body, head, clips, pose)', 'rig.')
wrapobj('  const wristGuard = makeWristGuard(options.body);\n', 'makeWristGuard(options.body)', 'wristGuard.')
wrapobj('  const headFit = makeHeadFit(root, body, head, clips, poseBase, c);\n', 'makeHeadFit(root, body, head, clips, poseBase, c)', 'headFit.')
a='makeWristGuard(options.body)) as ReturnType<typeof makeWristGuard>;\n'
assert s.count(a)==1
s=s.replace(a,a+'  %s.__zzRoot?.(root, options.body);\n'%G)
def timed(header, name):
    # `const NAME = (` at its indent becomes a timing wrapper in front of the function, now NAME__0.
    global s
    assert s.count(header)==1, header
    ind = header[:len(header)-len(header.lstrip())]
    fn = header.strip().split(' ')[1]
    w = '%sconst %s = (...zzA: any[]): any => { const zz0 = performance.now(); const zzV = (%s__0 as any)(...zzA); %s.__zzW?.("%s", performance.now() - zz0); return zzV; };\n' % (ind, fn, fn, G, name)
    s=s.replace(header, w + header.replace('const %s = ('%fn, 'const %s__0 = ('%fn))
timed('  const poseRaw = (name: string, step: number): void => {\n', 'poseRaw')
timed('  const liftBlendClearance = (onlySide?: "L" | "R", salStacksTopY = 0, restRightWeight = 0, stackShare = 1): void => {\n', 'liftBlendClearance')
timed('  const reachWrist = (arm: { upper: THREE.Object3D | null; fore: THREE.Object3D | null; hand: THREE.Object3D | null }, target: THREE.Vector3): void => {\n', 'reachWrist')
timed('  const restRightHandOnRail = (name: string, step: number): void => {\n', 'restRightHandOnRail')
timed('  const clearSip3HandCross = (name: string, step: number): void => {\n', 'clearSip3HandCross')
timed('      const outOfGlass = (p: Now): void => {\n', 'outOfGlass (inside a posing)')
timed('      const posePosed = (p: Now): void => {\n', 'a pose made with its guards')
timed('      const posed = (p: Now): void => {\n', 'posed (made or copied back)')
timed('      const mixPoses = (newest: number | null): void => {\n', 'mixPoses')
a='          writePosed(e.n);\n          if (posedCheck.on) {\n'
assert s.count(a)==1
s=s.replace(a, '          %s.__zzW?.("a pose copied back", 0);\n'%G + a)
open(p,'w').write(s)
print('pot hooks laid')
