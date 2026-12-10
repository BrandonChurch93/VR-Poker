import sys
src=open(sys.argv[1]).read()
a='import { describe, expect, it } from "vitest";'
assert src.count(a)==1
src=src.replace(a,'import { afterAll, describe, expect, it } from "vitest";\nimport { createHash as zzHash } from "node:crypto";\nimport { writeFileSync as zzWrite } from "node:fs";\nconst ZZ = { wayTicks: 0, differ: 0, d6: 0, d3: 0, governs: 0, governsMost: 0, governsAt: "", differMost: 0, differAt: "", ev: 0, lines: [] as string[], ways: new Set<string>() };\nafterAll(() => {\n  console.log(`ZZR1 card-ticks of Sal on a way ${ZZ.wayTicks}, played other than own ${ZZ.differ}, greatest ${ZZ.differMost.toFixed(6)} at ${ZZ.differAt}; by more than 1e-6 ${ZZ.d6}, by more than 1e-3 ${ZZ.d3}; in his fan with played the lesser by more than 1e-6 (what is drawn is played) ${ZZ.governs}, greatest ${ZZ.governsMost.toFixed(6)} at ${ZZ.governsAt}`);\n  const zzText = ZZ.lines.join("\\n") + "\\n";\n  console.log(`ZZF5 lines ${ZZ.lines.length} (END ${ZZ.lines.filter((l) => l.startsWith("END")).length}, EV ${ZZ.lines.filter((l) => l.startsWith("EV")).length}) sha256 ${zzHash("sha256").update(zzText).digest("hex")}`);\n  if (process.env.ZZ_OUT) zzWrite(process.env.ZZ_OUT, zzText);\n});')
b='import { FAN_WAY_TICKS, SHOW_TURN_TICKS, rowCardPose, showTurnPose, wayFromOf, wayShareOf } from "../src/scenes/table/cards";'
assert src.count(b)==1
src=src.replace(b,b.replace('FAN_WAY_TICKS,','FAN_WAY_TICKS, fanUpOf, salFanUp,'))
c='            const at: [number, number, number] = [e[12]!, e[13]!, e[14]!];\n'
assert src.count(c)==1
blk=c+'''            if (man === "Sal") {
              const zw = before.get(rows[r]!);
              const zs = zw ? Math.hypot(at[0] - zw[0], at[1] - zw[1], at[2] - zw[2]) * 1000 : -1;
              const zt = world.things.list.find((t) => t.id === rows[r])!;
              const zsal = world.men.Sal;
              const zplayed = salFanUp(zsal, world.tick);
              const zown = fanUpOf(zt);
              if (typeof zt.data.fanUp === "number") {
                ZZ.wayTicks += 1;
                const dd = Math.abs(zplayed - zown);
                if (dd > 1e-6) ZZ.d6 += 1;
                if (dd > 1e-3) ZZ.d3 += 1;
                if (zt.data.spot === "fan" && zown - zplayed > 1e-6) {
                  ZZ.governs += 1;
                  if (zown - zplayed > ZZ.governsMost) {
                    ZZ.governsMost = zown - zplayed;
                    ZZ.governsAt = `tick ${world.tick} ${rows[r]} played ${zplayed.toFixed(4)} own ${zown.toFixed(4)} action "${zsal.action}" since ${world.tick - zsal.actionSince}`;
                  }
                }
                if (dd > 1e-9) {
                  ZZ.differ += 1;
                  if (dd > ZZ.differMost) {
                    ZZ.differMost = dd;
                    ZZ.differAt = `tick ${world.tick} ${rows[r]} played ${zplayed.toFixed(4)} own ${zown.toFixed(4)}`;
                  }
                }
              }
              if ((world.tick >= 30960 && world.tick <= 31072) || zs > 40) console.log(`ZZF2 tick ${world.tick} ${rows[r]} step ${zs.toFixed(1)} mm at ${at.map((v) => (v * 1000).toFixed(1)).join(" ")} spot ${String(zt.data.spot)} fanUp ${String(zt.data.fanUp)} played ${zplayed.toFixed(4)} own ${zown.toFixed(4)} action "${zsal.action}" since ${world.tick - zsal.actionSince}`);
            }
'''
src=src.replace(c,blk)
d='        scene.draw(world, SEED);\n        ticks += 1;\n'
assert src.count(d)==1
src=src.replace(d,d+'''        {
          const zzEvents = world.sound.events;
          for (; ZZ.ev < zzEvents.length; ZZ.ev += 1) ZZ.lines.push(`EV ${world.tick} ${JSON.stringify(zzEvents[ZZ.ev])}`);
          const zzWays = new Set<string>();
          for (const t of world.things.list) if (t.kind === "card" && typeof t.data.fanUp === "number") zzWays.add(t.id);
          for (const id of ZZ.ways) if (!zzWays.has(id)) ZZ.lines.push(`END ${world.tick} ${id} ${String(world.things.list.find((t) => t.id === id)?.data.spot)}`);
          ZZ.ways = zzWays;
        }
''')
open(sys.argv[2],"w").write(src)
print("probe written")
