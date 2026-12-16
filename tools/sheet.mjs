#!/usr/bin/env node
// npm run sheet -- --out PATH [--title TEXT] [--cols N] [--max WIDTHxHEIGHT] [--labels "a|b|c"] [--bg HEX] [--upscale] FILE FILE ...
// A contact sheet: 1 to 40 PNG or JPEG pictures tiled into one PNG, a label under each, a title line on top
// (kit/05-ARCHITECTURE.md, The helper commands). Drawn on a 2D canvas in the workspace's headless browser.
// The same inputs and options give the same bytes. Beside the sheet it writes PATH.record.json.
// Exit codes: 0 done; 2 wrong usage; 1 any failure, with a one-line reason.
import { copyFileSync, existsSync, mkdirSync, readFileSync, realpathSync, renameSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename, dirname, extname, isAbsolute, join, relative, resolve, sep } from "node:path";
import { pathToFileURL } from "node:url";
import { tmpdir } from "node:os";
import { verifiedPicture } from "./lib/facts.mjs";
import { root, config, mountainTime, commit, dirty, machine } from "./lib/paths.mjs";

export const USAGE =
  'Usage: node tools/sheet.mjs --out PATH [--title TEXT] [--cols N] [--max WIDTHxHEIGHT] [--labels "a|b|c"] [--bg HEX] [--upscale] FILE FILE ...';

// The lettering and the spacing, in pixels of the output. Label text is never smaller than this.
export const FONT_STACK = '"DejaVu Sans", Arial, sans-serif';
export const LABEL_PX = 26; // the font size; a capital letter of DejaVu Sans at this size measures 20 px tall in the output (tests/sheet.test.ts)
export const TITLE_PX = 44;
export const MAX_PICTURES = 40;
export const DEFAULT_BG = "141110";
const PAD = 24; // around the whole sheet
const GAP_X = 20; // between columns
const GAP_Y = 14; // between rows
const LABEL_GAP = 6; // between a picture and its label
const LABEL_LINE = 34; // the height kept for a label
const TITLE_LINE = 56; // the height kept for the title
const TITLE_GAP = 16; // between the title and the first row
const MIN_PICTURE = 48; // a cell smaller than this holds nothing worth looking at
const MAX_CANVAS = 16384; // the browser's own limit on a canvas side

export class UsageError extends Error {}

// Classify by name alone. Only external synthetic stand-ins use the staging
// destination below; safeInput resolves actual pictures via the manifest.
export const readPlan = (file, { repoRoot = root, cwd = process.cwd() } = {}) => {
  const abs = resolve(cwd, String(file));
  const rel = relative(join(repoRoot, "references", "approved"), abs);
  const inRepo = rel !== "" && !rel.startsWith("..") && !isAbsolute(rel);
  const parts = abs.split(/[\\/]+/);
  const named = parts.some((p, i) => p === "references" && parts[i + 1] === "approved" && i + 2 < parts.length);
  const approved = inRepo || named;
  return { path: abs, approved, readFrom: approved ? join(repoRoot, "out", "work", "copies", basename(abs)) : abs };
};

// Where the sheet goes: a bare file name goes to out/work/sheets/, anything else is taken from where the command runs.
export const outPlan = (out, { repoRoot = root, cwd = process.cwd() } = {}) =>
  /[\\/]/.test(out) ? resolve(cwd, out) : join(repoRoot, "out", "work", "sheets", out);

export const parseBg = (text) => {
  const m = /^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(text));
  if (!m) return null;
  const h = m[1].toLowerCase();
  return h.length === 3 ? h.replace(/./g, (c) => c + c) : h;
};

export const labelsFor = (files, labels) =>
  files.map((f, i) => {
    const given = labels?.[i]?.trim();
    return given ? given : basename(f, extname(f));
  });

