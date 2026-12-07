// A look at what the page says of a frame: the keys of vrPoker.state() and info(), two levels down.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const root = process.cwd();
const lib = (f) => import(pathToFileURL(resolve(root, "tools/lib", f)).href);
const { args, openPage } = await lib("page.mjs");
const { config } = await lib("paths.mjs");
const a = args(); const cfg = config();
const preset = a.flag("preset", "hand.whole"); const frame = Number(a.flag("frame", "1500"));
const { page, close } = await openPage({ width: 320, height: 180, tier: "rough", seed: Number(a.flag("seed", String(cfg.seed))), query: { preset } });
try {
  const got = await page.evaluate(async ({ PRESET, seed, frame }) => {
    const v = window.vrPoker; if (v.ready) await v.ready;
    const t = await v.makeTake({ preset: PRESET, seed }); await v.loadTake(t.text);
    await v.frame(frame);
    const shape = (x, d) => { if (x === null || typeof x !== "object") return typeof x === "string" ? x.slice(0, 40) : x; if (d <= 0) return Array.isArray(x) ? `[${x.length}]` : `{${Object.keys(x).slice(0, 12).join(",")}}`; if (Array.isArray(x)) return x.slice(0, 2).map((y) => shape(y, d - 1)).concat(x.length > 2 ? [`… ${x.length}`] : []); return Object.fromEntries(Object.keys(x).slice(0, 40).map((k) => [k, shape(x[k], d - 1)])); };
    return { api: Object.keys(v), info: shape(v.info(), 2), state: shape(v.state(), 3), takeKeys: Object.keys(JSON.parse(t.text)), take: shape(JSON.parse(t.text), 2) };
  }, { PRESET: preset, seed: Number(a.flag("seed", String(cfg.seed))), frame });
  console.log(JSON.stringify(got, null, 1));
} finally { await close(); }
