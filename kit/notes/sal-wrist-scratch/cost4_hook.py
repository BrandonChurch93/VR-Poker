p='src/scenes/sal/built/man.ts'; s=open(p).read()
def before(anchor, name):
    global s
    assert s.count(anchor)==1, anchor
    s=s.replace(anchor, '    (globalThis as any).__zzMark?.("%s");\n'%name + anchor)
before("    // 0. The cigar. Into a hand it is taken at the pose", "0 the face's row, the cut sip's state")
before("    // 1. The action writes every bone", "1 the cigar")
before("    // 1b. Sal's shop serve (B368)", "2 the action, the mix, the carry")
before("    // 2. The face. The seat is his own", "3 the serve")
before("    // 3 and 4.\n", "4 the face")
before("    // B1162 (5)(a) & B1288 (4): whenever glass.Sal is standing on the felt", "5 body and head laid, eyes, sip grip")
before("    // B1344 (3): keep Sal's right forearm, cuff, and hand clear of standing roll.Sal.0 and stack.Sal.* on the felt,\n    // and of the stacks he has won", "6 the standing glass's guard")
before("    // Smooth cigar hand-to-mouth return glide", "7 the right arm clear of his money")
a='  const sipRig = makeSipRig(root, body, head, clips, pose);\n'
assert s.count(a)==1
s=s.replace(a,'  const sipRig = ((globalThis as any).__zzWrap ? (globalThis as any).__zzWrap(makeSipRig(root, body, head, clips, pose), "rig.") : makeSipRig(root, body, head, clips, pose)) as ReturnType<typeof makeSipRig>;\n')
a='  const wristGuard = makeWristGuard(options.body);\n'
assert s.count(a)==1
s=s.replace(a,'  const wristGuard = ((globalThis as any).__zzWrap ? (globalThis as any).__zzWrap(makeWristGuard(options.body), "wristGuard.") : makeWristGuard(options.body)) as ReturnType<typeof makeWristGuard>;\n')
a='      const mixPoses = (newest: number | null): void => {\n        poseRaw(base.name, base.step);\n'
assert s.count(a)==1
s=s.replace(a,'      const mixPoses = (newest: number | null): void => {\n        (globalThis as any).__zzMix?.(); (globalThis as any).__zzPose?.(base.name, base.step);\n        poseRaw(base.name, base.step);\n')
a='          poseRaw(seg.pose.name, seg.pose.step);\n'
assert s.count(a)==1
s=s.replace(a,'          (globalThis as any).__zzPose?.(seg.pose.name, seg.pose.step);\n'+a)
a='makeWristGuard(options.body)) as ReturnType<typeof makeWristGuard>;\n'
assert s.count(a)==1
s=s.replace(a,a+'  (globalThis as any).__zzRoot?.(root, options.body);\n')
open(p,'w').write(s)
print('cost4 hooks laid')
