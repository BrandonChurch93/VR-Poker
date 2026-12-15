// The lines of tools/modepass.mjs: kit/09-QA-GAUNTLET.md, row 19, "`?mode=probe` and `?mode=face`": "`probe`
// ends in text that can be copied; the face viewer plays any line of any man, stepped and smooth". Pure: the
// tool reads the page, these functions say what the reading means. A line is PASS, FAIL or NOT MEASURED.

export const MEN = ["Sal", "Vince", "Donnie"];
const PASS = "PASS";
const FAIL = "FAIL";
const NONE = "NOT MEASURED";
const few = (list, n = 4) => (list.length > n ? `${list.slice(0, n).join(", ")} and ${list.length - n} more` : list.join(", "));

/**
 * `probe` ends in text that can be copied. `p`: { failed?, done, say, text, readOnly, selected, button,
 * clipboard: string | null, clipboardFailed?, errors: [] }. The text must be the probe's own (its title and a
 * row of a measured frame time), lie in a field that can be selected whole, and a real click on the page's
 * own button must put the same text on the clipboard.
 */
export const probeLine = (p, words = { title: "VR Poker frame-time probe", mean: "Mean frame time", copied: "Copied" }) => {
  const name = "`probe` ends in text that can be copied";
  if (!p) return { state: NONE, name, words: "the probe was not opened" };
  if (p.failed) return { state: FAIL, name, words: `the probe did not come to its end: ${p.failed}` };
  const faults = [];
  const text = String(p.text ?? "");
  const lines = text.split("\n").filter((l) => l.trim());
  const mean = lines.find((l) => l.startsWith(`${words.mean}:`)) ?? "";
  if (!p.done) faults.push("the page does not say the probe is done");
  if (!text.trim()) faults.push("the text field is empty");
  else {
    if (lines[0] !== words.title) faults.push(`the text does not begin with "${words.title}"`);
    if (!/:\s*[\d.]+ ms/.test(mean)) faults.push(`the text holds no measured "${words.mean}"`);
  }
  if (text && p.selected !== text.length) faults.push(`selecting the field takes ${p.selected ?? 0} of its ${text.length} characters`);
  if ((p.errors ?? []).length) faults.push(`the page threw: ${p.errors[0]}`);
  if (faults.length) return { state: FAIL, name, words: faults.join("; ") };
  if (p.clipboard === null || p.clipboard === undefined) {
    return { state: NONE, name, words: `the text is there (${lines.length} lines, "${mean}") and the field selects whole, but this browser did not let the clipboard be read back${p.clipboardFailed ? ` (${p.clipboardFailed})` : ""}, so the copy by the button is not measured` };
  }
  if (p.clipboard !== text) return { state: FAIL, name, words: `after a real click on "${p.buttonBefore ?? "the button"}" the clipboard holds ${p.clipboard.length} characters, not the field's ${text.length}` };
  if (p.button !== words.copied) return { state: FAIL, name, words: `the text was copied, but the button says "${p.button}", not "${words.copied}"` };
  return { state: PASS, name, words: `${p.query ?? "?mode=probe"} opened${/tier=/.test(p.query ?? "") ? " (a tier named in the address: the probe of the tier the page takes of itself was not run to its end)" : ""}; after a real click on "Sit down" the page says "${p.say}"${p.probeSeconds ? ` (${p.probeSeconds} s after the press, a measure)` : ""}; the field holds ${lines.length} lines of plain text ("${mean}"), read-only ${p.readOnly ? "yes" : "no"}, and selects whole (${p.selected} characters); a real click on "${p.buttonBefore}" put the same ${text.length} characters on the clipboard and the button says "${p.button}"` };
};

/**
 * What is wrong with one row as the viewer showed it in one way (`stepped` true or false). `row[way]`:
 * { states: [3], frames: [3], moved, pair: { steps: [a, b], frames: [a, b], same } } at a quarter, a half and
 * three quarters of the row's length, and at two ticks that follow each other inside one face step.
 * `moved` is by those three instants and, where they show one face, by every tick of the row (`everyTick`).
 */
export const rowFaults = (row, stepped) => {
  if (row.failed) return [`the viewer threw: ${row.failed}`];
  if (row.noFile) return ["the viewer has no file for it (a resting mouth)"];
  const w = row[stepped ? "stepped" : "smooth"];
  if (!w) return ["not shown"];
  const faults = [];
  const off = w.states.filter((s) => s !== "playing");
  if (off.length) faults.push(`the row is "${off[0]}", not playing, at ${off.length} of ${w.states.length} instants`);
  else {
    if (!(w.frames[0] <= w.frames[1] && w.frames[1] <= w.frames[2] && w.frames[0] < w.frames[2])) faults.push(`its frames do not go on through the row (${w.frames.join(", ")})`);
    if (!row.silent && !w.moved) faults.push("a row with words, and the face is the same at every tick of it");
  }
  if (w.pair) {
    const [a, b] = w.pair.frames;
    if (w.pair.steps[0] !== w.pair.steps[1]) faults.push("no two ticks inside one face step were found");
    else if (stepped && !(a === b && w.pair.same)) faults.push(`stepped, the face changes inside one step (frames ${a} and ${b})`);
    else if (!stepped && a === b) faults.push(`smooth, the row stands still from one tick to the next (frame ${a} twice)`);
  } else faults.push("two ticks inside one step were not read");
  return faults;
};

/**
 * "the face viewer plays any line of any man, stepped and smooth": one line for a man and a way. `m`:
 * { man, failed?, headNote, listed: [ids of the viewer's own list], indexed: n rows of the man in the index,
 * rows: [...] , errors: [] }.
 */
