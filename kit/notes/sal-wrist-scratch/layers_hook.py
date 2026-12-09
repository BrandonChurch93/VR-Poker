# SCRATCH hook, never committed (the lead's B4822 (3); laid after stage_hook.py): three more marks of
# globalThis.__zzStage in man.ts's draw ("applyBody", "shoulders" with the yaw in degrees, "breath" with the
# chest's rise in mm), and switches in globalThis.__zzNo that leave one thing out of a draw: body (applyBody),
# yaw (the shoulders' turn on the chest), breath (the chest's rise).
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
Z = '(globalThis as unknown as { __zzStage?: (name: string, said?: string) => void }).__zzStage?.'
NO = '(globalThis as unknown as { __zzNo?: Record<string, boolean> }).__zzNo'
def put(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
put('''    applyBody(body, face);
    order.push("applyBody");
''', '''    if (!''' + NO + '''?.body) applyBody(body, face);
    ''' + Z + '''("applyBody");
    order.push("applyBody");
''')
put('''    yawOnTop(chest, face.shoulders.yaw);
    order.push("shoulders");
    riseOnTop(chest, BREATH_M * Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)) * look);
    order.push("breath");
''', '''    yawOnTop(chest, ''' + NO + '''?.yaw ? 0 : face.shoulders.yaw);
    ''' + Z + '''("shoulders", `yaw ${(face.shoulders.yaw * 180 / Math.PI).toFixed(2)} degrees`);
    order.push("shoulders");
    riseOnTop(chest, ''' + NO + '''?.breath ? 0 : BREATH_M * Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)) * look);
    ''' + Z + '''("breath", `rise ${(BREATH_M * Math.max(-2, Math.min(2, face.breath.chest * face.breath.depth)) * look * 1000).toFixed(2)} mm (chest ${face.breath.chest.toFixed(3)}, depth ${face.breath.depth.toFixed(3)}, look ${look.toFixed(3)}); the step's face read: ${stepRead && stepFace ? "yes" : "no"}`);
    order.push("breath");
''')
put('''      yawOnTop(chest, face.shoulders.yaw);
      const riseLive''', '''      yawOnTop(chest, ''' + NO + '''?.yaw ? 0 : face.shoulders.yaw);
      const riseLive''')
put('''      riseOnTop(chest, Math.abs(riseLive - riseStep) <= STEP_BREATH_RIDE_M ? riseStep : riseLive);
''', '''      riseOnTop(chest, ''' + NO + '''?.breath ? 0 : Math.abs(riseLive - riseStep) <= STEP_BREATH_RIDE_M ? riseStep : riseLive);
''')
open(p, "w").write(s)
