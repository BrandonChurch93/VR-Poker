// B7729 6: THIS FILE IS b7718_x1_on_read.hook.cjs WITH ONE TEXT CHANGED: the grade handed on read is X2's by sum (1.728, 2.519,
// 2.316; paper B7729_5) where B7718's handed X1's (1.728, 2.678, 2.462). The reach's text (5.0) and every other line are as they
// were; the env names B7718_TARGET and B7718_LOG are kept. Words below that say X1 mean X2 here.
// B7718 5 (iv), 6: X1 AS MEASURING TEXTS ON READ. Preloaded into node (NODE_OPTIONS=--require <this file>) for ONE run of two
// tests. No file is changed: when a node process of that run READS the one file named by B7718_TARGET (the home tree's
// src/world/lights.ts), the text it is handed carries X1's two texts in place of the tree's (line 158 and line 890). Every other
// read is handed on untouched. Each such read is written to B7718_LOG/hook.<pid>.log: how it was read, how often each text was
// found, whether both were replaced. A text not found exactly ONCE: nothing is replaced in that read, and the log says so.
const fs = require("fs"), path = require("path"), url = require("url");
const TARGET = path.resolve(String(process.env.B7718_TARGET || "")), LOG = String(process.env.B7718_LOG || "");
const SUBS = [["grade: [1.92, 2.48, 2.28],", "grade: [1.728, 2.519, 2.316],"], ["donnie_clay_face: 0.05,", "donnie_clay_face: 5.0,"]];
const isT = (p) => { try { const s = typeof p === "string" ? p : p instanceof URL ? url.fileURLToPath(p) : Buffer.isBuffer(p) ? p.toString() : null; return !!s && path.resolve(s.split("?")[0]) === TARGET; } catch { return false; } };
const swap = (data, how) => {
  const buf = Buffer.isBuffer(data); let t = buf ? data.toString("utf8") : String(data); const before = t.length;
  const counts = SUBS.map(([a]) => t.split(a).length - 1), ok = counts.every((c) => c === 1);
  if (ok) for (const [a, b] of SUBS) t = t.replace(a, b);
  try { fs.appendFileSync(path.join(LOG, `hook.${process.pid}.log`), JSON.stringify({ pid: process.pid, argv: process.argv.slice(1, 3).map((s) => String(s).slice(-60)), how, counts, replaced: ok, bytesBefore: before, bytesAfter: t.length }) + "\n"); } catch {}
  return buf ? Buffer.from(t, "utf8") : t;
};
if (process.env.B7718_TARGET && !fs.__b7718) {
  fs.__b7718 = true;
  const rfs = fs.readFileSync, rf = fs.readFile, prf = fs.promises.readFile;
  fs.readFileSync = function (p, ...a) { const d = rfs.call(this, p, ...a); return isT(p) ? swap(d, "readFileSync") : d; };
  fs.readFile = function (p, ...a) { if (!isT(p) || typeof a[a.length - 1] !== "function") return rf.call(this, p, ...a); const cb = a.pop(); return rf.call(this, p, ...a, (e, d) => cb(e, e ? d : swap(d, "readFile"))); };
  fs.promises.readFile = async function (p, ...a) { const d = await prf.call(this, p, ...a); return isT(p) ? swap(d, "promises.readFile") : d; };
  require("module").syncBuiltinESMExports();
}
