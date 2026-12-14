#!/usr/bin/env node
// npm run hostcheck -- [--strict] [--skip-build] [--dist DIR] [--record FILE] [--live [--url ADDRESS]]
// Run it as: node tools/hostcheck.mjs
// The clean build against budgets.site, and the headset-permission check named in host.xrCheck
// (kit/05-ARCHITECTURE.md, Hosting and the live address; kit/07-QUALITY-BAR.md, Machine checks).
//   1. dist/ is deleted and built again with tools/build.mjs (unless --skip-build).
//   2. Sizes: the whole site, the largest file (budgets.site.largestFileMb, the same number as
//      repo.hostedFileMaxMb), and the first load: the site is served from this machine as its own page,
//      opened as a visitor would, and every file asked for until the Sit down button is in the page with
//      its still shown is added up and held to budgets.site.firstLoadMb. (kit/02-SUBJECT.md, Progressive
//      loading: "the page and its still first (`budgets.site.firstLoadMb`); the room, the men and the first
//      night's lines while the player reads the button". The lead's ruling B356, Dec 4, 2026: until then
//      this sum ran on to vrPoker.ready, which counted the room and the men in.) A second sum, every file
//      asked for until the game says it is ready, and the seconds to that, is printed in every run and kept
//      in the record: a tracked number with no limit in the kit, so that growth is seen. A page that shows
//      no button before the game is ready has the one sum for both, the larger.
//   3. Nothing is asked of another address, and index.html asks only for relative paths.
//   4. The sound that ships (kit/addenda/005, Decision B14): audio/manifest.json, two sets, and in each the
//      short file the game decodes at the start; every shipped file the manifest names is in the site.
//      Until the sound ships this is a warning, "not shipped yet"; with --strict it is a failure.
//   4b. The music's credits (kit/12-SOUND.md, section 7: "A build without them is not shipped"; the manager's
//      call M34). A build that holds any file under audio/*/music/ must carry the credit line of every piece of
//      the config (music.radio, then music.tape): the piece's title, the author, the licence and its address.
//      The check reads the TEXT of the built JavaScript (every .js, .mjs and .html file of the build): a line
//      is carried when the text holds it whole, or holds what src/copy.ts makes it from (music.creditPattern,
//      the piece's title, and the call that puts a title into the pattern). And no text file of the build may
//      hold the words "supplied by Brandon Church". Both are failures with and without --strict.
//   4c. What must not ship (kit/09-QA-GAUNTLET.md, Hosting and the machine: "nothing listed in `.vercelignore`
//      is in `dist/`"). The rules of the repo's .vercelignore are read and held against every file of the
//      site by its path inside the site. A file that a rule names, a rule in a form this check does not
//      read, a folder rule that does not start with a slash (kit/05-ARCHITECTURE.md, Hosting and the live
//      address: "each folder rule starting with a slash"), an ignore file with no rule in it, and no ignore
//      file at all are each a failure, with and without --strict.
//   5. The page that holds the game is asked whether the browser feature host.xrCheck is allowed there.
//      With --live the same question is put at the live address of kit/PROGRESS.md (or --url); a wall or a
//      bot check there is recorded as UNKNOWN and is not a failure of this command.
// The record is out/work/hostcheck/hostcheck.json. Exit 0 when every line passes, 1 when one fails.
import { createServer } from "node:http";
import { existsSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { extname, join, normalize, relative, resolve, sep } from "node:path";
import { UsageError, main, parse, lines, mb, recordOf, writeJson, shown, oneLine, root, config, at } from "./lib/cli.mjs";

export const USAGE = "Usage: node tools/hostcheck.mjs [--strict] [--skip-build] [--dist DIR] [--record FILE] [--live [--url ADDRESS]]";

export const walk = (dir) => {
  const files = [];
  const go = (d) => {
    for (const name of readdirSync(d).sort()) {
      const p = join(d, name);
      const s = statSync(p);
      if (s.isDirectory()) go(p);
      else files.push({ file: relative(dir, p).split(sep).join("/"), bytes: s.size });
    }
  };
  go(dir);
  return files;
};

/** The size lines, from a list of files and the config. Pure. MB is a million bytes, as in tools/build.mjs. */
export const sizeLines = (files, cfg, firstLoad = null) => {
  const b = cfg.budgets.site;
  const out = [];
  const total = files.reduce((n, f) => n + f.bytes, 0);
  const largest = [...files].sort((x, y) => y.bytes - x.bytes)[0];
  const over = files.filter((f) => f.bytes > cfg.repo.hostedFileMaxMb * 1e6);
  out.push({ name: "the site has files", pass: files.length > 0 && files.some((f) => f.file === "index.html"), detail: files.length ? `${files.length} files${files.some((f) => f.file === "index.html") ? ", index.html among them" : ", but no index.html"}` : "the folder is empty" });
  out.push({ name: "the whole site", pass: total <= b.totalMb * 1e6, detail: `${mb(total)} of budgets.site.totalMb ${b.totalMb} MB` });
  out.push({ name: "the largest file", pass: !!largest && largest.bytes <= b.largestFileMb * 1e6, detail: largest ? `${largest.file}, ${mb(largest.bytes)} of budgets.site.largestFileMb ${b.largestFileMb} MB` : "no file" });
  out.push({ name: "the two limits on one file are the same number", pass: b.largestFileMb === cfg.repo.hostedFileMaxMb, detail: `budgets.site.largestFileMb ${b.largestFileMb}, repo.hostedFileMaxMb ${cfg.repo.hostedFileMaxMb}` });
  out.push({ name: "no shipped file over the hosted limit", pass: over.length === 0, detail: over.length ? `${over.length} over ${cfg.repo.hostedFileMaxMb} MB: ${over.slice(0, 5).map((f) => `${f.file} ${mb(f.bytes)}`).join(", ")}` : `none over repo.hostedFileMaxMb ${cfg.repo.hostedFileMaxMb} MB` });
  if (firstLoad) {
    const at = typeof firstLoad.seconds === "number" ? ` (${firstLoad.seconds.toFixed(1)} s)` : "";
    const until = firstLoad.until === "button" ? `the Sit down button was in the page with its still shown${at}` : firstLoad.until === "no button" ? `the game said it was ready${at}; the page showed no Sit down button with its still before that` : "the game said it was ready";
    out.push({ name: "the first load", pass: firstLoad.ready && firstLoad.bytes <= b.firstLoadMb * 1e6, detail: `${firstLoad.files} files, ${mb(firstLoad.bytes)} of budgets.site.firstLoadMb ${b.firstLoadMb} MB, asked for until ${firstLoad.ready ? until : `${firstLoad.until === "button" ? `${until}; ` : "the page loaded; "}the game never said it was ready (${firstLoad.why})`}` });
  }
  return out;
};

/**
 * The two sums of one visit. Pure. `asked` is every file with its bytes and the moment it was first asked for;
 * `buttonAt` the moment the Sit down button was in the page with its still shown (null: never before the game
 * was ready); `readyAt` the moment the game said it was ready (or the visit gave up); `startedAt` the moment
 * the page was asked for. The first sum is what was asked for up to `buttonAt` and is the one held to
 * budgets.site.firstLoadMb; the second is everything asked for until the game was ready, with no limit.
 */
export const loadSums = (asked, { startedAt, buttonAt, readyAt, ready, why }) => {
  const sum = (list) => ({ files: list.length, bytes: list.reduce((n, f) => n + f.bytes, 0) });
  const plain = (list) => list.map((f) => ({ file: f.file, bytes: f.bytes }));
  const whole = { ...sum(asked), seconds: (readyAt - startedAt) / 1000, ready, list: plain(asked) };
  if (buttonAt === null) return { first: { ...sum(asked), ready, why, until: "no button", seconds: whole.seconds, list: plain(asked) }, untilReady: whole };
  const before = asked.filter((f) => f.at <= buttonAt);
  return { first: { ...sum(before), ready, why, until: "button", seconds: (buttonAt - startedAt) / 1000, list: plain(before) }, untilReady: whole };
};

/** The line printed in every run for the second sum. Pure. */
export const untilReadyLine = (u) => `NOTE  asked for until ${u.ready ? "the game said it was ready" : "the visit ended (the game never said it was ready)"}: ${u.files} files, ${u.bytes} bytes (${mb(u.bytes)}), ${u.seconds.toFixed(1)} s. Tracked, with no limit in the kit: budgets.site.firstLoadMb is held by the first load, which ends at the Sit down button.`;

/** Runs in the page before any of its code: writes down the moment the Sit down button is there with its still. */
const watchForButton = () => {
  const shown = () => !!document.getElementById("sit") && !!document.body && document.body.dataset.picture === "still" && !!document.querySelector("#still > *");
  const look = () => {
    if (window.__hostcheckButtonAt === undefined && shown()) window.__hostcheckButtonAt = Date.now();
  };
  new MutationObserver(look).observe(document, { childList: true, subtree: true, attributes: true, attributeFilter: ["data-picture"] });
  look();
};

/** The paths index.html asks for that are not relative. */
/**
 * The sound that ships (kit/addenda/005-sound-that-does-not-decode.md; Decision B14). The built site must
 * hold the sound manifest, two shipped sets, and in each set the short file the game decodes at the start;
 * and every shipped file the manifest names must be in the site. Pure: the manifest as read (or null) and
 * the site's files. Two shapes of the manifest are read, because both exist on the branches today:
 *   the engine's: sets.first/second { dir, ext, probe }, items.<id>.pieces[].file (no extension)
 *   the buyer's:  sets.<name> { folder, extension }, decodeTest.<name>.file, and paths under public/audio/
 * Without a manifest the row is a warning, "not shipped yet"; with `strict` it is a failure.
 */
export const soundRow = (manifest, files, { strict = false, where = "audio/manifest.json" } = {}) => {
  const name = "the sound that ships: the manifest, two sets, the start's decode file in each";
  if (!manifest) return { name, pass: !strict, warn: !strict, detail: strict ? "the built site has no audio/manifest.json" : "not shipped yet: the built site has no audio/manifest.json (a failure with --strict)", sets: [], named: 0, missing: [] };
  const have = new Set(files.map((f) => f.file));
  const inSite = (p) => String(p).replace(/^\.?\/+/, "").replace(/^public\//, "");
  const withExt = (file, ext) => (ext && !file.toLowerCase().endsWith(`.${ext.toLowerCase()}`) ? `${file}.${ext}` : file);
  const under = (dir, file) => {
    const d = inSite(dir);
    const base = d.startsWith("audio/") || d === "audio" ? d : `audio/${d}`;
    return `${base.replace(/\/+$/, "")}/${String(file).replace(/^\/+/, "")}`;
  };
  const sets = [];
  const problems = [];
  for (const [key, set] of Object.entries(manifest.sets && typeof manifest.sets === "object" ? manifest.sets : {})) {
    if (!set || typeof set !== "object") continue;
    const dir = set.dir ?? set.folder;
    const ext = String(set.ext ?? set.extension ?? "").replace(/^\./, "");
    const named = set.probe !== undefined ? (dir !== undefined ? withExt(under(dir, set.probe), ext) : null) : manifest.decodeTest?.[key]?.file ? inSite(manifest.decodeTest[key].file) : null;
    sets.push({ set: key, dir: dir === undefined ? null : inSite(dir), ext, probe: named, probeThere: !!named && have.has(named) });
    if (dir === undefined) problems.push(`set ${key} names no folder`);
    if (!named) problems.push(`set ${key} names no decode file`);
    else if (!have.has(named)) problems.push(`set ${key}: its decode file ${named} is not in the site`);
  }
  if (sets.length < 2) problems.push(`${sets.length} shipped set${sets.length === 1 ? "" : "s"} named, two are needed (the first choice and the second)`);
  // Every shipped file the manifest names: the pieces of each item in each set, and any path under public/audio/.
  const namedFiles = new Set();
  for (const item of Object.values(manifest.items && typeof manifest.items === "object" ? manifest.items : {})) {
    for (const piece of Array.isArray(item?.pieces) ? item.pieces : []) {
      if (typeof piece?.file !== "string") continue;
      for (const s of sets) if (s.dir !== null) namedFiles.add(withExt(under(s.dir, piece.file), s.ext));
    }
  }
  const visit = (v) => {
    if (typeof v === "string") {
      if (/^(\.?\/)?public\/audio\/[^\s]+\.[a-z0-9]+$/i.test(v)) namedFiles.add(inSite(v));
    } else if (Array.isArray(v)) v.forEach(visit);
    else if (v && typeof v === "object") Object.values(v).forEach(visit);
  };
  visit(manifest);
  const missing = [...namedFiles].filter((f) => !have.has(f)).sort();
  if (missing.length) problems.push(`${missing.length} of ${namedFiles.size} files the manifest names are not in the site: ${missing.slice(0, 4).join(", ")}`);
  return { name, pass: problems.length === 0, warn: false, detail: problems.length ? problems.join("; ") : `${where}; sets ${sets.map((s) => `${s.set} (${s.probe})`).join(" and ")}; ${namedFiles.size} named files, all in the site`, sets, named: namedFiles.size, missing };
};

/** A shipped piece of music: any file under audio/<set>/music/. */
export const MUSIC_FILE = /^audio\/[^/]+\/music\/[^/]+$/;
/** The builder's old sentence about the music (the manager's call M34): in no file of the kit, and in no build. */
export const OLD_SENTENCE = "supplied by Brandon Church";
/** The files of a build that are read as text for the credits. */
export const CODE_FILE = /\.(js|mjs|html)$/i;
export const TEXT_FILE = /\.(js|mjs|html|css|json|txt|md|svg|map|webmanifest)$/i;
/** The text as a reader of the page would have it: a quote the bundler escaped is the quote again. */
const unescaped = (text) => text.replace(/\\(["'`])/g, "$1");

/**
 * The music's credits in a build, as two lines of the check. Pure: `files` is the build's list ({ file }),
 * `texts` the text of its text files ([{ file, text }]), `music` the config's `music`.
 * 1. Where the build holds a file under audio/<set>/music/, the built JavaScript's text must carry the credit
 *    line of every piece: the line whole (music.creditPattern with the title in it), or the three things
 *    src/copy.ts makes it from: the pattern, the piece's title, and the call that puts a title into the
 *    pattern (`.replace("<Title>", ...)`). The title, the author, the licence and its address must each be in
 *    that text. A build without the music has no credit line to miss: it passes.
 * 2. No text file of the build holds the words of OLD_SENTENCE.
 * What a text cannot show: that the Credits panel is drawn. That is seen on the page, not here.
 */
export const creditRows = (files, texts, music) => {
  const shipped = files.filter((f) => MUSIC_FILE.test(f.file)).map((f) => f.file);
  const code = unescaped(texts.filter((t) => CODE_FILE.test(t.file)).map((t) => t.text).join("\n"));
  const pieces = [...music.radio, music.tape];
  const made = code.includes(music.creditPattern) && /\.replace\(\s*["'`]<Title>["'`]\s*,/.test(code);
  const lines = pieces.map((p) => {
    const line = music.creditPattern.replace("<Title>", p.title);
    const whole = code.includes(line);
    const parts = { title: p.title, author: music.artist, licence: music.licence, address: music.licenceUrl };
    const lacks = Object.entries(parts).filter(([, v]) => !line.includes(v) || !code.includes(v)).map(([k]) => k); // in the line as the config makes it, and in the build's text
    return { id: p.id, title: p.title, line, carried: (whole || (made && code.includes(p.title))) && lacks.length === 0, how: whole ? "the line whole" : made ? "the pattern, the title and the call that joins them" : "not made", lacks };
  });
  const missing = lines.filter((l) => !l.carried);
  const credits = {
    name: "the music's credit lines are in the build",
    pass: shipped.length === 0 || missing.length === 0,
    detail: shipped.length === 0
      ? "no file under audio/*/music/ in the build: no credit line is asked"
      : missing.length
        ? `${shipped.length} files of music are in the build and ${missing.length} of ${lines.length} credit lines are not in the built JavaScript's text: ${missing.map((l) => `"${l.title}"${l.lacks.length ? ` (no ${l.lacks.join(", no ")})` : ""}`).join("; ")}. kit/12-SOUND.md, section 7: a build without them is not shipped`
        : `${shipped.length} files of music in the build; ${lines.length} of ${lines.length} credit lines in the built JavaScript's text, each with its title, author, licence and address`,
    music: shipped.length, lines,
  };
  const words = new RegExp(OLD_SENTENCE.split(" ").join("\\s+"), "i");
  const holds = texts.filter((t) => words.test(t.text)).map((t) => t.file);
  const old = { name: `no file of the build says "${OLD_SENTENCE}"`, pass: holds.length === 0, detail: holds.length ? `the words are in ${holds.slice(0, 5).join(", ")}${holds.length > 5 ? ` and ${holds.length - 5} more` : ""}` : `${texts.length} text files read, none holds the words`, files: holds };
  return [credits, old];
};

/** The same, read from a built folder on disk. */
export const creditRowsOf = (dist, music, files = walk(dist)) => creditRows(files, files.filter((f) => TEXT_FILE.test(f.file)).map((f) => ({ file: f.file, text: readFileSync(join(dist, f.file), "utf8") })), music);

/** The file at the top of the repo that lists what must not ship (kit/05-ARCHITECTURE.md, Hosting and the live address). */
export const IGNORE_FILE = ".vercelignore";

/** A control character: a code under 32, or 127. */
const CONTROL = /[\x00-\x1f\x7f]/;

/**
 * A rule as it is printed. Pure. A control character is never printed raw: a carriage return is written \r,
 * a tab \t, any other \x and its two hex digits; and the codes follow in words, so that the line cannot be
 * taken for a rule that holds a backslash.
 */
export const ruleShown = (rule) => {
  const codes = [...new Set([...rule].filter((c) => CONTROL.test(c)).map((c) => c.charCodeAt(0)))];
  if (codes.length === 0) return rule;
  const shown = rule.replace(/[\x00-\x1f\x7f]/g, (c) => (c === "\r" ? "\\r" : c === "\t" ? "\\t" : `\\x${c.charCodeAt(0).toString(16).padStart(2, "0")}`));
  return `${shown} (control character, code ${codes.join(", ")})`;
};

/**
 * The rules of the ignore file. Pure: the file's text. A blank line and a line that starts with # are not
 * rules. The forms read here are the ones the file holds today: names joined by slashes, a * inside a name,
 * a slash at the start (the rule is held to the top) and a slash at the end (the rule names a folder).
 * A rule with !, ?, [, ], a backslash or ** in it is marked `read: false`: it is said, never passed over.
 * So is a rule that still holds a control character after the trim (a code under 32, or 127): a carriage
 * return alone is not taken as a line end here, and a tab is not a space.
 */
export const ignoreRules = (text) =>
  String(text)
    .split(/\r?\n/)
    .map((raw, i) => ({ line: i + 1, rule: raw.trim() }))
    .filter((r) => r.rule !== "" && !r.rule.startsWith("#"))
    .map(({ line, rule }) => {
      const parts = rule.replace(/^\/+/, "").replace(/\/+$/, "").split("/");
      const read = !/[!?[\]\\]|\*\*/.test(rule) && !CONTROL.test(rule) && parts.every((p) => p !== "" && p !== "." && p !== "..");
      return { line, rule, top: rule.startsWith("/"), folder: rule.endsWith("/"), parts, read };
    });

/** One name of a rule as a test of one name of a path: a * is any run of characters that are not a slash. */
const nameTest = (part) => new RegExp(`^${part.split("*").map((s) => s.replace(/[.+^$(){}|]/g, "\\$&")).join("[^/]*")}$`);

/**
 * True when a rule of ignoreRules names this file of the site or a folder it lies in. Pure. `file` is the
 * path inside the site, with forward slashes. A rule with a slash at its start or in its middle is held to
 * the top of the site; a rule of one name is tried at every depth. A rule that ends in a slash names a
 * folder only: at least one more name of the path must follow what it matched.
 */
export const ignoredBy = (file, rule) => {
  const names = file.split("/");
  const tests = rule.parts.map(nameTest);
  const last = names.length - tests.length - (rule.folder ? 1 : 0); // the last place the rule can start
  const starts = rule.top || tests.length > 1 ? [0] : names.map((_, i) => i);
  return starts.some((i) => i <= last && tests.every((t, j) => t.test(names[i + j])));
};

/**
 * "Nothing listed in `.vercelignore` is in `dist/`" (kit/09-QA-GAUNTLET.md, Hosting and the machine). Pure:
 * the ignore file's text (null: there is no such file) and the site's files. Each rule is held against the
 * site's own paths: /kit/ is a folder kit at the top of the site, *.blend a file or folder of that name at
 * any depth. A rule that ends in a slash and does not start with one fails by name (kit/05-ARCHITECTURE.md,
 * Hosting and the live address: "each folder rule starting with a slash"). What this cannot show: that a
 * file of the site is a copy, under another name, of something an ignored folder holds; and that the upload
 * itself was made with the ignore file applied.
 */
export const ignoreRow = (text, files, { where = IGNORE_FILE } = {}) => {
  const name = `nothing listed in ${where} is in the site`;
  if (text === null || text === undefined) return { name, pass: false, detail: `there is no ${where} at the top of the repo: what must not ship is listed nowhere (kit/05-ARCHITECTURE.md, Hosting and the live address)`, rules: 0, unread: [], noSlash: [], listed: 0, matched: [] };
  const rules = ignoreRules(text);
  const unread = rules.filter((r) => !r.read);
  const readable = rules.filter((r) => r.read);
  const folders = rules.filter((r) => r.folder);
  const noSlash = folders.filter((r) => !r.top);
  const matched = [];
  for (const f of files) {
    const by = readable.find((r) => ignoredBy(f.file, r));
    if (by) matched.push({ file: f.file, rule: by.rule, line: by.line });
  }
  const problems = [];
  if (rules.length === 0) problems.push(`${where} holds no rule`);
  if (unread.length) problems.push(`${unread.length} of ${rules.length} rules are in a form this check does not read: ${unread.slice(0, 5).map((r) => `line ${r.line}, ${ruleShown(r.rule)}`).join("; ")}`);
  if (noSlash.length) problems.push(`${noSlash.length} of ${folders.length} folder rules do not start with a slash: ${noSlash.slice(0, 5).map((r) => `line ${r.line}, ${ruleShown(r.rule)}`).join("; ")}`);
  if (matched.length) problems.push(`${matched.length} of ${files.length} files of the site are listed: ${matched.slice(0, 5).map((m) => `${m.file} (line ${m.line}, ${m.rule})`).join("; ")}`);
  const top = rules.filter((r) => r.top).length;
  return { name, pass: problems.length === 0, detail: problems.length ? problems.join(". ") : `${rules.length} rules read (${top} with a slash at the start, ${rules.length - top} without); ${files.length} files of the site, none listed`, rules: rules.length, unread: unread.map((r) => r.rule), noSlash: noSlash.map((r) => r.rule), listed: matched.length, matched: matched.slice(0, 50) };
};

export const absolutePaths = (html) => [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => /^(\/|[a-z][a-z0-9+.-]*:)/i.test(u) && !/^(data|blob|#)/i.test(u));

const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".wasm": "application/wasm", ".glb": "model/gltf-binary", ".mp3": "audio/mpeg", ".ogg": "audio/ogg", ".wav": "audio/wav", ".ktx2": "image/ktx2" };

/** Serves a folder as a plain static site and remembers which files were asked for. */
export const serve = (dir) =>
  new Promise((done, fail) => {
    const asked = new Map();
    const askedAt = new Map();
    const missing = [];
    const server = createServer((req, res) => {
      let path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      if (path.endsWith("/")) path += "index.html";
      const file = normalize(join(dir, path));
      if (!file.startsWith(resolve(dir)) || !existsSync(file) || !statSync(file).isFile()) {
        missing.push(path);
        res.writeHead(404).end("not found");
        return;
      }
      const body = readFileSync(file);
      const name = relative(dir, file).split(sep).join("/");
      asked.set(name, body.length);
      if (!askedAt.has(name)) askedAt.set(name, Date.now());
      res.writeHead(200, { "content-type": types[extname(file).toLowerCase()] ?? "application/octet-stream", "content-length": body.length, "cache-control": "no-store" }).end(body);
    });
    server.once("error", fail);
    server.listen(0, "127.0.0.1", () => done({ server, asked, askedAt, missing, address: `http://127.0.0.1:${server.address().port}/`, close: () => new Promise((r) => server.close(r)) }));
  });

// Runs in the page: is the feature allowed where the game is, and is the game the top page.
const pageProbe = (feature) => {
  const policy = document.featurePolicy || document.permissionsPolicy;
  let allowed = "UNKNOWN (the browser gives no policy to read)";
  try {
    if (policy && typeof policy.allowsFeature === "function") allowed = policy.allowsFeature(feature) ? "allowed" : "not allowed";
  } catch (e) {
    allowed = `UNKNOWN (${e.message})`;
  }
  return { href: location.href, title: document.title, top: window.top === window, feature: allowed, xr: "xr" in navigator, secure: window.isSecureContext, canvas: !!document.querySelector("canvas"), game: !!window.vrPoker };
};

/** Opens the served site as a visitor would and reports what was asked for and what the page allows. */
export const visit = async (dir, feature) => {
  const { launch } = await import("./lib/browser.mjs");
  const site = await serve(dir);
  const { browser, page, consoleLines } = await launch({ width: 1280, height: 720 });
  const outside = [];
  try {
    await page.route("**/*", (route) => {
      const url = route.request().url();
      if (url.startsWith(site.address) || /^(data|blob|about):/.test(url)) return route.continue();
      outside.push(url);
      return route.abort();
    });
    await page.addInitScript(watchForButton);
    const startedAt = Date.now();
    await page.goto(site.address, { waitUntil: "load", timeout: 600000 });
    // The game sets window.vrPoker once its start has asked which sound set this browser decodes (src/main.ts), which is
    // after the page's load: wait for it as tools/lib/frozen.mjs does, and say so when it never comes.
    await page.waitForFunction(() => window.vrPoker && window.vrPoker.ready, null, { timeout: 120000 }).catch(() => {});
    const state = await page.evaluate(async () => {
      const game = window.vrPoker;
      if (!game || !game.ready) return { ready: false, why: "the page has no vrPoker.ready" };
      try {
        await game.ready;
        return { ready: true, why: "" };
      } catch (e) {
        return { ready: false, why: String(e && e.message ? e.message : e).slice(0, 200) };
      }
    });
    const readyAt = Date.now();
    const buttonAt = await page.evaluate(() => (typeof window.__hostcheckButtonAt === "number" ? window.__hostcheckButtonAt : null));
    const seen = await page.evaluate(pageProbe, feature);
    return { address: site.address, startedAt, buttonAt, readyAt, asked: [...site.asked].map(([file, bytes]) => ({ file, bytes, at: site.askedAt.get(file) })), missing: site.missing, outside, ...state, probe: seen, console: consoleLines.filter((l) => /^(error|pageerror)/.test(l)).slice(0, 8) };
  } finally {
    await browser.close();
    await site.close();
  }
};

/** The same question at the live address. Never a failure: what was served is written down. */
const visitLive = async (url, feature) => {
  const { launch } = await import("./lib/browser.mjs");
  const { browser, page } = await launch({ width: 1280, height: 720 });
  try {
    const response = await page.goto(url, { waitUntil: "load", timeout: 60000 });
    const seen = [];
    for (const frame of page.frames()) {
      try {
        seen.push(await frame.evaluate(pageProbe, feature));
      } catch (e) {
        seen.push({ href: frame.url(), error: oneLine(e) });
      }
    }
    const game = seen.find((f) => f.game && f.canvas);
    return { asked: url, httpStatus: response ? response.status() : 0, served: game ? "the game's page" : "not the game (a wall, a bot check or an error)", gameIsTopPage: game ? game.top : null, result: game ? game.feature : "UNKNOWN (the game was not served to this browser)", frames: seen };
  } catch (e) {
    return { asked: url, served: "nothing", result: `UNKNOWN (${oneLine(e)})` };
  } finally {
    await browser.close();
  }
};

const run = async (argv) => {
  const o = parse(argv, { valued: ["dist", "url", "record"], switches: ["skip-build", "live", "strict"] });
  if (o._.length) throw new UsageError(`Unexpected: ${o._.join(" ")}`);
  const cfg = config();
  const dist = o.dist ? resolve(o.dist) : at("dist");
  const feature = cfg.host.xrCheck;
  // The record the gate reads is written only for the repo's own dist/; any other folder gets its own file.
  const recordFile = o.record ? resolve(o.record) : join(at("out", "work", "hostcheck"), o.dist ? "hostcheck.other.json" : "hostcheck.json");
  const l = lines();
  let build = { ran: false };
  if (!o["skip-build"]) {
    if (o.dist) throw new UsageError("--dist is checked as it stands: give --skip-build with it.");
    rmSync(dist, { recursive: true, force: true });
    const r = spawnSync(process.execPath, [at("tools", "build.mjs")], { cwd: root, encoding: "utf8", maxBuffer: 1 << 26 });
    const tail = ((r.stdout || "") + (r.stderr || "")).trim().split("\n").filter((x) => x.trim()).slice(-1)[0] || "";
    build = { ran: true, exit: r.status, last: tail };
    l.say(r.status === 0, "a clean build", r.status === 0 ? `dist/ deleted and built again with tools/build.mjs. ${tail}` : `tools/build.mjs exit ${r.status}. ${tail}`);
  }
  if (!existsSync(join(dist, "index.html"))) {
    l.say(false, "the site has files", `${shown(dist)} has no index.html`);
    writeJson(recordFile, await recordOf(import.meta.url, { what: "hostcheck", pass: false, dist: shown(dist), build, lines: l.all }, { browser: true }));
    return 1;
  }
  const files = walk(dist);
  let seen = null;
  let visitError = "";
  try {
    seen = await visit(dist, feature);
  } catch (e) {
    visitError = oneLine(e);
  }
  const sums = seen ? loadSums(seen.asked, seen) : null;
  const first = sums ? sums.first : null;
  for (const s of sizeLines(files, cfg, first)) l.say(s.pass, s.name, s.detail);
  if (sums) console.log(untilReadyLine(sums.untilReady));
  const absolute = absolutePaths(readFileSync(join(dist, "index.html"), "utf8"));
  l.say(absolute.length === 0, "index.html asks only for relative paths", absolute.length ? `not relative: ${absolute.join(", ")}` : "every src and href is relative");
  if (!seen) l.say(false, "the site opens as its own page", `the visit could not be made: ${visitError}`);
  else {
    l.say(seen.outside.length === 0 && seen.missing.length === 0, "no outside call and no missing file", seen.outside.length || seen.missing.length ? `asked of other addresses: ${seen.outside.slice(0, 5).join(", ") || "none"}; missing from the site: ${seen.missing.slice(0, 5).join(", ") || "none"}` : `${seen.asked.length} files asked for, all from the site itself`);
    l.say(seen.probe.feature === "allowed" && seen.probe.top, `the headset permission ${feature}, where the build is served as its own page`, `${seen.probe.feature}; the game is ${seen.probe.top ? "the top page" : "inside a frame"}; navigator.xr ${seen.probe.xr ? "present" : "absent"}; secure context ${seen.probe.secure}`);
  }
  // The sound that ships (addendum 005, Decision B14).
  const manifestFile = files.find((f) => /^audio\/manifest\.json$/i.test(f.file));
  let manifest = null;
  let manifestFault = "";
  if (manifestFile) {
    try {
      manifest = JSON.parse(readFileSync(join(dist, manifestFile.file), "utf8"));
    } catch (e) {
      manifestFault = oneLine(e);
    }
  }
  const sound = manifestFault ? { name: "the sound that ships: the manifest, two sets, the start's decode file in each", pass: false, warn: false, detail: `${manifestFile.file} cannot be read: ${manifestFault}`, sets: [], named: 0, missing: [] } : soundRow(manifest, files, { strict: !!o.strict, where: manifestFile?.file });
  if (sound.warn) {
    console.log(`WARN  ${sound.name}: ${sound.detail}`);
    l.all.push({ name: sound.name, pass: true, warn: true, detail: sound.detail });
  } else l.say(sound.pass, sound.name, sound.detail);

  // The music's credits, and the old sentence (kit/12, section 7; M34): failures with and without --strict.
  const credits = creditRowsOf(dist, cfg.music, files);
  for (const row of credits) l.say(row.pass, row.name, row.detail);

  // What the deploy itself could take away: a Permissions-Policy header in vercel.json.
  let header = "vercel.json sets no Permissions-Policy header";
  let headerOk = true;
  try {
    const text = readFileSync(at("vercel.json"), "utf8");
    const m = new RegExp(`${feature}=\\(\\s*\\)`).exec(text);
    if (m) {
      headerOk = false;
      header = `vercel.json turns ${feature} off: ${m[0]}`;
    } else if (/Permissions-Policy/i.test(text)) header = `vercel.json sets a Permissions-Policy header that does not turn ${feature} off`;
  } catch {
    header = "there is no vercel.json";
  }
  l.say(headerOk, "the deploy settings leave the headset permission alone", header);

  // What must not ship (kit/09-QA-GAUNTLET.md, Hosting and the machine): a failure with and without --strict.
  const ignoreFile = at(IGNORE_FILE);
  const ignore = ignoreRow(existsSync(ignoreFile) ? readFileSync(ignoreFile, "utf8") : null, files);
  l.say(ignore.pass, ignore.name, ignore.detail);

  let live = { asked: null, result: "not asked in this run (give --live); tools/signedout.mjs asks it after every publish" };
  if (o.live) {
    const progress = existsSync(at("kit", "PROGRESS.md")) ? readFileSync(at("kit", "PROGRESS.md"), "utf8") : "";
    const url = o.url ?? (progress.match(/^- Live address:\s*(https:\/\/\S+)/m) || [])[1];
    live = url ? await visitLive(url, feature) : { asked: null, result: "UNKNOWN (no live address on the Live address line of kit/PROGRESS.md and none given with --url)" };
  }
  console.log(`NOTE  the headset permission ${feature} at the live address: ${live.result}${live.asked ? ` (${live.asked}; served: ${live.served})` : ""}`);

  const failed = l.failed();
  const warned = l.all.filter((x) => x.warn).length;
  const out = writeJson(recordFile, await recordOf(import.meta.url, {
    what: "hostcheck",
    pass: failed === 0,
    cleanBuild: build.ran && build.exit === 0,
    dist: shown(dist),
    build,
    budgets: cfg.budgets.site,
    hostedFileMaxMb: cfg.repo.hostedFileMaxMb,
    files: files.length,
    totalBytes: files.reduce((n, f) => n + f.bytes, 0),
    largest: [...files].sort((x, y) => y.bytes - x.bytes).slice(0, 6),
    firstLoad: first,
    untilReady: sums ? sums.untilReady : null,
    sound: { strict: !!o.strict, manifest: manifestFile?.file ?? null, shipped: !!manifest, warn: sound.warn, sets: sound.sets, named: sound.named, missing: sound.missing },
    credits: { read: "the text of the built JavaScript: every .js, .mjs and .html file of the build", music: credits[0].music, lines: credits[0].lines, oldSentence: { words: OLD_SENTENCE, files: credits[1].files } },
    ignore: { file: IGNORE_FILE, there: existsSync(ignoreFile), rules: ignore.rules, unread: ignore.unread, noSlash: ignore.noSlash, listed: ignore.listed, matched: ignore.matched },
    xrCheck: { feature, servedAsItsOwnPage: seen ? seen.probe : null, liveAddress: live },
    lines: l.all,
  }, { browser: true }));
  console.log(`Hostcheck: ${failed ? `FAIL, ${failed} of ${l.all.length} lines` : `PASS, ${l.all.length} of ${l.all.length} lines${warned ? `, ${warned} of them a warning` : ""}`}. Record: ${shown(out)}`);
  return failed ? 1 : 0;
};

await main(import.meta.url, "Hostcheck", USAGE, run);