// One layout for a given column count, or null when the pictures would be too small to see.
const layoutFor = ({ sizes, max, columns, upscale, hasTitle, minWidth, minCell }) => {
  const n = sizes.length;
  const rows = Math.ceil(n / columns);
  const titleBlock = hasTitle ? TITLE_LINE + TITLE_GAP : 0;
  const availW = Math.floor((max.width - 2 * PAD - (columns - 1) * GAP_X) / columns);
  const availH = Math.floor((max.height - 2 * PAD - titleBlock - rows * (LABEL_GAP + LABEL_LINE) - (rows - 1) * GAP_Y) / rows);
  if (availW < MIN_PICTURE || availH < MIN_PICTURE) return null;
  const drawn = sizes.map(({ width, height }) => {
    const scale = Math.min(availW / width, availH / height, upscale ? Infinity : 1);
    return {
      scale,
      width: Math.max(1, Math.min(availW, Math.round(width * scale))),
      height: Math.max(1, Math.min(availH, Math.round(height * scale))),
    };
  });
  const area = drawn.reduce((sum, d) => sum + d.width * d.height, 0);
  // The sheet shrinks to what it holds: a column is as wide as the widest drawn picture (and as its label, if
  // there is room), and each row is as tall as its tallest drawn picture.
  const cellW = Math.max(...drawn.map((d) => d.width), Math.min(availW, Math.ceil(minCell)));
  const rowHeights = Array.from({ length: rows }, (_, r) => Math.max(...drawn.slice(r * columns, (r + 1) * columns).map((d) => d.height)));
  const cellH = Math.max(...rowHeights);
  const gridW = columns * cellW + (columns - 1) * GAP_X;
  const width = Math.max(gridW + 2 * PAD, Math.min(max.width, Math.ceil(minWidth)));
  const height = 2 * PAD + titleBlock + rowHeights.reduce((a, b) => a + b, 0) + rows * (LABEL_GAP + LABEL_LINE) + (rows - 1) * GAP_Y;
  const left = Math.floor((width - gridW) / 2);
  const rowTops = [];
  rowHeights.reduce((y, h) => (rowTops.push(y), y + h + LABEL_GAP + LABEL_LINE + GAP_Y), PAD + titleBlock);
  const items = drawn.map((d, i) => {
    const row = Math.floor(i / columns);
    const cellX = left + (i % columns) * (cellW + GAP_X);
    const cellY = rowTops[row];
    return {
      x: cellX + Math.floor((cellW - d.width) / 2),
      y: cellY + (rowHeights[row] - d.height), // the picture stands on the bottom of its row, so its label is right under it
      width: d.width,
      height: d.height,
      scale: Math.round(d.scale * 1e6) / 1e6,
      label: { x: cellX, y: cellY + rowHeights[row] + LABEL_GAP, width: cellW, height: LABEL_LINE },
    };
  });
  return {
    columns,
    rows,
    cell: { width: cellW, height: cellH },
    rowHeights,
    width,
    height,
    title: hasTitle ? { x: PAD, y: PAD, width: width - 2 * PAD, height: TITLE_LINE } : null,
    items,
    area,
  };
};

// The whole layout. With no column count given it takes the one that draws the pictures largest (the most
// picture area); between equals, the smaller sheet, then the fewer columns. Returns null when nothing fits.
export const layoutSheet = ({ sizes, max, cols = null, upscale = false, hasTitle = true, minWidth = 0, minCell = 0 }) => {
  const n = sizes.length;
  const tryColumns = cols ? [Math.min(cols, n)] : Array.from({ length: n }, (_, i) => i + 1);
  let best = null;
  for (const columns of tryColumns) {
    const l = layoutFor({ sizes, max, columns, upscale, hasTitle, minWidth, minCell });
    if (!l) continue;
    if (!best || l.area > best.area || (l.area === best.area && l.width * l.height < best.width * best.height)) best = l;
  }
  return best;
};

