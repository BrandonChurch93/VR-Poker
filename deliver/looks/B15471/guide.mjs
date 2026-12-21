// From repository root: node deliver/looks/B15471/guide.mjs http://127.0.0.1:PORT NEW_DIR
// Serve only the trusted stock dist/ at this private origin. One visit, no seating.
import assert from "node:assert/strict";
import { appendFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { launch } from "../../../tools/lib/browser.mjs";

const [address, out] = process.argv.slice(2);
const url = new URL(address);
assert.ok(/^http:\/\/127\.0\.0\.1:\d+\/?$/.test(address) && url.port && out);
mkdirSync(out); // never overwrite a prior run
const log = data => appendFileSync(join(out, "guide.jsonl"), JSON.stringify(data) + "\n");
const errors = [];
let session, shots = 0;
try {
  session = await launch({ width: 821, height: 600, frameLimit: true });
  const { page, browser } = session;
  const fault = message => { errors.push(message); log({ error: message }); };
  page.on("pageerror", e => fault(e.message));
  page.on("console", m => { if (m.type() === "error") fault(m.text()); });
  page.on("response", r => { if (r.status() >= 400) fault(r.status() + " " + r.url()); });
  await page.route("**/*", route => {
    if (new URL(route.request().url()).origin === url.origin) return route.continue();
    fault("Off-origin request blocked");
    return route.abort();
  });
  log({ address, browser: browser.version(), viewport: page.viewportSize() });
  const response = await page.goto(url.href, { waitUntil: "domcontentloaded" });
  assert.ok(response?.ok() && new URL(page.url()).origin === url.origin);
  await page.waitForSelector("#sit:enabled", { timeout: 60000 });
  const key = async k => { log({ key: k }); await page.keyboard.press(k); };
  const shot = async name => {
    await page.screenshot({ path: join(out, name + ".jpg"), type: "jpeg", quality: 92, fullPage: false });
    shots++;
    log({ shot: name });
  };
  const focus = async () => {
    const f = await page.evaluate(() => {
      const a = document.activeElement, r = a.getBoundingClientRect(), css = getComputedStyle(a);
      return { id: a.id, close: a.matches("#how-to .close"), text: a.tagName === "BUTTON" ? a.innerText : "",
        ring: a.matches(":focus-visible") && css.outlineStyle !== "none" && parseFloat(css.outlineWidth) >= 2,
        enabled: a.matches(":enabled"), bounds: r.toJSON(),
        fits: r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight &&
          document.documentElement.scrollWidth <= innerWidth && a.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2)) };
    });
    log({ focus: f });
    return f;
  };
  const verify = (f, id) => assert.ok((id ? f.id === id : f.close) && f.ring && f.enabled && f.fits, "focus: " + (id || "Close"));
  let current = await focus();
  for (let i = 0; current.id !== "how-open" && i < 8; i++) {
    await key("Tab");
    current = await focus();
  }
  verify(current, "how-open");
  await key("Enter");
  const dialog = page.locator("#how-to[open]");
  await dialog.waitFor({ state: "visible", timeout: 5000 });
  verify(await focus());

  // Record real line boxes, not merely presence in textContent. One long row may
  // span several screens. Require every line to fit in at least one keyboard view.
  const targets = [
    ["1 to 5, then D", /More than three.*unmark.*keeps all five/],
    ["Help at the table", /right hand free.*pull away.*skip the tap.*house card.*look away/],
    ["Move the mouse", /browser tabs.*keeps your grip.*Retry an unfinished pickup or watch hold.*does not leave/],
    ["Hold T or tap G", /peanut, F alone brings it to your mouth/],
    ["W", /skip the tap.*pull away.*Tab or Q.*does not close Help/],
    ["H", /right hand free.*Help closed.*W then H.*settles/],
    ["Hold R", /one second of game time.*recenters.*without restarting/],
    ["Hold L", /Leave the table.*one second of game time.*farewell.*Sit down/],
  ];
  const seen = targets.map(() => new Set());
  const read = async () => {
    const v = await dialog.evaluate((d, names) => {
      const box = d.getBoundingClientRect(), top = box.top + d.clientTop, bottom = top + d.clientHeight;
      const rows = names.map(label => {
        const title = [...d.querySelectorAll("dt,h3")].find(n => n.innerText.trim() === label);
        if (!title) throw Error("Missing " + label);
        const body = title.nextElementSibling;
        const range = document.createRange();
        const lines = [title, body].flatMap(el => {
          range.selectNodeContents(el);
          return [...range.getClientRects()].filter(r => r.width && r.height);
        });
        return { label, text: body.innerText, count: lines.length,
          first: Math.min(...lines.map(r => r.top)) - top, last: Math.max(...lines.map(r => r.bottom)) - top,
          across: lines.every(r => r.left >= box.left && r.right <= box.right),
          visible: lines.flatMap((r,i) => r.top >= top && r.bottom <= bottom ? [i] : []) };
      });
      return { y: d.scrollTop, remaining: d.scrollHeight - d.clientHeight - d.scrollTop, box: box.toJSON(),
        fits: box.left >= 0 && box.right <= innerWidth && box.top >= 0 && box.bottom <= innerHeight &&
          d.scrollWidth <= d.clientWidth && document.documentElement.scrollWidth <= innerWidth, rows };
    }, targets.map(([label]) => label));
    log(v.y === 0 ? v : { ...v, rows: v.rows.map(({ text, ...geometry }) => geometry) });
    assert.ok(v.fits);
    v.rows.forEach((row, i) => {
      assert.match(row.text, targets[i][1]);
      assert.ok(row.across && row.count > 1, row.label);
      row.visible.forEach(line => seen[i].add(line));
    });
    return v;
  };
  const scroll = async k => {
    await key(k);
    await dialog.evaluate(d => new Promise((resolve, reject) => {
      const limit = performance.now() + 5000;
      let previous = d.scrollTop, stable = 0;
      const frame = () => {
        stable = previous === d.scrollTop ? stable + 1 : 0;
        previous = d.scrollTop;
        if (stable >= 6) resolve();
        else if (performance.now() > limit) reject(Error("Keyboard scroll did not settle"));
        else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }));
    return read();
  };
  let view = await scroll("Home");
  assert.equal(view.y, 0);
  const saved = new Set();
  for (let n = 0; n < 100 && view.remaining > 1; n++) {
    const y = view.y;
    const next = [1, 4].find(i => !saved.has(i));
    const near = next !== undefined && view.rows[next].first < view.box.height;
    view = await scroll(near ? "ArrowDown" : "PageDown");
    assert.ok(view.y > y, "keyboard scroll stalled");
    if (next !== undefined && view.rows[next].first <= 75) {
      await shot(next === 1 ? "help" : "watch");
      saved.add(next);
    }
  }
  assert.ok(view.remaining <= 1 && view.y > 0 && saved.size === 2);
  await shot("leave");
  view.rows.forEach((row, i) => assert.equal(seen[i].size, row.count, row.label));
  await key("Escape");
  await dialog.waitFor({ state: "hidden", timeout: 5000 });
  verify(await focus(), "how-open");
  await key("Shift+Tab");
  verify(await focus(), "sit");
  await shot("sit");
  assert.deepEqual(errors, []);
  log({ passed: true, linesSeen: seen.map(lines => lines.size) });
} catch (error) {
  log({ failed: String(error.stack || error) });
  if (session && shots < 4) await session.page.screenshot({ path: join(out, "failure.jpg"), timeout: 5000 }).catch(() => {});
  throw error;
} finally {
  await session?.close();
}
