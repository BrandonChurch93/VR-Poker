# SCRATCH hook, never committed (the lead's B4791 (3); laid after stage_hook.py): two more marks of
# globalThis.__zzStage in man.ts's mix, so that a call of the standing glass's guard can be told by the reading it
# was made in: "posing <name>@<step>" where a pose of the mix is posed for the first time in a draw, and "half"
# where the mix has been read at its half (before the lift and the glass's guard run on that reading).
p = "src/scenes/sal/built/man.ts"
s = open(p).read()
Z = '(globalThis as unknown as { __zzStage?: (name: string, said?: string) => void }).__zzStage?.'
def put(old, new):
    global s
    assert s.count(old) == 1, old
    s = s.replace(old, new)
put('''      const posePosed = (p: Now): void => {
        poseRaw(p.name, p.step);
''', '''      const posePosed = (p: Now): void => {
        ''' + Z + '''(`posing ${p.name}@${p.step}`);
        poseRaw(p.name, p.step);
''')
put('''      mixPoses(0.5);
      root.updateMatrixWorld(true);
      for (const arm of reachArms) arm.hand?.getWorldPosition(arm.shed);
''', '''      mixPoses(0.5);
      ''' + Z + '''("the mix read at its half");
      root.updateMatrixWorld(true);
      for (const arm of reachArms) arm.hand?.getWorldPosition(arm.shed);
''')
open(p, "w").write(s)