export const parseArgs = (argv) => {
  const o = { out: null, title: null, cols: null, max: null, labels: null, bg: DEFAULT_BG, upscale: false, help: false, files: [] };
  const valued = new Set(["out", "title", "cols", "max", "labels", "bg"]);
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--") {
      o.files.push(...argv.slice(i + 1));
      break;
    }
    if (!a.startsWith("--")) {
      o.files.push(a);
      continue;
    }
    const eq = a.indexOf("=");
    const name = a.slice(2, eq < 0 ? undefined : eq);
    if (name === "help") o.help = true;
    else if (name === "upscale" && eq < 0) o.upscale = true;
    else if (valued.has(name)) {
      let value;
      if (eq >= 0) value = a.slice(eq + 1);
      else {
        value = argv[++i];
        if (value === undefined || value.startsWith("--")) throw new UsageError(`--${name} needs a value.`);
      }
      o[name] = value;
    } else throw new UsageError(`Unknown option ${a}.`);
  }
  if (o.help) return o;
  if (!o.out) throw new UsageError("--out PATH is needed.");
  if (extname(o.out).toLowerCase() !== ".png") throw new UsageError("--out must end in .png: the sheet is a PNG.");
  if (o.files.length < 1) throw new UsageError("Name at least one picture.");
  if (o.files.length > MAX_PICTURES) throw new UsageError(`A sheet holds at most ${MAX_PICTURES} pictures; ${o.files.length} were named.`);
  if (o.cols !== null) {
    if (!/^\d+$/.test(o.cols) || Number(o.cols) < 1 || Number(o.cols) > MAX_PICTURES) throw new UsageError(`--cols is a whole number from 1 to ${MAX_PICTURES}, not ${o.cols}.`);
    o.cols = Number(o.cols);
  }
  if (o.max !== null) {
    const m = /^(\d+)x(\d+)$/i.exec(o.max);
    if (!m || Number(m[1]) < 1 || Number(m[2]) < 1) throw new UsageError(`--max is WIDTHxHEIGHT in pixels, for example 2400x1792, not ${o.max}.`);
    o.max = { width: Number(m[1]), height: Number(m[2]) };
    if (o.max.width > MAX_CANVAS || o.max.height > MAX_CANVAS) throw new UsageError(`--max may not pass ${MAX_CANVAS} pixels a side.`);
  }
  const bg = parseBg(o.bg);
  if (!bg) throw new UsageError(`--bg is a colour as 6 hex digits, for example ${DEFAULT_BG}, not ${o.bg}.`);
  o.bg = bg;
  if (o.labels !== null) {
    o.labels = o.labels.split("|");
    if (o.labels.length > o.files.length) throw new UsageError(`--labels has ${o.labels.length} entries for ${o.files.length} pictures.`);
  }
  return o;
};

const sha256 = (buffer) => createHash("sha256").update(buffer).digest("hex");
const shown = (p) => {
  const rel = relative(root, p);
  return rel && !rel.startsWith("..") && !isAbsolute(rel) ? rel : p;
};
const kindOf = (bytes) => {
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  return null;
};
const fail = (message) => new Error(message);

// Resolve existing ancestors too, so a symlink cannot route a new output into a copy.
const canonical = (path) => {
  if (existsSync(path)) return realpathSync(path);
  const parent = dirname(path);
  return parent === path ? path : join(canonical(parent), basename(path));
};
const inside = (path, dir) => path === dir || path.startsWith(dir + sep);
export const checkDestination = (path) => {
  const dir = process.env.VRPOKER_REFERENCE_COPY;
  if (readPlan(path).approved || readPlan(canonical(resolve(path))).approved)
    throw fail("Nothing is ever written inside references/approved/.");
  if (dir && (resolve(dir).includes("/references/approved") || inside(canonical(resolve(path)), canonical(resolve(dir)))))
    throw fail("The verified reference copy is read-only.");
  return path;
};

// Preserve the given logical path in records, but never stat it for a repo
// picture. Only non-project stand-ins in external temporary trees may be staged.
export const safeInput = (file, { cwd = process.cwd() } = {}) => {
  const first = readPlan(file, { cwd });
  const plan = first.approved ? first : readPlan(canonical(first.path));
  if (!plan.approved) {
    if (!existsSync(first.path)) throw fail(`Input not found: ${file}`);
    if (!statSync(first.path).isFile()) throw fail(`Input is not a file: ${file}`);
    return { given: file, ...first };
  }
  const logical = plan.path.split(sep).join("/");
  const suffix = logical.slice(logical.lastIndexOf("references/approved/"));
  const standIn = !inside(plan.path, root) && inside(plan.path, tmpdir()) &&
    !basename(plan.path).startsWith(config().name + " - ") && basename(plan.path) !== "MANIFEST.sha256";
  if (!standIn) return { given: file, path: first.path, approved: true, readFrom: verifiedPicture(suffix) };
  if (realpathSync(plan.path) !== plan.path) throw fail("Temporary stand-ins must not be links.");
  checkDestination(plan.readFrom);
  mkdirSync(dirname(plan.readFrom), { recursive: true });
  const part = checkDestination(`${plan.readFrom}.${process.pid}.part`);
  copyFileSync(plan.path, part);
  renameSync(part, plan.readFrom);
  return { given: file, path: first.path, approved: true, readFrom: plan.readFrom };
};

const readInput = (file) => {
  const plan = safeInput(file);
  const bytes = readFileSync(plan.readFrom);
  const type = kindOf(bytes);
  if (!type) throw fail(`Input is not a PNG or JPEG: ${file}`);
  return { given: file, path: plan.path, approved: plan.approved, readFrom: plan.readFrom, bytes, type, sha256: sha256(bytes) };
};

