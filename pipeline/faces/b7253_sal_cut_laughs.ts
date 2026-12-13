import fs from "node:fs";
import * as THREE from "/dev/shm/b6327_repo/node_modules/three";
import { startNight } from "/dev/shm/b6327_repo/src/capture/worldtake";
import { clockNumbers, config } from "/dev/shm/b6327_repo/src/core/config";
import { laughOverOf, laughOverTicks } from "/dev/shm/b6327_repo/src/scenes/men/laughs";
import { seatSal } from "/dev/shm/b6327_repo/src/scenes/sal/built/man";
import { joinFromDisk } from "/dev/shm/b6327_repo/src/scenes/sal/built/testing";
import { readTheList } from "/dev/shm/b6327_repo/src/sound/testing/listread";

const NIGHTS: ReadonlyArray<{ preset: string; seed: number }> = [
  { preset: "night.first", seed: 2 },
  { preset: "night.first", seed: 3 },
  { preset: "night.first", seed: 5 },
  { preset: "night.first", seed: 7 },
  { preset: "night.first", seed: 9 },
  { preset: "night.first", seed: 1987 },
  { preset: "night.later", seed: 2 },
  { preset: "night.later", seed: 3 },
  { preset: "night.later", seed: 5 },
  { preset: "night.later", seed: 7 },
  { preset: "night.later", seed: 9 },
  { preset: "night.later", seed: 1987 },
];

interface CutLaughRow {
  night: string;
  laughSince: number;
  laughUntil: number;
  laughVariant: number;
  cutTick: number;
  cutStep: number;
  salCutFlag: boolean;
  nextAction: string;
  nextVariant: number;
  lineId: string | null;
  lineSince: number;
  lineUntil: number | null;
  lineStillSounds: boolean;
  overSizeAtCut: number;
  overEndTick: number | null;
  windowStartTick: number;
  windowEndTick: number;
  pitchBeforeCutDeg: number;
  pitchAtCutDeg: number;
  cutDeltaPitchDeg: number;
  cutAbsDeltaPitchDeg: number;
  cutHeadAngDeg: number;
  maxWinAbsDeltaPitchDeg: number;
  maxWinDeltaPitchDeg: number;
  maxWinTick: number;
  maxWinStep: number;
  maxWinHeadAngDeg: number;
  minPitchAfterCutDeg: number;
  minPitchAfterCutTick: number;
}

interface ActiveWindow {
  row: CutLaughRow;
}

const RAD2DEG = 180 / Math.PI;
const fwd = new THREE.Vector3();
const headPitchDegOf = (q: THREE.Quaternion): number => {
  fwd.set(0, 0, 1).applyQuaternion(q);
  return Math.asin(Math.max(-1, Math.min(1, -fwd.y))) * RAD2DEG;
};

