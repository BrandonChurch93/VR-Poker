// The join after a wordless row (Decision B68, the lead, Dec 2, 2026, 5:30 AM MT; kit/addenda/009, section 3).
// After a wordless row the wall is the next row's first SOUND by level after the last silence of 0.2 s or more
// (planCuts in scene.mjs). The aligner then says how sure it is of the next row's first word. Where its score
// is under `toolScoreMin` (lib/retime.mjs), nothing but the level placed the join: the record says so and both
// rows are named to listen to first. Nothing here fails a take, moves a cut or says how a row sounds.
// Pure: no file is read or written.

/** The first words of the flag both rows get. */
export const JOIN_BY_LEVEL = "the join was placed by level alone";

/**
 * What the scene writes on the row after such a join, in its cut's JSON (`joinBefore`), or null.
 * `cuts` are the planned cuts of a scene in order; `i` is this row's place.
 */
export const joinBeforeOf = (cuts, i) => {
  const before = i > 0 ? cuts[i - 1] : null;
  const b = before?.boundaryAfter;
  if (!b || b.afterWordless !== true) return null;
  const r3 = (x) => Math.round(x * 1000) / 1000;
  return {
    afterWordless: true,
    row: before.id,
    ...(Number.isFinite(b.t) ? { at: r3(b.t) } : {}),
    ...(b.silenceAt ? { silence: { from: r3(b.silenceAt.from), to: r3(b.silenceAt.to) } } : {}),
    ...(Number.isFinite(b.firstWordHeardAt) ? { firstWordHeardAt: r3(b.firstWordHeardAt) } : {}),
    note: "The row before is wordless: this row begins at its first sound by level after the last measured silence (Decision B68). Times are in seconds of the scene.",
  };
};

/**
 * Whether the join before a shipped row was placed by level alone, and the line both rows carry.
 * `cut` is the row's cut JSON (with `joinBefore`), `toolWords` the aligner's words for the row's file
 * ([{ w, start, end, score }]) or null where the tool gave no answer, `toolScoreMin` the number of lib/retime.mjs.
 * Returns null where the row follows no such join, or where the tool is sure of the first word.
 * Where the tool gave no answer the score is UNKNOWN, so the level alone placed the join there too.
 */
export const joinByLevel = (cut, toolWords, toolScoreMin) => {
  const j = cut?.joinBefore;
  if (!j || j.afterWordless !== true || !j.row) return null;
  const first = Array.isArray(toolWords) && toolWords.length ? toolWords[0] : null;
  const score = first && typeof first.score === "number" ? first.score : null;
  if (score !== null && score >= toolScoreMin) return null;
  const why = score === null
    ? `the aligner gave no score for the first word of ${cut.id}, so its score is UNKNOWN`
    : `the aligner's score for the first word of ${cut.id}, "${first.w}", is ${score}, under ${toolScoreMin}`;
  const words = `${JOIN_BY_LEVEL} (Decision B68): the join between ${j.row} (wordless) and ${cut.id} lies in the last measured silence before ${cut.id}'s first sound, and ${why}. No word time stands behind the join. UNKNOWN whether a sound of ${j.row} lies in ${cut.id}'s file or the other way round; not failed, not made again`;
  return { row: cut.id, other: j.row, score, words };
};

/**
 * Adds the line to both rows of every such join. `entries` are the shipped voice entries (each may carry
 * `joinByLevel` from joinByLevel()); returns a Map of row id to the lines it gets. A row named twice (a wordless
 * row between two such joins cannot be, but a row can follow one join and stand before another) gets each line once.
 */
export const joinFlagsByRow = (entries) => {
  const out = new Map();
  const add = (id, line) => { const have = out.get(id) ?? []; if (!have.includes(line)) out.set(id, [...have, line]); };
  for (const e of entries) {
    const j = e?.joinByLevel;
    if (!j) continue;
    add(j.row, j.words);
    add(j.other, j.words);
  }
  return out;
};
