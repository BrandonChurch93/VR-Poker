// The letters route: the mouth from the sounds of the words and their times.
// Each sound has a speech shape to reach (phoneme_to_viseme.json); each shape leans toward the next;
// a lip closure (M, B, P) is held shut for a whole step so the stepped face can show it, and a
// lip-to-teeth sound (F, V) is held at the teeth.
const bare = (s) => s.replace(/[0-9]/g, "");
const stressOf = (s) => (/[0-9]/.test(s) ? Number(s.slice(-1)) : null);

// How long a sound lasts beside its neighbours in a word (shares, not seconds).
const LENGTH = { vowel: 1.5, diphthong: 1.9, stop: 0.7, affricate: 1.0, fricative: 1.0, nasal: 0.8, liquid: 0.7, semivowel: 0.6, aspirate: 0.4 };
const TWO_PART = new Set(["AW", "AY", "EY", "OW", "OY"]);

/** One entry for each sound of each word, with its span in seconds. */
export function soundSpans(words, times, table) {
  const row = new Map(table.table.map((t) => [t.phoneme, t]));
  const out = [];
  words.forEach((word, wi) => {
    const span = times[wi];
    let sounds = word.sounds.map((s) => ({ s, stutter: false }));
    // a stutter: the first sound once for each single letter, then the word
    if (word.repeats) sounds = [...Array.from({ length: word.repeats }, () => ({ s: word.first, stutter: true })), ...sounds];
    const share = sounds.map(({ s, stutter }) => {
      const t = row.get(bare(s));
      if (!t) throw new Error(`no speech shape for the sound ${s}`);
      const kind = TWO_PART.has(bare(s)) ? "diphthong" : t.class;
      const base = LENGTH[kind] ?? 0.8;
      const stress = stressOf(s);
      return (stutter ? 1.6 : 1) * base * (stress === 0 ? 0.7 : 1);
    });
    const total = share.reduce((a, b) => a + b, 0);
    let at = span.start;
    sounds.forEach(({ s, stutter }, i) => {
      const t = row.get(bare(s));
      const length = ((span.end - span.start) * share[i]) / total;
      out.push({ word: wi, sound: s, name: bare(s), stress: stressOf(s), kind: t.class, shape: t.viseme, glideTo: t.glide_to || null, closed: !!t.lips_closed, teeth: !!t.lip_to_teeth, stutter, start: at, end: at + length });
      at += length;
    });
  });
  return out;
}

const smooth = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));

/**
 * The mouth's curves for a row. Returns the weight of each speech shape on every frame, the
 * closed and at-the-teeth holds (0 to 1), a talking curve (1 inside phrases, 0 in pauses) and the
 * marked moments.
 */
