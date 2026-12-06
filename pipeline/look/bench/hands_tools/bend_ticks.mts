const R = process.env.R ?? process.cwd() + "/";
const { startNight } = await import(R + "src/capture/worldtake.ts");
const { readTheList } = await import(R + "src/sound/testing/listread.ts");
const { sleeveAimDrawn, sleeveAim, sleeveBrought } = await import(R + "src/hands/sleeve.ts");
const { rot, dot } = await import(R + "src/hands/math.ts");
const deg = (r: number) => (r * 180) / Math.PI;
const ang = (a: number[], b: number[]) => deg(Math.acos(Math.max(-1, Math.min(1, dot(a, b)))));
if (process.env.LIST !== "0") { const read = await readTheList(); console.log("list read:", read.said.split("\n")[0].slice(0, 120)); }
for (const seed of [1987, 2, 5, 9]) {
  const night = startNight({ preset: "hand.whole", seed }); const w = night.engine.world;
  let was: number[] | null = null; const rows: string[] = []; let bendMost = 0, bendAt = 0, offMost = 0, offAt = 0, turnMost = 0, turnAt = 0, over = 0;
  for (let t = 1; t <= 9300; t++) { night.engine.step(1);
    const wr = w.hands.right.wrist; const wrist = { p: [...wr.p], q: [...wr.q] };
    const before = night.wristsBefore().map((r: any) => r.right);
    const d = rot(wrist.q, rot(sleeveAimDrawn("right", wrist, before).q, [0, 0, 1]));
    const s = rot(wrist.q, rot(sleeveAim("right", wrist).q, [0, 0, 1]));
    const hand = rot(wrist.q, [0, 0, 1]);
    const bend = ang(hand, d), off = ang(d, s), turn = was ? ang(d, was) : 0;
    const b = sleeveBrought("right", wrist, before);
    if (bend > bendMost) { bendMost = bend; bendAt = w.tick; } if (off > offMost) { offMost = off; offAt = w.tick; }
    if (b > 0) { rows.push(`tick ${w.tick} (step ${t}): brought ${b.toFixed(3)}, bend ${bend.toFixed(3)}, turn ${turn.toFixed(1)}, off solved ${off.toFixed(1)}`); if (turn > 15) over++; if (turn > turnMost) { turnMost = turn; turnAt = w.tick; } }
    was = d;
  }
  console.log(`seed ${seed}: brought ticks ${rows.length}, turn past 15 on ${over}, largest turn ${turnMost.toFixed(1)} (tick ${turnAt}); bend most ${bendMost.toFixed(3)} (tick ${bendAt}); off solved most ${offMost.toFixed(1)} (tick ${offAt})`);
  for (const r of rows) console.log("   ", r);
}
