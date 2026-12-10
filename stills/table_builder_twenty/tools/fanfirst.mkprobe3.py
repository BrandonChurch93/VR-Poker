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
e='const SEED = 2;'
assert src.count(e)==1
src=src.replace(e,'const SEED = Number(process.env.ZZ_SEED ?? 2);')
f='for (let i = 0; i < 400000 && !world.game.over; i++) {'
assert src.count(f)==1
src=src.replace(f,'for (let i = 0; i < Number(process.env.ZZ_LAST ?? 400000) && !world.game.over; i++) {')
g='            if (man === "Sal") {\n'
assert src.count(g)==1
src=src.replace(g,'''            {
              // The tick a man's fan turns, read from the world: the card has no way on it on that tick and has one on the next.
              const zw2 = before.get(rows[r]!);
              const zs2 = zw2 ? Math.hypot(at[0] - zw2[0], at[1] - zw2[1], at[2] - zw2[2]) * 1000 : -1;
              const zt2 = world.things.list.find((t) => t.id === rows[r])!;
              const zhas = typeof zt2.data.fanUp === "number";
              const zwas = ZZT.was.get(rows[r]!);
              if (zhas && zwas && !zwas.has && zwas.tick === world.tick - 1 && zwas.step >= 0) {
                const zm = ZZT.by[man];
                zm.n += 1;
                if (zwas.step > 60) zm.over += 1;
                if (zwas.step > zm.most) {
                  zm.most = zwas.step;
                  zm.at = `tick ${zwas.tick} ${rows[r]} ${zwas.spot} doing "${zwas.action}" since ${zwas.since}; the next tick's step ${zs2.toFixed(1)} mm`;
                }
                if (zs2 > zm.next) {
                  zm.next = zs2;
                  zm.nextAt = `tick ${world.tick} ${rows[r]}`;
                }
              }
              ZZT.was.set(rows[r]!, { has: zhas, tick: world.tick, step: zs2, spot: String(zt2.data.spot), action: world.men[man].action, since: world.tick - world.men[man].actionSince });
            }
'''+g)
h='const ZZ = {'
assert src.count(h)==1
src=src.replace(h,'''const ZZT = { was: new Map<string, { has: boolean; tick: number; step: number; spot: string; action: string; since: number }>(), by: { Sal: { n: 0, over: 0, most: 0, at: "", next: 0, nextAt: "" }, Vince: { n: 0, over: 0, most: 0, at: "", next: 0, nextAt: "" }, Donnie: { n: 0, over: 0, most: 0, at: "", next: 0, nextAt: "" } } as Record<string, { n: number; over: number; most: number; at: string; next: number; nextAt: string }> };
afterAll(() => {
  for (const [zn, z] of Object.entries(ZZT.by)) console.log(`ZZTURN seed ${process.env.ZZ_SEED ?? 2} ${zn}: card-ticks on the tick his fan turns ${z.n}, over 60 mm ${z.over}, the largest step ${z.most.toFixed(1)} mm at ${z.at}; the largest step on the tick after ${z.next.toFixed(1)} mm at ${z.nextAt}`);
});
'''+h)
k='              ZZT.was.set(rows[r]!, {'
assert src.count(k)==1
src=src.replace(k,'''              if (man !== "Sal" && zt2.data.spot === "fan") {
                const zh = zzHeldBy(man as "Vince" | "Donnie");
                const zf = zh ? zh.fanFlipTicks(world.men[man], world.tick) : 99;
                if (zf < 12) {
                  const zp = ZZP[man]!;
                  zp.n += 1;
                  if (zf === 0) zp.turn += 1;
                  if (zs2 > 60) zp.over += 1;
                  if (zs2 > zp.most) {
                    zp.most = zs2;
                    zp.at = `tick ${world.tick} ${rows[r]} ${zf} ticks after his played fan turned, own share ${fanUpOf(zt2).toFixed(4)}, doing "${world.men[man].action}" since ${world.tick - world.men[man].actionSince}`;
                  }
                }
              }
'''+k)
d2='        scene.draw(world, SEED);\n        ticks += 1;\n'
assert src.count(d2)==1
src=src.replace(d2,d2+'''        for (const zn of ["Vince", "Donnie"] as const) {
          const zh = zzHeldBy(zn);
          if (zh && zh.fanFlipTicks(world.men[zn], world.tick) === 0) ZZP[zn]!.flips += 1;
        }
''')
h2='const ZZT = {'
assert src.count(h2)==1
src=src.replace(h2,'''import { heldBy as zzHeldBy } from "../src/scenes/men/holds";
const ZZP: Record<string, { flips: number; n: number; turn: number; over: number; most: number; at: string }> = { Vince: { flips: 0, n: 0, turn: 0, over: 0, most: 0, at: "" }, Donnie: { flips: 0, n: 0, turn: 0, over: 0, most: 0, at: "" } };
afterAll(() => {
  for (const [zn, z] of Object.entries(ZZP)) console.log(`ZZPLAYED seed ${process.env.ZZ_SEED ?? 2} ${zn}: ticks his played fan turns ${z.flips}; card-ticks in his fan (the world has no way on them) under 12 ticks after such a turn ${z.n}, of them on the turn's own tick ${z.turn}; steps over 60 mm among them ${z.over}; the largest step ${z.most.toFixed(1)} mm at ${z.at}`);
});
'''+h2)
open(sys.argv[2],"w").write(src)
print("probe written")
