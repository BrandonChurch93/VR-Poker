# B6396 (1): R1's throwaway copy of tests/men.joinread.test.ts. usage: python3 -P copyj.py <out>
import sys
s = open("tests/men.joinread.test.ts").read()
def rep(a, b, n=1):
    global s
    assert s.count(a) == n, (a, s.count(a))
    s = s.replace(a, b)
# 1. the wrap: turnAt too; and for the print the lead asks apart, which world each ask names.
rep('const spied = globalThis as { __joinreadAsked?: number[] | null; __joinreadLook?: { since: number; joins: number } | null };',
    'const spied = globalThis as { __joinreadAsked?: number[] | null; __joinreadPairs?: string[] | null; __joinreadNight?: unknown; __joinreadLook?: { since: number; joins: number } | null };')
rep('''    faceAt: (a: Parameters<typeof real.faceAt>[0]) => {
      if (a.man === "Vince") (globalThis as { __joinreadAsked?: number[] | null }).__joinreadAsked?.push(a.tick);
      return real.faceAt(a);
    },
''', '''    faceAt: (a: Parameters<typeof real.faceAt>[0]) => {
      if (a.man === "Vince") (globalThis as { __joinreadAsked?: number[] | null }).__joinreadAsked?.push(a.tick);
      if (a.man === "Vince") { const g = globalThis as { __joinreadPairs?: string[] | null; __joinreadNight?: unknown }; g.__joinreadPairs?.push(`${a.tick}:${a.world === g.__joinreadNight ? "night" : "row"}:whole`); }
      return real.faceAt(a);
    },
    // R1 (B6396 (1)): the asks of the turn alone are written down too.
    turnAt: (a: Parameters<typeof real.turnAt>[0]) => {
      if (a.man === "Vince") (globalThis as { __joinreadAsked?: number[] | null }).__joinreadAsked?.push(a.tick);
      if (a.man === "Vince") { const g = globalThis as { __joinreadPairs?: string[] | null; __joinreadNight?: unknown }; g.__joinreadPairs?.push(`${a.tick}:${a.world === g.__joinreadNight ? "night" : "row"}:turn`); }
      return real.turnAt(a);
    },
''')
rep('  const world = night.engine.world as World;\n  const held = new Map<string, unknown>();',
    '  const world = night.engine.world as World;\n  spied.__joinreadNight = world;\n  const held = new Map<string, unknown>();')
rep('    spied.__joinreadAsked = [];\n', '    spied.__joinreadAsked = [];\n    spied.__joinreadPairs = [];\n', 2)
rep('    const body = ticksOf(spied.__joinreadAsked);\n', '    const body = ticksOf(spied.__joinreadAsked);\n    const bodyPairs = spied.__joinreadPairs ?? [];\n')
rep('    const sum = ticksOf(spied.__joinreadAsked);\n', '    const sum = ticksOf(spied.__joinreadAsked);\n    const sumPairs = spied.__joinreadPairs ?? [];\n')
rep('    spied.__joinreadAsked = null;\n    ticks++;\n', '''    spied.__joinreadAsked = null;
    spied.__joinreadPairs = null;
    // R1's print apart (no bar): on which ticks two worlds were asked (the night's and the row's, for the breath).
    const kinds = (p: string[], reader?: string) => new Set(p.filter((x) => !reader || x.endsWith(reader)).map((x) => x.split(":")[1]));
    const tickWorld = (p: string[]) => [...new Set(p.map((x) => x.split(":").slice(0, 2).join(":")))].sort();
    const bTwo = kinds(bodyPairs).size > 1, sTwo = kinds(sumPairs).size > 1;
    if (bTwo) r1.bodyTwo++;
    if (sTwo) r1.sumTwo++;
    r1.bodyWhole += bodyPairs.filter((x) => x.endsWith(":whole")).length;
    r1.bodyTurn += bodyPairs.filter((x) => x.endsWith(":turn")).length;
    r1.bodyTurnRow += bodyPairs.filter((x) => x.endsWith(":row:turn")).length;
    r1.bodyTurnNight += bodyPairs.filter((x) => x.endsWith(":night:turn")).length;
    r1.sumTurn += sumPairs.filter((x) => x.endsWith(":turn")).length;
    if (bodyPairs.some((x) => x.endsWith(":turn"))) r1.turnTicks++;
    const bw = tickWorld(bodyPairs), sw = tickWorld(sumPairs);
    if (bw.length !== sw.length || bw.some((x, i) => x !== sw[i])) {
      r1.worldDiffer++;
      if (sTwo) r1.worldDifferTwo++;
      if (!r1.firstWorld) r1.firstWorld = `tick ${tick}, "${world.men.Vince.action}" since ${since}: his body asks ${bw.join(", ")}; his sum ${sw.join(", ")}`;
    }
    if (body.length !== sum.length || body.some((t, i) => t !== sum[i])) { if (sTwo) r1.differTwo++; else r1.differRest++; }
    ticks++;
''')
rep("  const ran: string[] = [];\n", "  const ran: string[] = [];\n  const r1 = { bodyTwo: 0, sumTwo: 0, bodyWhole: 0, bodyTurn: 0, bodyTurnRow: 0, bodyTurnNight: 0, sumTurn: 0, turnTicks: 0, worldDiffer: 0, worldDifferTwo: 0, differTwo: 0, differRest: 0, firstWorld: \"\" };\n")
rep("  return { ticks, unseen, differ, joined, joinedDiffer, yaw };\n", '''  console.log(
    `JOINREAD-R1 seed ${seed}: of ${bodyAsks} asks by his body ${r1.bodyWhole} are of the whole face and ${r1.bodyTurn} of the turn alone (${r1.bodyTurnRow} of the row's world, ${r1.bodyTurnNight} of the night's), on ${r1.turnTicks} ticks; his sum asks the turn alone ${r1.sumTurn} times; ` +
      `two worlds are asked on a tick by his body on ${r1.bodyTwo} ticks and by his sum on ${r1.sumTwo}; the ticks asked differ on ${r1.differTwo} of the ticks on which his sum asks two worlds and on ${r1.differRest} of the rest; ` +
      `the ticks asked WITH the world each is asked of differ on ${r1.worldDiffer} ticks (${r1.worldDifferTwo} of them where his sum asks two worlds)` + (r1.firstWorld ? `; the first: ${r1.firstWorld}` : ""),
  );
  return { ticks, unseen, differ, joined, joinedDiffer, yaw };
''')
open(sys.argv[1], "w").write(s)
print("copy written", sys.argv[1], len(s), "bytes")
