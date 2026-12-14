// THE PADS ON THE WAY IN: A SCRATCH COUNT (the lead's B6914 (1), Dec 12, 2026). Not a test of record and no bar: it
// stands on a scratch branch over the scratch trial of way one (37c5b713) and prints, for the three whole nights of
// the page (night.first, seeds 2, 1987, 3) on both tiers, how many of Vince's and Donnie's pushes have a point of a
// pad under the felt's top inside the rail BEFORE the first touch, where tests/men.reach.helpers.ts counts nothing.
// The pads, the rail and the felt are the helper's own (tests/men.padsin.helpers.ts is its copy with the count added).
// Nothing is offered.
import { describe, expect, it } from "vitest";
import { MEN, measureNight, railFacesAt, seatMen, type PadsPart, type PadsWay, type Tier, type TopUpWay, type WayIn } from "./men.padsin.helpers";

const PARTS: readonly PadsPart[] = ["in", "held", "after", "gone", "other"];
const mm = (x: number): string => (x * 1000).toFixed(1);

describe("a scratch count (B6914 (1)): the pads against the felt on the ways in of the three whole nights", () => {
  for (const tier of ["rough", "film"] as Tier[]) {
    it(`${tier}: counted and printed, no bar`, async () => {
      const seated = await seatMen(tier);
      try {
        const ways: PadsWay[] = [];
        const tops: TopUpWay[] = [];
        const ends: string[] = [];
        // (B6957 (3)) The wrist's steps, as the helper gathers them: print lines only, nothing counted anew.
        const stepLines: string[] = [];
        const wayIns: { seed: number; man: string; tick: number; way: WayIn }[] = [];
        for (const seed of [2, 1987, 3]) {
          const night = await measureNight(seated, "night.first", seed);
          ends.push(`seed ${seed} ${night.over ? "over" : "not over"} at tick ${night.endTick}`);
          ways.push(...(night.padsWays ?? []));
          tops.push(...(night.topUps ?? []));
          for (const who of MEN) {
            const list = night.wayIn[who].ways;
            for (const way of list) wayIns.push({ seed, man: who, tick: Number(/ tick (\d+) /.exec(way.at)?.[1] ?? -1), way });
            stepLines.push(`STEP ${tier} ${who} seed ${seed}: the wrist's longest step in a tick through push clips, a stack of his on the move, ${mm(night.wristStepMostM[who])} mm (${night.wristStepMostAt[who]}); ways in ${list.length} (first steps unseen ${night.wayIn[who].unseen}), with a step over 57 mm ${list.filter((x) => x.mostM > 0.057).length}, over 60 mm ${list.filter((x) => x.over60 > 0).length}`);
            for (const x of [...list].sort((p, q) => q.mostM - p.mostM).slice(0, 3)) stepLines.push(`STEP ${tier} ${who} WAY IN, one of the 3 with the longest step: ${x.at}, late ${x.late}: steps in mm ${x.each.map(mm).join(" ")}, on the clip's steps ${x.on.join(" ")}`);
          }
        }
        console.log(`PADS IN, ${tier}, three whole nights: ${ends.join("; ")}`);
        for (const who of MEN) {
          const mine = ways.filter((x) => x.man === who);
          const heldPays = mine.filter((x) => x.heldPay);
          const plain = mine.filter((x) => !x.heldPay);
          const dips = (list: readonly PadsWay[]): number => list.filter((x) => x.under.in > 0).length;
          const sum = (list: readonly PadsWay[], f: (x: PadsWay) => number): number => list.reduce((a, x) => a + f(x), 0);
          const most = (list: readonly PadsWay[], f: (x: PadsWay) => number): number => list.reduce((a, x) => Math.max(a, f(x)), 0);
          console.log(`PADS IN ${tier} ${who}: pushes drawn ${mine.length} (held payments ${heldPays.length}, plain ${plain.length}); with a pad under the felt before the first touch: ${dips(mine)} (held ${dips(heldPays)} of ${heldPays.length}, plain ${dips(plain)} of ${plain.length})`);
          for (const part of PARTS) console.log(`PADS IN ${tier} ${who} part ${part}: ticks under ${sum(mine, (x) => x.under[part])} of ${sum(mine, (x) => x.ticks[part])} (held payments ${sum(heldPays, (x) => x.under[part])} of ${sum(heldPays, (x) => x.ticks[part])}, plain ${sum(plain, (x) => x.under[part])} of ${sum(plain, (x) => x.ticks[part])}); deepest ${mm(most(mine, (x) => x.mostM[part]))} mm (held payments ${mm(most(heldPays, (x) => x.mostM[part]))}, plain ${mm(most(plain, (x) => x.mostM[part]))})`);
          const byClip = new Map<string, { n: number; dip: number; ticks: number; most: number }>();
          for (const x of mine) {
            const row = byClip.get(x.clip) ?? { n: 0, dip: 0, ticks: 0, most: 0 };
            row.n++;
            if (x.under.in > 0) row.dip++;
            row.ticks += x.under.in;
            row.most = Math.max(row.most, x.mostM.in);
            byClip.set(x.clip, row);
          }
          console.log(`PADS IN ${tier} ${who} by clip, before the first touch (pushes with a dip of pushes, ticks under, deepest): ${[...byClip.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([clip, r]) => `${clip.replace(/^.*\.action\./, "")} ${r.dip} of ${r.n}, ${r.ticks} ticks, ${mm(r.most)} mm`).join("; ")}`);
          for (const x of heldPays) console.log(`PADS IN ${tier} ${who} HELD PAYMENT seed ${x.seed} since ${x.since} "${x.action}" ${x.clip.replace(/^.*\.action\./, "")}, touch ${x.touchAt}, let go ${x.letGoAt}: before the touch ${x.under.in} of ${x.ticks.in} ticks under${x.under.in > 0 ? ` (${x.inFirst} to ${x.inLast})` : ""}, deepest ${mm(x.mostM.in)} mm; held ${x.under.held} of ${x.ticks.held}; after ${x.under.after} of ${x.ticks.after}; gone ${x.under.gone} of ${x.ticks.gone}; other ${x.under.other} of ${x.ticks.other}`);
          const deep = plain.filter((x) => x.under.in > 0).sort((a, b) => b.mostM.in - a.mostM.in).slice(0, 8);
          for (const x of deep) console.log(`PADS IN ${tier} ${who} PLAIN, one of the 8 deepest: seed ${x.seed} since ${x.since} "${x.action}" ${x.clip.replace(/^.*\.action\./, "")}, touch ${x.touchAt}: before the touch ${x.under.in} of ${x.ticks.in} ticks under (${x.inFirst} to ${x.inLast}), deepest ${mm(x.mostM.in)} mm`);
        }
        // THE RAIL COUNT (B6937 (1)): the same pushes against the rail as drawn, and (B6937 (4)) the top ups.
        {
          const a = railFacesAt(tier, 0.545 * Math.cos(0.0123), 0.545 * Math.sin(0.0123)), b = railFacesAt(tier, 0.579 * Math.cos(0.0123), 0.579 * Math.sin(0.0123)), c = railFacesAt(tier, 0.632, 0.001);
          console.log(`RAIL IN ${tier} READ: at 545 mm out ${a.n} face, top ${mm(a.top - 0.74)} mm over the felt's height; at 579 mm ${b.n} faces, top ${mm(b.top - 0.74)} mm, lowest ${mm(b.low - 0.74)} mm; at 632 mm ${c.n} faces`);
        }
        for (const who of MEN) {
          const mine = ways.filter((x) => x.man === who);
          const heldPays = mine.filter((x) => x.heldPay);
          const plain = mine.filter((x) => !x.heldPay);
          const sum = (list: readonly PadsWay[], f: (x: PadsWay) => number): number => list.reduce((a, x) => a + f(x), 0);
          const most = (list: readonly PadsWay[], f: (x: PadsWay) => number): number => list.reduce((a, x) => Math.max(a, f(x)), 0);
          const hit = (list: readonly PadsWay[], part: PadsPart): number => list.filter((x) => x.rail[part] > 0).length;
          const any = (list: readonly PadsWay[]): number => list.filter((x) => PARTS.some((part) => x.rail[part] > 0)).length;
          console.log(`RAIL IN ${tier} ${who}: pushes drawn ${mine.length}; with a pad under the rail's drawn face before the first touch: ${hit(mine, "in")} (held ${hit(heldPays, "in")} of ${heldPays.length}, plain ${hit(plain, "in")} of ${plain.length}); at any time of the push clip: ${any(mine)} (held ${any(heldPays)} of ${heldPays.length}, plain ${any(plain)} of ${plain.length})`);
          for (const part of PARTS) console.log(`RAIL IN ${tier} ${who} part ${part}: pushes ${hit(mine, part)} (held ${hit(heldPays, part)}, plain ${hit(plain, part)}); ticks under ${sum(mine, (x) => x.rail[part])} of ${sum(mine, (x) => x.ticks[part])} (held payments ${sum(heldPays, (x) => x.rail[part])} of ${sum(heldPays, (x) => x.ticks[part])}, plain ${sum(plain, (x) => x.rail[part])} of ${sum(plain, (x) => x.ticks[part])}); deepest ${mm(most(mine, (x) => x.railMostM[part]))} mm (held payments ${mm(most(heldPays, (x) => x.railMostM[part]))}, plain ${mm(most(plain, (x) => x.railMostM[part]))}); most points on a tick ${most(mine, (x) => x.railPts[part])}`);
          const byClip = new Map<string, { n: number; dip: number; ticks: number; most: number; gone: number; goneTicks: number; goneMost: number }>();
          for (const x of mine) {
            const row = byClip.get(x.clip) ?? { n: 0, dip: 0, ticks: 0, most: 0, gone: 0, goneTicks: 0, goneMost: 0 };
            row.n++;
            if (x.rail.in > 0) row.dip++;
            row.ticks += x.rail.in;
            row.most = Math.max(row.most, x.railMostM.in);
            if (x.rail.after + x.rail.gone > 0) row.gone++;
            row.goneTicks += x.rail.after + x.rail.gone;
            row.goneMost = Math.max(row.goneMost, x.railMostM.after, x.railMostM.gone);
            byClip.set(x.clip, row);
          }
          console.log(`RAIL IN ${tier} ${who} by clip (before the first touch: pushes with a pad under the drawn face of pushes, ticks, deepest | after the last let go: pushes, ticks, deepest): ${[...byClip.entries()].sort((a, b) => a[0].localeCompare(b[0])).map(([clip, r]) => `${clip.replace(/^.*\.action\./, "")} ${r.dip} of ${r.n}, ${r.ticks} ticks, ${mm(r.most)} mm | ${r.gone}, ${r.goneTicks} ticks, ${mm(r.goneMost)} mm`).join("; ")}`);
          for (const x of heldPays) console.log(`RAIL IN ${tier} ${who} HELD PAYMENT seed ${x.seed} since ${x.since} "${x.action}" ${x.clip.replace(/^.*\.action\./, "")}, touch ${x.touchAt}, let go ${x.letGoAt}: before the touch ${x.rail.in} of ${x.ticks.in} ticks under the drawn face${x.rail.in > 0 ? ` (${x.railFirst} to ${x.railLast})` : ""}, deepest ${mm(x.railMostM.in)} mm, most points ${x.railPts.in}; held ${x.rail.held} of ${x.ticks.held}; after ${x.rail.after} of ${x.ticks.after}; gone ${x.rail.gone} of ${x.ticks.gone}; other ${x.rail.other} of ${x.ticks.other}`);
          const deep = plain.filter((x) => x.rail.in > 0).sort((a, b) => b.railMostM.in - a.railMostM.in).slice(0, 8);
          for (const x of deep) console.log(`RAIL IN ${tier} ${who} PLAIN, one of the 8 deepest: seed ${x.seed} since ${x.since} "${x.action}" ${x.clip.replace(/^.*\.action\./, "")}, touch ${x.touchAt}: before the touch ${x.rail.in} of ${x.ticks.in} ticks under the drawn face (${x.railFirst} to ${x.railLast}), deepest ${mm(x.railMostM.in)} mm, most points ${x.railPts.in}`);
          const tu = tops.filter((x) => x.man === who);
          console.log(`TOP UPS ${tier} ${who}: top ups drawn ${tu.length}, ticks ${tu.reduce((a, x) => a + x.ticks, 0)}; with a pad under the felt's top inside the rail: ${tu.filter((x) => x.under > 0).length}, ticks ${tu.reduce((a, x) => a + x.under, 0)}, deepest ${mm(tu.reduce((a, x) => Math.max(a, x.underMostM), 0))} mm, most points ${tu.reduce((a, x) => Math.max(a, x.underPts), 0)}; with a pad under the rail's drawn face: ${tu.filter((x) => x.rail > 0).length}, ticks ${tu.reduce((a, x) => a + x.rail, 0)}, deepest ${mm(tu.reduce((a, x) => Math.max(a, x.railMostM), 0))} mm, most points ${tu.reduce((a, x) => Math.max(a, x.railPts), 0)}`);
          for (const x of tu.filter((y) => y.under > 0 || y.rail > 0).slice(0, 24)) console.log(`TOP UPS ${tier} ${who} ONE: seed ${x.seed} since ${x.since} ${x.clip.replace(/^.*\.action\./, "")}, ${x.ticks} ticks: under the felt ${x.under} ticks${x.under > 0 ? ` (${x.underFirst} to ${x.underLast}), deepest ${mm(x.underMostM)} mm, most points ${x.underPts}` : ""}; under the rail's drawn face ${x.rail} ticks${x.rail > 0 ? ` (${x.railFirst} to ${x.railLast}), deepest ${mm(x.railMostM)} mm, most points ${x.railPts}` : ""}`);
        }
        for (const line of stepLines) console.log(line);
        for (const x of ways.filter((y) => y.heldPay)) {
          const mine = wayIns.filter((y) => y.seed === x.seed && y.man === x.man && y.tick >= x.since && y.tick <= x.touchAt);
          console.log(`STEP ${tier} ${x.man} HELD PAYMENT seed ${x.seed} since ${x.since}, touch ${x.touchAt}: ways in found ${mine.length}${mine.map((y) => `; from tick ${y.tick}, late ${y.way.late}, longest ${mm(y.way.mostM)} mm, steps in mm ${y.way.each.map(mm).join(" ")}, on the clip's steps ${y.way.on.join(" ")}`).join("")}`);
        }
        expect(ways.length, "pushes counted").toBeGreaterThan(0);
      } finally {
        seated.leave();
      }
    }, 600_000);
  }
});
