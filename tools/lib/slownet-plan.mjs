// The lines of tools/slownet.mjs: kit/09-QA-GAUNTLET.md, row 20, "Loading": "No line is called before its sound
// and face are loaded; no man is seen frozen while something loads", proved by a "Test with the network slowed".
// Pure: the tool reads the page, these functions say what the reading means. A line is PASS, FAIL or NOT MEASURED.
const PASS = "PASS";
const FAIL = "FAIL";
const NONE = "NOT MEASURED";
const few = (list, n = 4) => (list.length > n ? `${list.slice(0, n).join(", ")} and ${list.length - n} more` : list.join(", "));
const one = (n) => Math.round(n * 10) / 10;

/** The network as asked of the browser. `kbps` down and up, `latencyMs`. Bytes a second are what the browser is told. */
export const conditions = ({ down = 1600, up = 750, latencyMs = 150 } = {}) => ({
  down,
  up,
  latencyMs,
  downloadThroughput: Math.round((down * 1000) / 8),
  uploadThroughput: Math.round((up * 1000) / 8),
});

/**
 * Which files hold a row's sound and face. `audio`: public/audio/manifest.json; `index`: the audio packs' index
 * ({ packs, entries: { "audio/opus/voice/A1.01.ogg": [pack, offset, bytes] } }) or null; `faces`: { first: [row
 * ids of the first faces pack], later: [row ids of the later one] } with the packs' paths, or null.
 * Gives { voice: [paths, one for each set that may be asked], face: path or null, silent: the list has no voice }.
 */
export const filesOfLine = (id, { audio, index, packs, faces }) => {
  const piece = audio?.items?.[id]?.pieces?.[0]?.file ?? null;
  const voice = [];
  if (piece) {
    for (const set of Object.values(audio.sets ?? {})) {
      const file = `audio/${set.dir}/${piece}.${set.ext}`;
      const entry = index?.entries?.[file];
      voice.push(entry ? index.packs[entry[0]] : file);
    }
  }
  let face = null;
  if (faces && packs) face = faces.first.includes(id) ? packs.faces : faces.later.includes(id) ? packs.facesLater : null;
  return { voice: [...new Set(voice)], face, silent: !piece };
};

/** When a file had wholly arrived, in the page's own milliseconds, or null: `arrived` is { path's end: responseEnd }. */
export const arrivedAt = (path, arrived) => {
  if (!path) return null;
  const key = Object.keys(arrived).find((name) => name.endsWith(path));
  return key ? arrived[key] : null;
};

/**
 * One started row against the files. `line`: { id, tick, at (page ms), notLoaded }. Gives the faults, each one
 * sentence, and `early`: it started while some file the page later took was still on its way.
 */
export const lineFaults = (line, files, arrived) => {
  const faults = [];
  if (line.notLoaded) faults.push("the page itself marks it as started with its voice or face file not loaded (said silent)");
  if (!files.silent) {
    const times = files.voice.map((p) => arrivedAt(p, arrived)).filter((t) => t !== null);
    if (!times.length) faults.push("its voice file had not arrived when the watch ended");
    else if (Math.min(...times) > line.at) faults.push(`it started ${one((Math.min(...times) - line.at) / 1000)} s before its voice file had arrived`);
  }
  if (files.face) {
    const t = arrivedAt(files.face, arrived);
    if (t === null) faults.push("its face file had not arrived when the watch ended");
    else if (t > line.at) faults.push(`it started ${one((t - line.at) / 1000)} s before its face file had arrived`);
  }
  return faults;
};

/** "the network was slowed": the rate the largest file came at, against the rate asked. */
export const slowedLine = (r) => {
  const name = "the network was slowed, in a real browser";
  if (!r || r.failed) return { state: FAIL, name, words: `the page was not opened: ${r?.failed ?? "nothing was read"}` };
  const c = r.conditions;
  const asked = `asked of the browser: ${c.down} kbit/s down, ${c.up} kbit/s up, ${c.latencyMs} ms of delay, the service worker passed by, nothing kept from before`;
  const big = (r.resources ?? []).filter((x) => x.bytes > 500000 && x.ms > 0).sort((a, b) => b.bytes - a.bytes)[0];
  if (!big) return { state: NONE, name, words: `${asked}; no file of half a megabyte or more was seen to arrive, so the rate is not measured` };
  const rate = (big.bytes * 8) / big.ms;
  const words = `${asked}; measured: ${big.path} (${one(big.bytes / 1e6)} MB) took ${one(big.ms / 1000)} s, ${Math.round(rate)} kbit/s`;
  if (rate > c.down * 1.25) return { state: FAIL, name, words: `${words}: faster than asked, the network was not slowed` };
  return { state: PASS, name, words: `${words}; "Sit down" could be pressed ${one(r.buttonSeconds)} s after the page was asked for; the last file the page took arrived ${one(r.lastArrivalMs / 1000)} s after the press` };
};

