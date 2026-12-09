// B4130: WHAT THE PAGE SHOWS OF PERPLEXITY: THE NAME ONCE, IN WORDS; NO LOGO AND NO TYPE OF ITS OWN MAKING.
//
// THE HOUSE RULE (kit/shared/HOUSE-RULES.md, Brandon, Dec 7, 2026): "Wherever a build shows Perplexity's name,
// logo, type or product screen, it is the current one. Logos and type come unchanged from the brand skill
// (`pplx-brand`) or, when the skill does not load, from the Brand Hub's downloads
// (https://www.perplexity.ai/hub/brand). ... A build never draws, traces, recolours or approximates the logo.
// If it cannot get the current files, it leaves that piece undone and asks Brandon."
// And the lead's B3343: the Brand Hub's downloads stay outside the repo; config/showcase.json is not changed.
//
// WHERE THE PAGE STANDS. It shows the name once, in the words of one credits line (src/copy.ts: "Made by
// Brandon Church with Perplexity Computer."), set in the page's own text face. It shows no logo and takes in
// no type for the name. This row holds that: a logo or a face that comes onto the page from anywhere but the
// Brand Hub's files, by a file or by a drawing in the page's own markup, goes red here and is looked at.
//
// THE BARS. Written Dec 8, 2026, in a mail to the lead whose clock read is 3:58:49 PM MT, before this file
// existed; they do not move afterwards. Read on the files the page's build makes (built in memory with the
// build's own config, nothing written, as tests/page.b3343-brandstrings.test.ts does) and on the names under
// public/:
//   A (name). The word "Perplexity", in any case, stands in the built text exactly once, and there as
//     "Perplexity Computer", the product's name as the Brand Hub's download names it
//     (computer/perplexity-computer-wordmark-offblack.svg and -offwhite.svg in perplexity-all-logos.zip, read
//     Dec 8, 2026). A second place or another form goes red.
//   B (no logo by file). No file the build makes and no file under public/ has a name holding perplexity,
//     pplx, comet, wordmark, lockup or logo, and none ends in .svg.
//   C (no logo by drawing). The built index.html and scripts hold no "<svg", no "<path" and no "image/svg".
//   D (no type taken in). The only type files the build makes are the shop's two (Lekton-Bold,
//     PermanentMarker-Regular); a third goes red and is looked at.
//
// WHAT THIS ROW CANNOT READ, UNKNOWN BY NAME: a mark painted inside a picture (the .png and .webp files, the
// pictures inside the .glb files and the packs). Those are looked at by eye, not here.
//
// THE READS OF THIS FILE (every read, with its tree and time; Dec 8, 2026, the page builder's machine).
//   Ended 4:07:13 PM MT, this file as first written over agent/page-brand 2fa02060: 5 passed (5), 1.66 s.
//     A: 4 files from the build; the word once, in the main script, as "Perplexity Computer".
//     B: 4 files from the build and 3,860 under public/; named as a logo or .svg: 0.
//     C: "<svg" 0, "<path" 0, "image/svg" 0.  D: type files Lekton-Bold, PermanentMarker-Regular.
//   THE MADE-RED READS, 4:07:32 to 4:07:43 PM MT, one throwaway change a read in the working tree, each taken
//   out again and none committed, each read once:
//     the credits line with a second "Perplexity" after the name: RED by bar A (2 against 1).
//     the credits line with "Perplexity AI" for the name: RED by bar A (the name 0 against 1), and the first
//       case red with it (the source's line).
//     an empty file public/perplexity-symbol.png: RED by bar B.   An empty file public/mark.svg: RED by bar B.
//     an <svg> with a <path> put into index.html: RED by bar C.
//     an empty file public/Other-Face.woff2: RED by bar D.
//   Ended 4:13:00 PM MT, on a local merge of 8ae89e71 with agent/whole-game-upper c003eb87 (84ddff0d, tree
//     4c5870a5, not pushed): 5 passed (5), 1.51 s. The word once, in the main script, as the name; 4 files from
//     the build and 3,862 under public/, 0 named as a logo or .svg; drawn 0, 0, 0; the shop's two type files.
//   Ended 4:37:54 PM MT, on a local merge of bca8c2e8 with agent/whole-game-upper 891dd1a4 (7ead3f9c, tree
//     bfb88690, not pushed): 5 passed (5), 1.59 s.
//   THE SECOND MADE-RED READS (B4198 (3d)), 4:23:03 to 4:23:09 PM MT, on 8ae89e71, each read once, one throwaway
//   line at the end of src/main.ts and one stand-in file under src/standin/, each taken out again and none
//   committed. This row builds in memory and reads no built folder, so the stand-in was put where the build
//   itself makes it:
//     a 6,000-byte src/standin/perplexity-logo.png imported by the script (the build made it as a fifth file):
//       RED by bar B, and bar A red with it (2 against 1: the made file's name stands in the script).
//     a 6,000-byte src/standin/Other-Face.ttf imported the same way: RED by bar D.
//     an <svg> with a <path> as a string in the script: RED by bar C.
//     "data:image/svg+xml" alone as a string in the script: RED by bar C.
//   NEVER SEEN RED: nothing is left on this list. (Before B4198 (3d) it held: bar B and bar D by a file the
//   build itself makes; bar C by "image/svg" alone, and by a drawing in the script.)
import fs from "node:fs";
import path from "node:path";
import { build } from "vite";
import { beforeAll, describe, expect, it } from "vitest";

