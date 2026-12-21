// B15346. Pure function expression: evaluate this file as (text) => {...}.
// It reads an already made take. No browser, engine, rendering or file calls.
(function indexSalTake(text) {
  const t = JSON.parse(text);
  const requireThat = (ok, desc) => { if (!ok) throw new Error("B15346: " + desc); };
  requireThat(t.format === "vr-poker-world-take" && t.version === 1 &&
    t.mode === "capture" && t.preset === "hand.whole" && t.seed === 15350,
    "only the authorised Y hand.whole / 15350 take");
  requireThat(t.clock.tickHz === 60 && t.clock.captureFps === 30 &&
    t.clock.puppetStepHz === 15 && t.clock.faceStepHz === 15, "unexpected clock");
  requireThat(Number.isSafeInteger(t.startTick) && t.startTick >= 0 &&
    Number.isSafeInteger(t.ticks) && t.ticks > 0 && t.ticks <= 6840,
    "bad take duration");
  requireThat(!t.gag && t.cards == null && t.line == null && !t.script.length,
    "no overrides or custom inputs");
  const entries = t.slices.men;
  requireThat(entries.length && entries[0][0] === 0 && entries.every(([n, m], i) =>
    Number.isInteger(n) && (!i || entries[i-1][0] < n) && n <= t.ticks && m.Sal),
    "invalid men timeline");
  const m130 = ["look at his cards", "deal the draw", "push a bet", "shuffle", "puff his cigar"];
  const m194 = ["sip", "puff his cigar", "deal", "look at his cards", "laugh"];
  const wanted = [...new Set([...m130, ...m194])];
  const step = t.clock.tickHz / t.clock.captureFps;
  const frames = [];
  const runs = [];
  let cursor = 0;
  for (let offset = 0; offset <= t.ticks; offset += step) {
    while (cursor + 1 < entries.length && entries[cursor+1][0] <= offset) cursor++;
    const s = entries[cursor][1].Sal;
    const row = {
      frame: offset / step, tick: t.startTick + offset,
      action: s.action, variant: s.variant, since: s.actionSince, until: s.actionUntil,
      cards: s.cards, line: s.faceLineId === undefined ? s.lineId : s.faceLineId,
      lineUntil: s.faceLineUntil ?? s.lineUntil, temper: s.temper,
      faster: s.tells.includes("sal_puffs_faster")
    };
    frames.push(row);
    const last = runs[runs.length-1];
    if (!last || last.since !== row.since || last.action !== row.action ||
        last.variant !== row.variant || last.until !== row.until) {
      runs.push({ action: row.action, variant: row.variant, since: row.since,
        until: row.until, first: row.frame, last: row.frame });
    } else last.last = row.frame;
  }
  // Use Call 217's near-start / mid / late sampling convention, not an
  // assumption that the last sample is the geometric peak. Skip truncated
  // performances. Keep all eligible alternatives but propose one per action.
  const candidates = Object.fromEntries(wanted.map(name => [name, []]));
  for (const r of runs) {
    if (!wanted.includes(r.action)) continue;
    const span = r.until - r.since;
    if (!(span > 0) || r.since < t.startTick || r.until > t.startTick + t.ticks ||
        frames[r.first].tick > r.since + 4 || frames[r.last].tick < r.until - 4) continue;
    const mid = Math.floor((r.since + r.until) / 2);
    const targets = [r.since + Math.min(8, Math.floor(span * .1)), mid,
      Math.max(mid + 4, r.since + Math.floor(span * .85))];
    const trio = targets.map((tick, i) => {
      const f = Math.max(r.first, Math.ceil((tick - t.startTick) / step));
      if (f > r.last || frames[f].tick >= r.until) return null;
      return {slot: ["start", "middle", "farCandidate"][i], targetTick: tick, ...frames[f]};
    });
    if (trio.every(Boolean) && new Set(trio.map(a => a.frame)).size === 3) {
      candidates[r.action].push(trio);
    }
  }
  const selected = wanted.flatMap(name => candidates[name][0] ?? []).sort((a,b) => a.frame-b.frame);
  const idle = frames.find(a => a.action === "idle" && a.tick >= a.since + 8 &&
    a.tick < a.until && !a.line && !a.faster && !a.temper);
  return {
    preset: t.preset, seed: t.seed, startTick: t.startTick, ticks: t.ticks, clock: t.clock,
    m130, m194, candidates, selected, missing: wanted.filter(a => !candidates[a].length),
    tick6004: frames.find(a => a.tick === 6004) ?? null,
    restCandidate: idle ?? null, runs,
    caveat: "Take-centre samples only; validate action, far point and rest visually. No smile or contact inferred."
  };
})
