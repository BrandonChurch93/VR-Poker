// B8037 (3): the whole take of review.hand made by the same bundle in Node and in the page's Chrome.
// usage: node takerun.mjs bundle.js [own math names]   Prints Node's sha256, and each engine's length and sum.
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { chromium } from "/home/user/workspace/VR-Poker/node_modules/playwright/index.mjs";
const code = readFileSync(process.argv[2], "utf8");
const OWN = process.argv[3] ?? "";
globalThis.OWN_MATH = OWN;
(0, eval)(code);
const a = globalThis.takeProbe(true);
console.log("OWN MATH in both:", OWN || "none");
console.log("NODE", process.version, "sha256", createHash("sha256").update(a.text).digest("hex"), "length", a.length, "sum", a.sum);
const browser = await chromium.launch();
const page = await browser.newPage();
await page.evaluate((o) => { window.OWN_MATH = o; }, OWN);
await page.addScriptTag({ content: code });
const b = await page.evaluate(() => { const t = window.takeProbe(false); return { sum: t.sum, length: t.length, ua: navigator.userAgent }; });
console.log("PAGE", b.ua.replace(/.*(HeadlessChrome\/[\d.]+).*/, "$1"), "length", b.length, "sum", b.sum);
console.log(a.length === b.length && a.sum === b.sum ? "SAME length and sum" : "DIFFERENT");
await browser.close();