const ROOT = path.resolve(__dirname, "..");
const NAME = "Perplexity Computer";
const LOGO_NAME = /perplexity|pplx|comet|wordmark|lockup|logo/i;
const DRAWN = ["<svg", "<path", "image/svg"] as const;
const TYPE_FILE = /\.(ttf|otf|woff2?|eot)$/i;
const SHOP_TYPE = ["Lekton-Bold", "PermanentMarker-Regular"];

const count = (text: string, word: string): number => text.split(word).length - 1;
const walk = (dir: string): string[] =>
  fs.existsSync(dir)
    ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]))
    : [];

describe("B4130: what the built page shows of Perplexity: the name once in words, no logo, no type of its own making", () => {
  let made: { name: string; text: string }[] = [];
  let publicNames: string[] = [];

  beforeAll(async () => {
    const out = await build({ root: ROOT, configFile: path.join(ROOT, "vite.config.ts"), logLevel: "silent", publicDir: false, build: { write: false } });
    const outputs = (Array.isArray(out) ? out : [out]).flatMap((one) => ("output" in one ? one.output : []));
    made = outputs.map((o) => ({ name: o.fileName, text: o.type === "chunk" ? o.code : typeof o.source === "string" ? o.source : Buffer.from(o.source).toString("latin1") }));
    publicNames = walk(path.join(ROOT, "public")).map((f) => path.relative(ROOT, f));
  }, 300_000);

  it("the row reads something: the build made the page's script and document, public/ holds files, and the credits line is in the source", () => {
    expect(made.some((t) => t.name.endsWith(".js") && t.text.length > 1_000_000), "the page's main script came out of the build").toBe(true);
    expect(made.some((t) => t.name === "index.html"), "the page's document came out of the build").toBe(true);
    expect(publicNames.length, "files under public/").toBeGreaterThan(0);
    expect(count(fs.readFileSync(path.join(ROOT, "src/copy.ts"), "utf8"), NAME), `src/copy.ts: ${NAME}`).toBe(1);
  });

  it("bar A: the word stands in the built text once, and there as the product's name", () => {
    const places = made.map((t) => ({ file: t.name, times: (t.text.match(/perplexity/gi) ?? []).length, asName: count(t.text, NAME) })).filter((p) => p.times > 0);
    console.info(`B4130 A MEASURED: ${made.length} files from the build; the word in: ${places.map((p) => `${p.file} ${p.times} (as "${NAME}" ${p.asName})`).join(", ") || "none"}`);
    expect(places.reduce((n, p) => n + p.times, 0), 'the word "Perplexity" in the built text').toBe(1);
    expect(places.reduce((n, p) => n + p.asName, 0), `"${NAME}" in the built text`).toBe(1);
  });

  it("bar B: no file the build makes and no file under public/ is named as a logo, and none is an .svg", () => {
    const names = [...made.map((t) => t.name), ...publicNames];
    const found = names.filter((n) => LOGO_NAME.test(n) || /\.svg$/i.test(n));
    console.info(`B4130 B MEASURED: ${made.length} files from the build and ${publicNames.length} under public/; named as a logo or .svg: ${found.length}`);
    expect(found).toEqual([]);
  });

  it("bar C: the built document and scripts hold no drawing in their own markup", () => {
    const found = made
      .filter((t) => /\.(html|js|css)$/i.test(t.name))
      .flatMap((t) => DRAWN.map((word) => ({ file: t.name, word, times: count(t.text, word) })))
      .filter((row) => row.times > 0);
    console.info(`B4130 C MEASURED: ${DRAWN.map((word) => `${word}: ${made.reduce((n, t) => n + (/\.(html|js|css)$/i.test(t.name) ? count(t.text, word) : 0), 0)}`).join(", ")}`);
    expect(found).toEqual([]);
  });

  it("bar D: the only type files the build makes are the shop's two", () => {
    const faces = [...made.map((t) => t.name), ...publicNames]
      .filter((n) => TYPE_FILE.test(n))
      .map((n) => path.basename(n).replace(TYPE_FILE, "").replace(/-[A-Za-z0-9_-]{8}$/, ""))
      .sort();
    console.info(`B4130 D MEASURED: type files: ${faces.join(", ") || "none"}`);
    expect(faces).toEqual(SHOP_TYPE);
  });
});
