// Bundle from the exact capture root via stdin (README). No simulator, page
// access, render or writes. Nominal centres and pre-face body inputs ONLY.
import { config } from "./src/core/config";
import { SAL } from "./src/scenes/sal/character";
import { faceBodyOf } from "./src/scenes/sal/puppet/pose";
import { faceRowWorld } from "./src/scenes/men/facerow";

export default function index(text: string) {
  const t = JSON.parse(text);
  const c = t.clock;
  if (t.format !== "vr-poker-world-take" || t.version !== 1 || t.mode !== "capture" ||
      t.preset !== "hand.whole" || t.seed !== 15350 || !t.autoplay ||
      t.gag || t.cards != null || t.line != null || t.script.length ||
      !Number.isInteger(t.startTick) || t.startTick < 0 || t.ticks !== 6840 ||
      c.tickHz !== 60 || c.captureFps !== 30 || c.faceStepHz !== 15 || c.puppetStepHz !== 15)
    throw Error("Expected the single unchanged hand.whole / 15350 capture");
  const slices = t.slices.men;
  const easeTicks = config.faces.live.lineEaseSeconds * c.tickHz;
  const targets = [0.4, 0.6, 0.8, 1];
  const keys = [...targets.map(v => v.toFixed(1)), "speechEase", "maxTemper", "bodyPuff", "faster"];
  const counts = Object.fromEntries(keys.map(k => [k, 0]));
  const best = new Map<string, {score: number, row: any}>();
  const nearest = targets.map(() => ({distance: Infinity, frame: -1, value: null as number | null}));
  let cursor = 0;
  for (let dt = 0; dt <= t.ticks; dt += c.tickHz / c.captureFps) {
    while (cursor + 1 < slices.length && slices[cursor + 1][0] <= dt) cursor++;
    const men = slices[cursor][1];
    const s = men.Sal;
    const f = faceRowWorld({men}, "Sal").men.Sal;
    const tick = t.startTick + dt;
    const frame = dt / (c.tickHz / c.captureFps);
    const { smile, puff } = faceBodyOf(s, tick, t.seed, SAL, config, false);
    if (![smile, puff].every(Number.isFinite)) throw Error("Nonfinite body input");
    const saying = f.lineId != null && tick >= f.lineSince &&
      (f.lineUntil <= f.lineSince || tick < f.lineUntil);
    const ease = !saying && f.lastLineId && f.lineUntil > f.lineSince &&
      tick > f.lineUntil && tick < f.lineUntil + easeTicks ? (tick - f.lineUntil) / easeTicks : null;
    const faster = s.tells.includes("sal_puffs_faster");
    const row = { frame, tick, action: s.action, variant: s.variant, smile, puff,
      temper: s.temper, faster, line: f.lineId, lastLine: f.lastLineId, saying, ease };
    const choose = (key: string, score: number) => {
      counts[key]++;
      if (score > (best.get(key)?.score ?? -Infinity)) best.set(key, {score, row});
    };
    // Prefer ordinary closed-smile inputs over laugh/speech overrides.
    if (s.action === "laugh") continue;
    const clear = saying ? 0 : ease != null ? 1 : 2;
    targets.forEach((v, i) => {
      const distance = Math.abs(smile - v);
      if (distance < nearest[i].distance) nearest[i] = {distance, frame, value: smile};
      if (distance <= 1e-9) choose(keys[i], clear);
    });
    if (smile <= 1e-9) continue;
    if (ease != null) choose("speechEase", 1 - Math.abs(ease - 0.5));
    if (s.temper === config.shop.tempers.steps) choose("maxTemper", clear + smile);
    if (puff > 1e-9) choose("bodyPuff", clear + Math.min(smile, puff));
    if (faster) choose("faster", clear + smile);
  }
  return { preset: t.preset, seed: t.seed, startTick: t.startTick, counts,
    selected: [...best].map(([slot, {row}]) => ({slot, ...row})),
    missing: keys.filter(k => !counts[k]),
    nearestNotSelected: nearest.map((v,i) => ({target: targets[i], ...v})),
    caveat: "Candidate centres only; excludes laugh actions. Body inputs do not prove rendered expressions, puffTold, line files, final shape sums or peaks. Never substitute nearest misses." };
}