/** "No line is called before its sound and face are loaded". `r.lines`: every row started; `r.files`: id to files. */
export const calledLine = (r) => {
  const name = "No line is called before its sound and face are loaded";
  if (!r || r.failed) return { state: NONE, name, words: "the night was not watched" };
  const lines = r.lines ?? [];
  if (!lines.length) return { state: NONE, name, words: `no line started in ${r.ticks} ticks` };
  const bad = lines.map((l) => ({ l, faults: lineFaults(l, r.files[l.id] ?? { voice: [], face: null, silent: true }, r.arrived) })).filter((x) => x.faults.length);
  const early = lines.filter((l) => l.at < r.lastArrivalMs).length;
  const silent = lines.filter((l) => (r.files[l.id] ?? { silent: true }).silent).length;
  const head = `${lines.length} lines started in ${r.ticks} ticks stepped at the game's own pace after a real click on "Sit down" (seed ${r.seed}); ${early} of them while files were still arriving`;
  if (bad.length) return { state: FAIL, name, words: `${head}; ${bad.length} called too soon: ${few(bad.map((x) => `${x.l.id} at tick ${x.l.tick} (${x.faults[0]})`), 3)}` };
  if (r.missed) return { state: NONE, name, words: `${head}; the page counts ${r.missed} more that the watch did not see start, so not every line was read` };
  if (!early) return { state: NONE, name, words: `${head}: every file was in before the first line, so the slowed network tried nothing` };
  return { state: PASS, name, words: `${head}; none is marked not loaded by the page, and each one's voice file and face file had wholly arrived before the tick it started${silent ? ` (${silent} have no voice in the list and are silent by the script)` : ""}` };
};

/**
 * "no man is seen frozen while something loads". By ticks: the clock went on and each man's state changed while
 * files were arriving. What is SEEN is for an eye: this line is never PASS. `r.men`: { name: { loading: { changes,
 * longest }, after: { changes, longest } } }.
 */
export const frozenLine = (r) => {
  const name = "no man is seen frozen while something loads";
  if (!r || r.failed) return { state: NONE, name, words: "the night was not watched" };
  const men = Object.entries(r.men ?? {});
  const still = men.filter(([, m]) => r.loadingTicks >= 600 && m.loading.changes === 0).map(([n]) => n);
  const said = men.map(([n, m]) => `${n}'s state changed ${m.loading.changes} times while files arrived (longest stretch without a change ${m.loading.longest} ticks) and ${m.after.changes} times after (longest ${m.after.longest})`).join("; ");
  const words = `files were arriving over ticks 0 to ${r.loadingTicks} of ${r.ticks}; every tick asked for was stepped: ${r.stepped === r.ticks ? "yes" : `no, ${r.stepped} of ${r.ticks}`}; ${said}; the page drew ${r.frames.loading} pictures in that time (longest wait between two ${Math.round(r.frames.longestMs)} ms, a measure of this machine's drawing)`;
  if (r.stepped !== r.ticks) return { state: FAIL, name, words: `the clock stood: ${words}` };
  if (still.length) return { state: FAIL, name, words: `${still.join(", ")} did not change once while files arrived: ${words}` };
  return { state: NONE, name, words: `${words}. Whether a man is SEEN frozen is for an eye${(r.stills ?? []).length ? `: stills ${r.stills.join(", ")}` : ""}` };
};

export const slowLines = (r) => {
  const slowed = slowedLine(r);
  if (slowed.state === FAIL) {
    return [slowed, { state: NONE, name: "No line is called before its sound and face are loaded", words: "the network was not slowed, so nothing was tried" }, { state: NONE, name: "no man is seen frozen while something loads", words: "the network was not slowed, so nothing was tried" }];
  }
  return [slowed, calledLine(r), frozenLine(r)];
};

export const lastLine = (lines) => {
  const fail = lines.filter((l) => l.state === FAIL).length;
  const none = lines.filter((l) => l.state === NONE).length;
  if (!fail && !none) return `Slowed network: PASS, ${lines.length} lines.`;
  return `Slowed network: FAIL, ${fail + none} of ${lines.length} lines not passed: ${fail} FAIL, ${none} NOT MEASURED.`;
};