const main = async (): Promise<void> => {
  const t0 = Date.now();
  const clock = clockNumbers(config);
  const k = Math.round(clock.tickHz / clock.puppetStepHz); // 4
  if (!Number.isInteger(k) || k <= 0) throw new Error(`bad puppet step k=${k}`);
  const listRead = await readTheList();
  console.log(listRead.said);
  const redRowsJson = process.env.RED_ROWS_JSON ?? null;
  const targetRedRows: CutLaughRow[] = redRowsJson ? JSON.parse(fs.readFileSync(redRowsJson, "utf8")).redRows ?? [] : [];
  const maxEndByNight = new Map<string, number>();
  for (const r of targetRedRows) {
    maxEndByNight.set(r.night, Math.max(maxEndByNight.get(r.night) ?? 0, r.windowEndTick));
  }
  const onlyNight = process.env.ONLY_NIGHT ?? null;
  let targetNights = redRowsJson ? NIGHTS.filter((n) => maxEndByNight.has(`${n.preset}:${n.seed}`)) : [...NIGHTS];
  if (onlyNight) targetNights = targetNights.filter((n) => `${n.preset}:${n.seed}` === onlyNight);
  console.log(`START k=${k} nights=${targetNights.map((n) => `${n.preset}:${n.seed}`).join(",")} redMode=${Boolean(redRowsJson)}`);

  const allCutLaughs: CutLaughRow[] = [];
  const perNight: Array<{
    night: string;
    ticks: number;
    steps: number;
    elapsed_s: number;
    totalLaughs: number;
    cutLaughs: number;
    cutWhileLineSounds: number;
    over5Cut: number;
    over11Win: number;
  }> = [];

  const curQ = new THREE.Quaternion();
  const prevQ = new THREE.Quaternion();

  for (const { preset, seed } of targetNights) {
    const nt0 = Date.now();
    const label = `${preset}:${seed}`;
    const night = startNight({ preset, seed, mode: "capture", autoplay: true });
    const world = night.engine.world;

    // Reset Sal's drawn state cleanly per night
    const nightMan = await joinFromDisk("rough");
    seatSal(nightMan, config);

    let steps = 0;
    let totalLaughs = 0;
    let cutLaughs = 0;
    let cutWhileLineSounds = 0;
    let over5Cut = 0;
    let over11Win = 0;

    let hasPrev = false;
    let hasPrevDrawn = false;
    let prevPitchDeg = 0;
    let prevAction = "";
    let prevActionSince = -1;
    let prevActionUntil = -1;
    let prevVariant = 0;
    let lastCountedLaughSince = -1;

    // Keep recent step deltas for the current laugh
    let curLaughSteps: Array<{ tick: number; deltaPitch: number; headAng: number }> = [];
    const activeWindows: ActiveWindow[] = [];

    const maxTicks = redRowsJson ? Math.min(120_000, maxEndByNight.get(label) ?? 120_000) : 120_000;
    while (!world.game.over && world.tick < maxTicks) {
      night.engine.step();
      const tick = world.tick;
      if (tick % k !== 0) continue;
      steps++;

      const sal = world.men.Sal;
      if (sal.action === "laugh" && sal.actionSince !== lastCountedLaughSince) {
        totalLaughs++;
        lastCountedLaughSince = sal.actionSince;
        curLaughSteps = [];
      }

      const overNow = laughOverOf(sal, tick, k);
      const isCutNow = hasPrev && prevAction === "laugh" && sal.action !== "laugh" && tick < prevActionUntil;
      const needDraw = sal.action === "laugh" || isCutNow || overNow !== null || activeWindows.length > 0;

      if (!needDraw) {
        hasPrevDrawn = false;
        prevAction = sal.action;
        prevActionSince = sal.actionSince;
        prevActionUntil = sal.actionUntil;
        prevVariant = sal.variant;
        hasPrev = true;
        continue;
      }

      nightMan.drawAt(world, tick);
      nightMan.head.root.getWorldQuaternion(curQ);
      const pitchDeg = headPitchDegOf(curQ);
      const deltaPitch = hasPrevDrawn ? pitchDeg - prevPitchDeg : 0;
      const absDeltaPitch = Math.abs(deltaPitch);
      const headAngDeg = hasPrevDrawn ? prevQ.angleTo(curQ) * RAD2DEG : 0;

      if (sal.action === "laugh") {
        curLaughSteps.push({ tick, deltaPitch, headAng: headAngDeg });
      }

      // Detect cut laugh: was in laugh on previous drawn step, now left laugh before prevActionUntil
      if (isCutNow) {
        const over = overNow;
        const overTicks = laughOverTicks(sal.lineId, sal.lineSince, k, sal.lineUntil);
        const winStart = Math.max(0, prevActionSince - k);
        const winEnd = Math.max(prevActionUntil, overTicks ? overTicks.end : tick) + 20;

        let maxWinAbs = absDeltaPitch;
        let maxWinSigned = deltaPitch;
        let maxWinTick = tick;
        let maxWinAng = headAngDeg;
        for (const s of curLaughSteps) {
          if (Math.abs(s.deltaPitch) > maxWinAbs) {
            maxWinAbs = Math.abs(s.deltaPitch);
            maxWinSigned = s.deltaPitch;
            maxWinTick = s.tick;
          }
          if (s.headAng > maxWinAng) maxWinAng = s.headAng;
        }

        const row: CutLaughRow = {
          night: label,
          laughSince: prevActionSince,
          laughUntil: prevActionUntil,
          laughVariant: prevVariant,
          cutTick: tick,
          cutStep: tick / k,
          salCutFlag: Boolean(sal.cut),
          nextAction: sal.action,
          nextVariant: sal.variant,
          lineId: sal.lineId,
          lineSince: sal.lineSince,
          lineUntil: sal.lineUntil ?? null,
          lineStillSounds: over !== null,
          overSizeAtCut: over ? over.size : 0,
          overEndTick: overTicks ? overTicks.end : null,
          windowStartTick: winStart,
          windowEndTick: winEnd,
          pitchBeforeCutDeg: Number(prevPitchDeg.toFixed(4)),
          pitchAtCutDeg: Number(pitchDeg.toFixed(4)),
          cutDeltaPitchDeg: Number(deltaPitch.toFixed(4)),
          cutAbsDeltaPitchDeg: Number(absDeltaPitch.toFixed(4)),
          cutHeadAngDeg: Number(headAngDeg.toFixed(4)),
          maxWinAbsDeltaPitchDeg: Number(maxWinAbs.toFixed(4)),
          maxWinDeltaPitchDeg: Number(maxWinSigned.toFixed(4)),
          maxWinTick,
          maxWinStep: maxWinTick / k,
          maxWinHeadAngDeg: Number(maxWinAng.toFixed(4)),
          minPitchAfterCutDeg: Number(pitchDeg.toFixed(4)),
          minPitchAfterCutTick: tick,
        };
        activeWindows.push({ row });
        allCutLaughs.push(row);
        if (tick === 92380) {
          console.log(
            `CUT_AT_92380: night=${label} cutTick=${tick} cutStep=${tick / k} nextAction=${sal.action} line=${sal.lineId} sounds=${row.lineStillSounds} pitchBefore=${row.pitchBeforeCutDeg} pitchAtCut=${row.pitchAtCutDeg} cutDelta=${row.cutDeltaPitchDeg}`,
          );
        }
        cutLaughs++;
        if (row.lineStillSounds) cutWhileLineSounds++;
        curLaughSteps = [];
      }

      // Update any open post-cut windows
      for (let i = activeWindows.length - 1; i >= 0; i--) {
        const w = activeWindows[i]!.row;
        if (tick > w.cutTick && tick <= w.windowEndTick) {
          if (absDeltaPitch > w.maxWinAbsDeltaPitchDeg) {
            w.maxWinAbsDeltaPitchDeg = Number(absDeltaPitch.toFixed(4));
            w.maxWinDeltaPitchDeg = Number(deltaPitch.toFixed(4));
            w.maxWinTick = tick;
            w.maxWinStep = tick / k;
          }
          if (headAngDeg > w.maxWinHeadAngDeg) {
            w.maxWinHeadAngDeg = Number(headAngDeg.toFixed(4));
          }
          if (pitchDeg < w.minPitchAfterCutDeg) {
            w.minPitchAfterCutDeg = Number(pitchDeg.toFixed(4));
            w.minPitchAfterCutTick = tick;
          }
        }
        if (tick >= w.windowEndTick) {
          activeWindows.splice(i, 1);
        }
      }

      prevQ.copy(curQ);
      prevPitchDeg = pitchDeg;
      hasPrevDrawn = true;
      prevAction = sal.action;
      prevActionSince = sal.actionSince;
      prevActionUntil = sal.actionUntil;
      prevVariant = sal.variant;
      hasPrev = true;
    }

    nightMan.dispose();

    const nightRows = allCutLaughs.filter((r) => r.night === label);
    over5Cut = nightRows.filter((r) => r.cutAbsDeltaPitchDeg > 5.0).length;
    over11Win = nightRows.filter((r) => r.maxWinAbsDeltaPitchDeg > 11.0).length;
    const elapsed_s = Number(((Date.now() - nt0) / 1000).toFixed(2));
    perNight.push({
      night: label,
      ticks: world.tick,
      steps,
      elapsed_s,
      totalLaughs,
      cutLaughs,
      cutWhileLineSounds,
      over5Cut,
      over11Win,
    });
    console.log(
      `NIGHT ${label}: ticks=${world.tick} steps=${steps} laughs=${totalLaughs} cut=${cutLaughs} sounds=${cutWhileLineSounds} >5cut=${over5Cut} >11win=${over11Win} (${elapsed_s}s)`,
    );
  }

  const over5Rows = allCutLaughs.filter((r) => r.cutAbsDeltaPitchDeg > 5.0);
  const over11Rows = allCutLaughs.filter((r) => r.maxWinAbsDeltaPitchDeg > 11.0);
  const redRows = allCutLaughs.filter((r) => r.cutAbsDeltaPitchDeg > 5.0 || r.maxWinAbsDeltaPitchDeg > 11.0);
  const largestCut = [...allCutLaughs].sort((a, b) => b.cutAbsDeltaPitchDeg - a.cutAbsDeltaPitchDeg)[0] ?? null;
  const largestWin = [...allCutLaughs].sort((a, b) => b.maxWinAbsDeltaPitchDeg - a.maxWinAbsDeltaPitchDeg)[0] ?? null;

  const treeCommit = process.env.TREE_COMMIT ?? "0743e0b4e5e8990add0835022de9bcdd1b7c9ec5";
  const matchedTargetRows = targetRedRows
    .filter((t) => targetNights.some((n) => `${n.preset}:${n.seed}` === t.night))
    .map((baseRow) => {
      const cur = allCutLaughs.find((r) => r.night === baseRow.night && r.cutTick === baseRow.cutTick) ?? null;
      return {
        night: baseRow.night,
        cutTick: baseRow.cutTick,
        cutStep: baseRow.cutStep,
        lineId: baseRow.lineId,
        nextAction: baseRow.nextAction,
        baseCutDeltaDeg: baseRow.cutDeltaPitchDeg,
        baseMaxWinDeltaDeg: baseRow.maxWinDeltaPitchDeg,
        baseMaxWinTick: baseRow.maxWinTick,
        baseCutHeadAngDeg: baseRow.cutHeadAngDeg,
        baseMaxWinHeadAngDeg: baseRow.maxWinHeadAngDeg,
        cur,
        passCut5: cur ? cur.cutAbsDeltaPitchDeg <= 5.0 : false,
        passWin11: cur ? cur.maxWinAbsDeltaPitchDeg <= 11.0 : false,
      };
    });

  const out = {
    treeCommit,
    tier: "rough",
    elapsed_s: Number(((Date.now() - t0) / 1000).toFixed(2)),
    nightsCount: targetNights.length,
    totalSteps: perNight.reduce((a, b) => a + b.steps, 0),
    totalLaughs: perNight.reduce((a, b) => a + b.totalLaughs, 0),
    totalCutLaughs: allCutLaughs.length,
    totalCutWhileLineSounds: allCutLaughs.filter((r) => r.lineStillSounds).length,
    over5AtCutCount: over5Rows.length,
    over11AcrossWinCount: over11Rows.length,
    redRowCount: redRows.length,
    largestCut,
    largestWin,
    perNight,
    matchedTargetRows,
    redRows,
    allCutLaughs,
  };

  const outPath = process.env.OUT_JSON ?? (onlyNight ? "/tmp/b7253_dry_check.json" : "/tmp/b7253_sal_cut_laughs_0743e0b4.json");
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log(
    `DONE elapsed=${out.elapsed_s}s steps=${out.totalSteps} laughs=${out.totalLaughs} cut=${out.totalCutLaughs} sounds=${out.totalCutWhileLineSounds} >5cut=${out.over5AtCutCount} >11win=${out.over11AcrossWinCount} red=${out.redRowCount}`,
  );
  if (matchedTargetRows.length > 0) {
    const passCut = matchedTargetRows.filter((m) => m.passCut5).length;
    const passWin = matchedTargetRows.filter((m) => m.passWin11).length;
    console.log(`TARGET_MATCHED=${matchedTargetRows.length} passCut<=5=${passCut}/${matchedTargetRows.length} passWin<=11=${passWin}/${matchedTargetRows.length}`);
    for (const m of matchedTargetRows) {
      const c = m.cur;
      console.log(
        `ROW ${m.night} tick=${m.cutTick} (step ${m.cutStep}) ${m.nextAction} ${m.lineId} salCut=${c?.salCutFlag} | cut ${m.baseCutDeltaDeg} -> ${c?.cutDeltaPitchDeg} (ang ${m.baseCutHeadAngDeg} -> ${c?.cutHeadAngDeg}) | win ${m.baseMaxWinDeltaDeg} -> ${c?.maxWinDeltaPitchDeg} @${c?.maxWinTick} (ang ${m.baseMaxWinHeadAngDeg} -> ${c?.maxWinHeadAngDeg}) | <=5:${m.passCut5} <=11:${m.passWin11}`,
      );
    }
  }
  if (largestCut) {
    console.log(
      `LARGEST_CUT: ${largestCut.night} cutTick=${largestCut.cutTick} (step ${largestCut.cutStep}) cutDelta=${largestCut.cutDeltaPitchDeg} deg (|${largestCut.cutAbsDeltaPitchDeg}|) line=${largestCut.lineId} sounds=${largestCut.lineStillSounds}`,
    );
  }
  if (largestWin) {
    console.log(
      `LARGEST_WIN: ${largestWin.night} cutTick=${largestWin.cutTick} maxWinTick=${largestWin.maxWinTick} (step ${largestWin.maxWinStep}) maxWinDelta=${largestWin.maxWinDeltaPitchDeg} deg (|${largestWin.maxWinAbsDeltaPitchDeg}|)`,
    );
  }
};

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
