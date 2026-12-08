import sys,subprocess
out=set(sys.argv[1]) if len(sys.argv)>1 else set()
subprocess.run("git checkout src/shop/system.ts src/shop/buying.ts src/game/system.ts src/game/game.ts",shell=True,check=True,capture_output=True)
def sub(p,a,b):
    s=open(p).read(); assert s.count(a)==1,(p,a); open(p,'w').write(s.replace(a,b))
if 'A' in out: sub('src/shop/system.ts','if (!gate.nightOver && (inputPresses.length > 0','if ((inputPresses.length > 0')
if 'B' in out: sub('src/shop/buying.ts','if (!active && !gate.takeOffRuns && !gate.level1TalkActive && !gate.salDealing && !gate.nightOver) {','if (!active && !gate.takeOffRuns && !gate.level1TalkActive && !gate.salDealing) {')
if 'C' in out: sub('src/shop/buying.ts','  const givenBack: GivenBack[] = [];\n  if (gate.nightOver) {','  const givenBack: GivenBack[] = [];\n  if (false as boolean) {')
if 'D' in out: sub('src/game/system.ts','      if (!night.over) {\n        // B1379 (1)','      if (true as boolean) {\n        // B1379 (1)')
if 'E' in out: sub('src/game/game.ts','    if (!this.started || this.nightOver) return false;\n    const counted = this.playerDoes(input);','    if (!this.started) return false;\n    const counted = this.playerDoes(input);')