// ---- What runs in the page. Each function is sent whole, so it uses nothing from this file. ----
const pageSetup = ({ fontStack }) => {
  window.sheet = {
    blobs: [],
    font: (px, bold) => `${bold ? "bold " : ""}${px}px ${fontStack}`,
    fit(ctx, text, maxWidth) {
      if (ctx.measureText(text).width <= maxWidth) return text;
      const chars = Array.from(text);
      let lo = 0;
      let hi = chars.length;
      const cut = (k) => chars.slice(0, k).join("").trimEnd() + "\u2026";
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (ctx.measureText(cut(mid)).width <= maxWidth) lo = mid;
        else hi = mid - 1;
      }
      return cut(lo);
    },
  };
};
const pageTake = async ({ index, dataUrl }) => {
  const comma = dataUrl.indexOf(",");
  const type = dataUrl.slice(5, dataUrl.indexOf(";"));
  const text = atob(dataUrl.slice(comma + 1));
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  const blob = new Blob([bytes], { type });
  const bitmap = await createImageBitmap(blob);
  const size = { width: bitmap.width, height: bitmap.height };
  bitmap.close();
  window.sheet.blobs[index] = blob;
  return size;
};
const pageMeasure = ({ title, labels, titlePx, labelPx }) => {
  const ctx = document.createElement("canvas").getContext("2d");
  ctx.font = window.sheet.font(titlePx, true);
  const titleWidth = title ? ctx.measureText(title).width : 0;
  ctx.font = window.sheet.font(labelPx, false);
  return { titleWidth, labelWidth: Math.max(...labels.map((l) => ctx.measureText(l).width)) };
};
const pageStart = ({ width, height, bg, ink, title, titleBox, titlePx }) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { alpha: false });
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);
  window.sheet.canvas = canvas;
  window.sheet.ctx = ctx;
  if (!titleBox) return null;
  ctx.font = window.sheet.font(titlePx, true);
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const text = window.sheet.fit(ctx, title, titleBox.width);
  ctx.fillText(text, titleBox.x + titleBox.width / 2, titleBox.y + titleBox.height / 2);
  return text;
};
const pageDraw = async ({ index, item, label, labelPx, ink }) => {
  const { ctx, blobs } = window.sheet;
  const blob = blobs[index];
  const whole = await createImageBitmap(blob);
  const same = whole.width === item.width && whole.height === item.height;
  const bitmap = same ? whole : await createImageBitmap(blob, { resizeWidth: item.width, resizeHeight: item.height, resizeQuality: "high" });
  if (!same) whole.close();
  ctx.imageSmoothingEnabled = false; // the picture is already at its drawn size
  ctx.drawImage(bitmap, item.x, item.y);
  bitmap.close();
  ctx.font = window.sheet.font(labelPx, false);
  ctx.fillStyle = ink;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const text = window.sheet.fit(ctx, label, item.label.width);
  ctx.fillText(text, item.label.x + item.label.width / 2, item.label.y + item.label.height / 2);
  return text;
};
const pageFinish = () => window.sheet.canvas.toDataURL("image/png");