export function mouthFromSounds(spans, { hz, frames, per, shapes, loud = null }) {
  const weights = new Map(shapes.filter((n) => n !== "viseme_sil").map((n) => [n, new Float64Array(frames)]));
  const last = frames - 1;
  const frameOf = (t) => Math.max(0, Math.min(last, Math.round(t * hz)));
  // 1. targets: a time, a shape and how far the shape is reached
  const targets = [];
  const rest = (t) => targets.push({ t, shape: null, reach: 0 });
  const pauses = [];
  spans.forEach((s, i) => {
    const prev = spans[i - 1], next = spans[i + 1];
    if (!prev) rest(Math.max(0, s.start - 0.1));
    else if (s.start - prev.end >= 0.22) { rest(prev.end + 0.09); rest(s.start - 0.09); pauses.push([prev.end + 0.09, s.start - 0.09]); }
    const length = s.end - s.start;
    if (s.kind === "aspirate") {
      // B2365 (2): When a word-initial breath (HH) is over the word-start loudness floor,
      // part the mouth with the following vowel's shape (or fallback) from the first frame over the floor.
      if (loud && (!prev || s.start - prev.end >= 0.22)) {
        const shape = next && next.word === s.word && next.kind === "vowel" ? next.shape : s.shape;
        const fStart = Math.max(1, frameOf(s.start));
        const fEnd = Math.min(last - 1, frameOf(s.end));
        let firstOver = -1;
        for (let f = fStart; f <= fEnd; f++) {
          if (loud[f] > 0) { firstOver = f; break; }
        }
        if (firstOver !== -1) {
          const t0 = firstOver / hz;
          targets.push({ t: t0, shape, reach: 0.25 });
          if (s.end - t0 > 0.2) targets.push({ t: s.end - 0.05, shape, reach: 0.25 });
        }
      }
      return;
    }
    if (s.kind === "vowel") {
      const reach = s.stress === 0 ? (s.name === "AH" ? 0.55 : 0.7) : s.stress === 2 ? 0.9 : 1;
      if (s.glideTo) {
        const openT = { t: s.start + 0.38 * length, shape: s.shape, reach, vowel: s, wordFinal: !(next && next.word === s.word), nextStart: next ? next.start : null };
        const glideT = { t: s.start + 0.85 * length, shape: s.glideTo, reach: 0.75 * reach };
        openT.glide = glideT;
        targets.push(openT);
        targets.push(glideT);
      }
      else targets.push({ t: s.start + 0.5 * length, shape: s.shape, reach, vowel: s });
    } else if (s.closed) targets.push({ t: s.start + 0.45 * length, shape: s.shape, reach: 1, hold: s, sounds: [s], wordInitial: !(prev && prev.word === s.word), wordFinal: !(next && next.word === s.word) });
    else if (s.teeth) targets.push({ t: s.start + 0.5 * length, shape: s.shape, reach: 1, hold: s });
    else targets.push({ t: s.start + 0.5 * length, shape: s.shape, reach: s.stutter ? 0.9 : 0.85 });
  });
  // Two adjacent bilabial closures with no open sound or pause between them (e.g. "from me", "company")
  // are taken as ONE closure before loudness alignment so they do not stretch shut across both vowels.
  for (let i = targets.length - 1; i > 0; i--) {
    const prev = targets[i - 1], cur = targets[i];
    if (prev.hold?.closed && cur.hold?.closed) {
      prev.hold = { ...prev.hold, end: cur.hold.end };
      prev.sounds = [...(prev.sounds ?? [prev.hold]), ...(cur.sounds ?? [cur.hold])];
      prev.t = 0.5 * (prev.hold.start + cur.hold.end);
      prev.adjacentPair = true;
      prev.wordInitial = false;
      prev.wordFinal = false;
      targets.splice(i, 1);
    }
  }
  // On voiced lines, align each bilabial closure (B/P/M) to the quietest one-step window near it so
  // viseme_PP closes in the pre-burst silence or dip rather than clamping the loud vowel peak shut.
  if (loud) {
    const latestFirst = last - per - 1 - (per - 1);
    for (const target of targets) {
      if (!target.hold || !target.hold.closed) continue;
      const s = target.hold;
      const want = per;
      const origFirst = Math.max(per, Math.min(latestFirst, frameOf(target.t) - Math.floor((want - 1) / 2)));
      let lo, hi;
      if (target.adjacentPair) {
        lo = Math.max(per, Math.min(origFirst, Math.round((s.start - 0.04) * hz)));
        hi = Math.min(latestFirst, Math.max(origFirst, Math.round((s.end + 0.04) * hz) - want + 1));
      } else if (target.wordFinal) {
        lo = origFirst;
        hi = Math.min(latestFirst, Math.round((s.end + 0.06) * hz));
      } else if (target.wordInitial) {
        lo = Math.max(per, Math.round((s.start - 0.1) * hz));
        hi = Math.min(latestFirst, origFirst);
      } else {
        // Word-medial closure: search both before and slightly after its span so it settles in the
        // quietest dip rather than clamping either neighbouring vowel shut.
        lo = Math.max(per, Math.round((s.start - 0.1) * hz));
        hi = Math.min(latestFirst, Math.max(origFirst, Math.round((s.end + 0.04) * hz) - want + 1));
      }
      let bestFirst = origFirst, bestScore = Infinity;
      for (let f = lo; f <= hi; f++) {
        let sum = 0;
        for (let k = 0; k < want; k++) sum += loud[f + k] || 0;
        const score = sum / want + 0.002 * Math.abs(f - origFirst);
        if (score < bestScore) { bestScore = score; bestFirst = f; }
      }
      target.first = bestFirst;
      target.want = want;
      target.t = (bestFirst + (want - 1) / 2) / hz;
    }
    // On voiced lines, align each gliding vowel's open peak toward the loudest voice frame inside
    // its span (and into a trailing voice swell if word-final before quiet), keeping the glide after it.
    // B2062 (4): never cross a quiet dip/pause or another target, never average twin peaks across a
    // valley, and only move when the landing frame is strictly louder than the original frame.
    for (let ti = 0; ti < targets.length; ti++) {
      const target = targets[ti];
      if (!target.glide || !target.vowel) continue;
      const s = target.vowel;
      const length = s.end - s.start;
      const origF = frameOf(target.t);
      const origL = loud[origF] || 0;
      const nextTarget = targets[ti + 2] || null;
      const minGlideGap = Math.max(2 / hz, 0.25 * length);
      const glideCap = nextTarget
        ? Math.max(target.glide.t, nextTarget.t - 0.03)
        : Math.min(last / hz - 0.02, Math.max(target.glide.t, s.end + 0.14));
      const maxOpenT = glideCap - minGlideGap;
      let searchEnd = target.wordFinal
        ? Math.min(s.end + 0.12, nextTarget ? nextTarget.t - 0.06 : last / hz - 0.04)
        : s.end - 0.1 * length;
      searchEnd = Math.min(searchEnd, maxOpenT);
      const lo = frameOf(s.start);
      let hi = Math.max(lo, frameOf(searchEnd));
      // For word-final glides extending past s.end, stop before any quiet dip so we never jump across a pause.
      const sEndF = frameOf(s.end);
      if (target.wordFinal && hi > sEndF) {
        let stopF = sEndF;
        while (stopF < hi && (loud[stopF + 1] || 0) >= 0.08) stopF++;
        hi = stopF;
      }
      let maxL = 0;
      let bestF = origF;
      for (let f = lo; f <= hi; f++) {
        const lv = loud[f] || 0;
        if (lv > maxL + 0.005 || (Math.abs(lv - maxL) <= 0.005 && Math.abs(f - origF) < Math.abs(bestF - origF))) {
          if (lv > maxL) maxL = lv;
          bestF = f;
        }
      }
      if (maxL <= 0.15) continue;
      if (maxL <= origL + 0.05) continue;
      // If loudness is still climbing past the right boundary into the next word, hi is a rising ramp, not this vowel's peak.
      if (bestF === hi && hi < last && (loud[hi + 1] || 0) > (loud[hi] || 0) + 0.01) continue;
      // Contiguous plateau around bestF (never average across a dip/pause between twin peaks).
      let pLo = bestF;
      while (pLo > lo && (loud[pLo - 1] || 0) >= maxL - 0.02) pLo--;
      let pHi = bestF;
      while (pHi < hi && (loud[pHi + 1] || 0) >= maxL - 0.02) pHi++;
      const peakT = (0.5 * (pLo + pHi)) / hz;
      const newOpenT = Math.max(s.start, Math.min(peakT, maxOpenT));
      const newF = frameOf(newOpenT);
      if ((loud[newF] || 0) <= origL + 0.05) continue;
      if (Math.abs(newOpenT - target.t) > 1 / hz) {
        target.t = newOpenT;
        if (target.glide.t < newOpenT + minGlideGap) {
          target.glide.t = Math.min(glideCap, newOpenT + minGlideGap);
        }
      }
    }
  }
  const endOfWords = spans.length ? spans[spans.length - 1].end : 0;
  if (spans.length) rest(Math.min(endOfWords + 0.14, last / hz));
  targets.sort((a, b) => a.t - b.t);
  // 2. every frame leans from the target before it to the target after it
  for (let f = 0; f < frames; f++) {
    const t = f / hz;
    let k = -1;
    while (k + 1 < targets.length && targets[k + 1].t <= t) k++;
    if (k < 0 || k >= targets.length - 1) continue; // before the first rest or after the last: rest
    const a = targets[k], b = targets[k + 1];
    const x = smooth((t - a.t) / Math.max(1e-6, b.t - a.t));
    if (a.shape) weights.get(a.shape)[f] += a.reach * (1 - x);
    if (b.shape) weights.get(b.shape)[f] += b.reach * x;
  }
  // 3. the holds: a closure stays shut for at least one step, a lip-to-teeth sound for three frames
  const holds = [];
  for (const target of targets) {
    if (!target.hold) continue;
    const s = target.hold;
    const want = target.want ?? (s.closed ? Math.max(per, Math.min(per + 3, Math.round(0.7 * (s.end - s.start) * hz))) : Math.max(3, Math.min(6, Math.round(0.6 * (s.end - s.start) * hz))));
    const centre = frameOf(target.t);
    let first = target.first ?? (centre - Math.floor((want - 1) / 2)), lastFrame = first + want - 1;
    // the first frame of a file is rest, and the last step always shows the resting last frame
    // (FORMAT.md, section 4), so a hold stays a whole step clear of the start (a line that starts part way through a step never shows its part-step 0) and a whole step and a frame clear of the end
    const latest = last - per - 1;
    if (first < per) { lastFrame += per - first; first = per; }
    if (lastFrame > latest) { first -= lastFrame - latest; lastFrame = latest; }
    holds.push({ kind: s.closed ? "closed" : "teeth", first: Math.max(1, first), last: lastFrame, best: Math.max(first, Math.min(lastFrame, centre)), sounds: target.sounds ?? [s] });
  }
  // two closures in a row with no open sound between them are one closure ("mp" in "company")
  const merged = [];
  let dropped = 0;
  for (const h of holds) {
    const p = merged[merged.length - 1];
    if (p && p.kind === h.kind && h.first <= p.last + 2) { p.last = Math.max(p.last, h.last); p.sounds.push(...h.sounds); p.best = Math.round((p.first + p.last) / 2); }
    else if (p && h.first <= p.last + 1) { // a closure and a lip-to-teeth sound side by side: each keeps its own frames
      const cut = Math.round((p.best + h.best) / 2);
      p.last = Math.min(p.last, cut - 1); h.first = Math.max(h.first, cut);
      if (p.kind === "closed" && p.last - p.first + 1 < per) p.first = p.last - per + 1;
      if (h.kind === "closed" && h.last - h.first + 1 < per) h.last = h.first + per - 1;
      p.best = Math.max(p.first, Math.min(p.last, p.best)); h.best = Math.max(h.first, Math.min(h.last, h.best));
      // a lip-to-teeth hold squeezed to nothing by the closure beside it is left out (the closure wins)
      if (p.last < p.first) { merged.pop(); dropped++; }
      if (h.last < h.first) dropped++; else merged.push(h);
    } else merged.push(h);
  }
  const closed = new Float64Array(frames), teeth = new Float64Array(frames);
  const ramp = [1, 0.6, 0.2];
  for (const h of merged) {
    const curve = h.kind === "closed" ? closed : teeth;
    for (let f = h.first; f <= h.last; f++) if (f >= 0 && f <= last) curve[f] = 1;
    for (let d = 1; d < ramp.length; d++) for (const f of [h.first - d, h.last + d]) if (f >= 0 && f <= last) curve[f] = Math.max(curve[f], ramp[d]);
  }
  for (let f = 0; f < frames; f++) {
    teeth[f] *= 1 - closed[f];
    for (const [name, w] of weights) {
      if (name === "viseme_PP") w[f] = Math.max(w[f] * (1 - teeth[f]), closed[f]);
      else if (name === "viseme_FF") w[f] = Math.max(w[f] * (1 - closed[f]), teeth[f]);
      else w[f] *= (1 - closed[f]) * (1 - teeth[f]);
    }
  }
  // 4. talking: 1 from a little before the first word to a little after the last, 0 in pauses
  const talk = new Float64Array(frames);
  if (spans.length) {
    const on = (t) => {
      if (t < spans[0].start - 0.12 || t > endOfWords + 0.12) return 0;
      for (const [a, b] of pauses) if (t > a && t < b && b - a > 0.12) return 0;
      return 1;
    };
    for (let f = 0; f < frames; f++) talk[f] = on(f / hz);
    easeInPlace(talk, Math.round(0.1 * hz));
  }
  // 5. the marked moments (FORMAT.md, section 4)
  const marks = merged.map((h) => [h.kind, h.first, h.last, h.best]);
  for (const target of targets) if (target.vowel && target.vowel.stress !== 0) { const f = frameOf(target.t); if (closed[f] === 0 && teeth[f] === 0) marks.push(["open", Math.max(0, f - 1), Math.min(last, f + 1), f]); }
  for (const [a, b] of pauses) { const fa = frameOf(a), fb = frameOf(b); if (fb > fa) marks.push(["rest", fa, fb, Math.round((fa + fb) / 2)]); }
  marks.sort((x, y) => x[1] - y[1] || x[3] - y[3]);
  return { weights, closed, teeth, talk, marks, holds: merged, pauses, dropped };
}

/** Smooth a 0-or-1 curve so it rises and falls over `n` frames. */
export function easeInPlace(curve, n) {
  if (n < 1) return curve;
  const src = Float64Array.from(curve);
  const sums = new Float64Array(src.length + 1);
  for (let i = 0; i < src.length; i++) sums[i + 1] = sums[i] + src[i];
  for (let i = 0; i < src.length; i++) { const a = Math.max(0, i - n), b = Math.min(src.length, i + n + 1); curve[i] = (sums[b] - sums[a]) / (b - a); }
  return curve;
}
