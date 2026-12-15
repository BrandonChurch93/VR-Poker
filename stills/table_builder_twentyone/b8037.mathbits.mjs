// B8037 (3): which Math functions give other last bits in the page's Chrome than in Node. Same inputs, bits compared.
import { chromium } from "/home/user/workspace/VR-Poker/node_modules/playwright/index.mjs";
const body = `(() => {
  const hex = (x) => { const b = new DataView(new ArrayBuffer(8)); b.setFloat64(0, x); return b.getBigUint64(0).toString(16).padStart(16, "0"); };
  let s = 12345;
  const rnd = () => { s = (Math.imul(s, 1103515245) + 12345) >>> 0; return s / 4294967296; };
  const xs = [0, Math.PI, Math.PI / 2, Math.PI / 4, -Math.PI / 4, Math.PI / 8, Math.PI / 3, Math.PI / 6, 1, 0.5, 2, 0.1, 25 * Math.PI / 180, -30 * Math.PI / 180, -17 * Math.PI / 180, 14 * Math.PI / 180, 15 * Math.PI / 180];
  for (let i = 0; i < 20000; i++) xs.push((rnd() - 0.5) * 2 * Math.PI * (i % 4 === 0 ? 4 : 1));
  const one = { sin: Math.sin, cos: Math.cos, tan: Math.tan, atan: Math.atan, asin: (x) => Math.asin(x / 14), acos: (x) => Math.acos(x / 14), exp: Math.exp, log: (x) => Math.log(Math.abs(x) + 1e-9), sqrt: (x) => Math.sqrt(Math.abs(x)), cbrt: Math.cbrt, sinh: Math.sinh, cosh: Math.cosh, tanh: Math.tanh, log2: (x) => Math.log2(Math.abs(x) + 1e-9), log10: (x) => Math.log10(Math.abs(x) + 1e-9), expm1: Math.expm1, log1p: (x) => Math.log1p(Math.abs(x)), pow2: (x) => Math.pow(Math.abs(x), 2), pow15: (x) => Math.pow(Math.abs(x), 1.5), powx: (x) => Math.pow(Math.abs(x) + 0.1, x), atan2: (x) => Math.atan2(x, 0.37 + x * 0.61), hypot2: (x) => Math.hypot(x, 0.37 + x * 0.61), hypot3: (x) => Math.hypot(x, 0.37 + x * 0.61, 1 - x) };
  const out = {};
  for (const [name, f] of Object.entries(one)) out[name] = xs.map((x) => hex(f(x)));
  return { out, xs: xs.map(hex), ua: typeof navigator !== "undefined" ? navigator.userAgent : "node " + process.version + " v8 " + process.versions.v8 };
})()`;
const node = eval(body);
const browser = await chromium.launch();
const page = await browser.newPage();
const web = await page.evaluate(body);
await browser.close();
console.log("NODE", node.ua); console.log("PAGE", web.ua);
const num = (h) => { const b = new DataView(new ArrayBuffer(8)); b.setBigUint64(0, BigInt("0x" + h)); return b.getFloat64(0); };
for (const name of Object.keys(node.out)) {
  let differ = 0, first = "";
  for (let i = 0; i < node.xs.length; i++) if (node.out[name][i] !== web.out[name][i]) { differ++; if (!first) first = `first at x = ${num(node.xs[i])}: node ${num(node.out[name][i])} (${node.out[name][i]}), page ${num(web.out[name][i])} (${web.out[name][i]})`; }
  console.log(`${name}: ${differ} of ${node.xs.length} differ. ${first}`);
}
