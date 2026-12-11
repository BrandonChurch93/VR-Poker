# B6137 (3): a scratch copy of tests/men.wrists60.test.ts that, beside what the file does, chains a sha256 over every
# number drawn on every tick of a night: what drawAt gives of each man (JSON of its face, now, drawn, breathM, sipOff, breathAct), the place of
# each wrist (three numbers, as JavaScript prints them), and on every 8th tick the game's head sum of each man
# (headDrawnAt and headDrawnNextAt, JSON). Prints the three sums at the night's end and a mark every 10,000 ticks.
# Prints alone; no source file changed; the copy's own clock is 3,600 s (it is not a row). Removed after the run.
s = open("tests/men.wrists60.test.ts").read()
def sub(a, b):
    global s
    assert s.count(a) == 1, (a[:60], s.count(a))
    s = s.replace(a, b)
sub('import * as THREE from "three";\n', 'import * as THREE from "three";\nimport { createHash } from "node:crypto";\nimport { headDrawnAt as hv, headDrawnNextAt as hvn } from "../src/scenes/vince/built/headdrawn";\nimport { headDrawnAt as hd, headDrawnNextAt as hdn } from "../src/scenes/donnie/built/headdrawn";\n')
sub("    while (!world.game.over && world.tick < 400_000) {\n      night.engine.step(1);\n",
    "    const H = { face: createHash(\"sha256\"), wrist: createHash(\"sha256\"), head: createHash(\"sha256\") };\n    const marks: string[] = [];\n    while (!world.game.over && world.tick < 400_000) {\n      night.engine.step(1);\n      if (world.tick % 10000 === 0) marks.push(`${world.tick}:${H.face.copy().digest(\"hex\").slice(0, 10)}/${H.wrist.copy().digest(\"hex\").slice(0, 10)}/${H.head.copy().digest(\"hex\").slice(0, 10)}`);\n")
sub("        const shown = seated.men[m].drawAt(world, world.tick);\n",
    "        const shown = seated.men[m].drawAt(world, world.tick);\n        H.face.update(JSON.stringify({ face: shown.face ?? null, now: shown.now, drawn: shown.drawn, breathM: shown.breathM, sipOff: shown.sipOff, breathAct: shown.breathAct ?? null }));\n        if (world.tick % 8 === 0) H.head.update(JSON.stringify(m === \"Vince\" ? [hv(world, world.tick, config), hvn(world, world.tick, config)] : [hd(world, world.tick, config), hdn(world, world.tick, config)]));\n")
sub("          seated.bones[m][side].getWorldPosition(p);\n",
    "          seated.bones[m][side].getWorldPosition(p);\n          H.wrist.update(`${p.x},${p.y},${p.z};`);\n")
sub("    console.log(`MEASURED seed ${seed}, list read",
    "    console.log(`B6137H seed ${seed} | last tick ${world.tick} | face ${H.face.digest(\"hex\")} | wrists ${H.wrist.digest(\"hex\")} | head ${H.head.digest(\"hex\")} | marks ${marks.join(\" \")}`);\n    console.log(`MEASURED seed ${seed}, list read")
sub("  }, 600_000);\n", "  }, 3_600_000);\n")
open("tests/zz_b6137_h.test.ts", "w").write(s)
print("copy made")