const run = async (argv) => {
  const o = parseArgs(argv);
  if (o.help) {
    console.log(USAGE);
    return 0;
  }
  const cfg = config();
  const still = cfg.formats?.sheetStill;
  if (!o.max && !(still?.width > 0 && still?.height > 0)) throw fail("config/showcase.json has no formats.sheetStill; give --max WIDTHxHEIGHT.");
  const max = o.max ?? { width: still.width, height: still.height };
  const out = outPlan(o.out);
  if (readPlan(out).approved) throw new UsageError("A sheet is never written inside references/approved/.");
  checkDestination(out);
  checkDestination(`${out}.record.json`);
  const title = o.title === null ? basename(out, extname(out)) : o.title.trim();
  const hasTitle = title.length > 0;
  const n = o.files.length;
  // Whether anything fits depends only on the count, the columns and --max, so it is known before a file is read.
  const unit = Array.from({ length: n }, () => ({ width: 1, height: 1 }));
  if (!layoutSheet({ sizes: unit, max, cols: o.cols, upscale: true, hasTitle })) {
    throw new UsageError(`--max ${max.width}x${max.height} is too small for ${n} picture${n === 1 ? "" : "s"} with labels${o.cols ? ` in ${Math.min(o.cols, n)} columns` : ""}.`);
  }

  const inputs = o.files.map(readInput);
  if (inputs.some((f) => f.path === out || f.readFrom === out)) throw new UsageError("--out names one of the input pictures.");
  const labels = labelsFor(o.files, o.labels);
  const bg = `#${o.bg}`;
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(o.bg.slice(i, i + 2), 16));
  const dark = 0.2126 * r + 0.7152 * g + 0.0722 * b < 140;
  const titleInk = dark ? "#f2ebdf" : "#141110";
  const labelInk = dark ? "#d8cfc1" : "#2a2522";

  const { launch, browserVersion } = await import("./lib/browser.mjs");
  const { browser, page } = await launch({ width: 320, height: 240 });
  let png, layout, drawnTitle;
  const drawnLabels = [];
  try {
    await page.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>');
    await page.evaluate(pageSetup, { fontStack: FONT_STACK });
    for (let i = 0; i < n; i++) {
      const f = inputs[i];
      const dataUrl = `data:${f.type};base64,${f.bytes.toString("base64")}`;
      try {
        f.size = await page.evaluate(pageTake, { index: i, dataUrl });
      } catch {
        throw fail(`Input could not be read as a picture: ${f.given}`);
      }
    }
    const measured = await page.evaluate(pageMeasure, { title, labels, titlePx: TITLE_PX, labelPx: LABEL_PX });
    layout = layoutSheet({
      sizes: inputs.map((f) => f.size),
      max,
      cols: o.cols,
      upscale: o.upscale,
      hasTitle,
      minWidth: hasTitle ? measured.titleWidth + 2 * PAD : 0,
      minCell: measured.labelWidth,
    });
    if (!layout) throw fail(`Nothing fits in ${max.width}x${max.height}.`);
    drawnTitle = await page.evaluate(pageStart, { width: layout.width, height: layout.height, bg, ink: titleInk, title, titleBox: layout.title, titlePx: TITLE_PX });
    for (let i = 0; i < n; i++) {
      drawnLabels.push(await page.evaluate(pageDraw, { index: i, item: layout.items[i], label: labels[i], labelPx: LABEL_PX, ink: labelInk }));
    }
    const dataUrl = await page.evaluate(pageFinish);
    if (!dataUrl.startsWith("data:image/png;base64,")) throw fail("The browser did not give back a PNG.");
    png = Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
  } finally {
    await browser.close();
  }

  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  if (width !== layout.width || height !== layout.height) throw fail(`The sheet came back ${width}x${height}, not ${layout.width}x${layout.height}.`);
  if (width > max.width || height > max.height) throw fail(`The sheet ${width}x${height} is larger than ${max.width}x${max.height}.`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, png);
  const record = {
    tool: "sheet",
    time: mountainTime(),
    commit: commit() + (dirty() ? "+changes" : ""),
    machine: machine(),
    browser: browserVersion().version,
    code: { "tools/sheet.mjs": sha256(readFileSync(new URL(import.meta.url))) },
    options: { title, cols: o.cols, max, labels: o.labels, bg: o.bg, upscale: o.upscale, labelPx: LABEL_PX, titlePx: TITLE_PX, font: FONT_STACK },
    inputs: inputs.map((f, i) => ({
      path: f.path,
      ...(f.approved ? { readFrom: f.readFrom } : {}),
      bytes: f.bytes.length,
      sha256: f.sha256,
      width: f.size.width,
      height: f.size.height,
      label: labels[i],
      labelDrawn: drawnLabels[i],
      drawn: { x: layout.items[i].x, y: layout.items[i].y, width: layout.items[i].width, height: layout.items[i].height, scale: layout.items[i].scale },
      labelBox: layout.items[i].label,
    })),
    layout: { columns: layout.columns, rows: layout.rows, cell: layout.cell, rowHeights: layout.rowHeights, titleDrawn: drawnTitle, titleBox: layout.title },
    output: { path: out, width, height, bytes: png.length, sha256: sha256(png) },
  };
  writeFileSync(`${out}.record.json`, JSON.stringify(record, null, 2) + "\n");
  console.log(`Sheet: ${shown(out)}, ${width}x${height} px, ${png.length} bytes, ${n} picture${n === 1 ? "" : "s"}`);
  return 0;
};

const oneLine = (e) => String(e?.message ?? e).split("\n")[0].trim() || "unknown failure";

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  let code = 0;
  try {
    code = await run(process.argv.slice(2));
  } catch (e) {
    if (e instanceof UsageError) {
      console.error(e.message);
      console.error(USAGE);
      code = 2;
    } else {
      console.error(`Sheet failed: ${oneLine(e)}`);
      code = 1;
    }
  }
  process.exit(code);
}