export const faceLine = (m, stepped) => {
  const way = stepped ? "stepped" : "smooth";
  const name = `the face viewer plays any line of ${m.man}, ${way}`;
  if (m.failed) return { state: FAIL, name, words: `the viewer did not load: ${m.failed}` };
  if (m.headNote) return { state: FAIL, name, words: `the viewer says "${m.headNote}"` };
  const rows = m.rows ?? [];
  if (!rows.length) return { state: FAIL, name, words: "the viewer lists no row for him" };
  if (rows.length !== m.listed.length) return { state: NONE, name, words: `${rows.length} of the ${m.listed.length} rows the viewer lists were shown` };
  const bad = rows.map((r) => ({ id: r.id, faults: rowFaults(r, stepped) })).filter((r) => r.faults.length);
  const head = `every row the viewer lists for him (${rows.length}; the index of the faces holds ${m.indexed}) set and shown at a quarter, a half and three quarters of its length`;
  const faults = [];
  if (m.indexed !== m.listed.length) faults.push(`the viewer lists ${m.listed.length} rows, the index holds ${m.indexed} of his`);
  if (bad.length) faults.push(`${bad.length} of ${rows.length} rows not played as asked: ${few(bad.map((r) => `${r.id} (${r.faults[0]})`), 3)}`);
  if ((m.errors ?? []).length) faults.push(`the page threw: ${m.errors[0]}`);
  if (faults.length) return { state: FAIL, name, words: `${head}; ${faults.join("; ")}` };
  const silent = rows.filter((r) => r.silent).length;
  return {
    state: PASS,
    name,
    words: `${head}: each is playing with its frames going on, the face moves in each of the ${rows.length - silent} rows with words (${silent} are wordless), and ${stepped ? "two ticks inside one face step show the same face" : "the row goes on from one tick to the next"}; no page error`,
  };
};

/**
 * A real press on "Play with sound" plays a row from its start to its end. `plays`: one for each man:
 * { man, id, seconds, failed?, seen: [{ state, frame }], last, soundNote }.
 */
export const playLine = (plays) => {
  const name = 'a real press on "Play with sound" plays a row of each man to its end';
  if (!plays || !plays.length) return { state: NONE, name, words: "no row was played" };
  const faults = [];
  const said = [];
  for (const p of plays) {
    if (p.failed) {
      faults.push(`${p.man}, ${p.id}: ${p.failed}`);
      continue;
    }
    const playing = p.seen.filter((s) => s.state === "playing").map((s) => s.frame);
    const rising = playing.every((f, i) => i === 0 || f >= playing[i - 1]);
    const distinct = new Set(playing).size;
    if (distinct < 2) faults.push(`${p.man}, ${p.id}: seen playing at ${distinct} frame${distinct === 1 ? "" : "s"}, so it was not seen to go on`);
    else if (!rising) faults.push(`${p.man}, ${p.id}: its frames went back while it played`);
    else if (p.last !== "over" && p.last !== "none") faults.push(`${p.man}, ${p.id}: still "${p.last}" when the wait ended`);
    else said.push(`${p.man} ${p.id} (${p.seconds} s): seen playing at ${distinct} frames from ${playing[0]} to ${playing[playing.length - 1]}, then "${p.last}"; ${p.soundNote ? `the viewer says "${p.soundNote}"` : "its sound was started"}`);
  }
  if (plays.length < MEN.length) faults.push(`${plays.length} of ${MEN.length} men were played`);
  if (faults.length) return { state: FAIL, name, words: faults.join("; ") };
  return { state: PASS, name, words: `${said.join("; ")}. Whether a sound is heard is not measured` };
};

/** The real "Stepped" box of the viewer's panel switches the way. `boxes`: one for each man: { man, before, after, back }. */
export const boxLine = (boxes) => {
  const name = 'the viewer\'s own "Stepped" box switches between stepped and smooth';
  if (!boxes || !boxes.length) return { state: NONE, name, words: "the box was not pressed" };
  const bad = boxes.filter((b) => b.failed || !(b.before === "stepped" && b.after === "smooth" && b.back === "stepped"));
  if (bad.length) return { state: FAIL, name, words: bad.map((b) => `${b.man}: ${b.failed ?? `the readout said ${b.before}, ${b.after}, ${b.back}`}`).join("; ") };
  if (boxes.length < MEN.length) return { state: FAIL, name, words: `${boxes.length} of ${MEN.length} men` };
  return { state: PASS, name, words: `for ${boxes.map((b) => b.man).join(", ")}: opened stepped, a real click on the box and the readout says smooth, another and it says stepped; a still of each way` };
};

/** Every line of the pass, in order. */
export const modeLines = (r) => {
  const lines = [probeLine(r.probe)];
  for (const man of MEN) {
    const m = (r.men ?? []).find((x) => x.man === man);
    for (const stepped of [true, false]) lines.push(m ? faceLine(m, stepped) : { state: NONE, name: `the face viewer plays any line of ${man}, ${stepped ? "stepped" : "smooth"}`, words: "the viewer was not opened for him" });
  }
  lines.push(playLine(r.plays), boxLine(r.boxes));
  return lines;
};

export const lastLine = (lines) => {
  const fail = lines.filter((l) => l.state === FAIL).length;
  const none = lines.filter((l) => l.state === NONE).length;
  if (!fail && !none) return `Modes: PASS, ${lines.length} lines.`;
  return `Modes: FAIL, ${fail + none} of ${lines.length} lines not passed: ${fail} FAIL, ${none} NOT MEASURED.`;
};
