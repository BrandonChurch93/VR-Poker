# SCRATCH hook, never committed: man.ts calls globalThis.__zzStage(name, said) at five points of a draw, so that a
# scratch can read where a bone stands after each part (the mix, the half's shed, the lift, the face and body, the
# standing glass's guard).
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
Z = '(globalThis as unknown as { __zzStage?: (name: string, said?: string) => void }).__zzStage?.'
def put(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
put('''      mixPoses(null);
      const w0 = blendChain[0]!.weight;
''', '''      mixPoses(null);
      ''' + Z + '''("mix", `base ${base.name}@${base.step}; chain ${blendChain.map((b) => `${b.pose.name}@${b.pose.step}:${b.weight.toFixed(3)}`).join(", ")}`);
      const w0 = blendChain[0]!.weight;
''')
put('''      const blendRestW = idleNow ? (blendChain[0]?.weight ?? 1) : restRightNow;
''', '''      ''' + Z + '''("shed");
      const blendRestW = idleNow ? (blendChain[0]?.weight ?? 1) : restRightNow;
''')
put('''    root.updateMatrixWorld(true);
    order.push("action");
''', '''    root.updateMatrixWorld(true);
    ''' + Z + '''("action");
    order.push("action");
''')
put('''    const sipRowNow = now.as === "PLAYS" ? SIP_GLASS_WINDOWS[now.name] : undefined;
    const glassCarriedNow =
''', '''    ''' + Z + '''("body");
    const sipRowNow = now.as === "PLAYS" ? SIP_GLASS_WINDOWS[now.name] : undefined;
    const glassCarriedNow =
''')
put('''    if (stepRead) {
      // The live face again: his chest as the live face has it''', '''    ''' + Z + '''("glass");
    if (stepRead) {
      // The live face again: his chest as the live face has it''')
open(p, "w").write(s)
