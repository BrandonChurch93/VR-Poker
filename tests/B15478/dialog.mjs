// Pass a fresh Playwright page and a trusted loopback lobby. No game access.
import assert from "node:assert/strict";

export async function checkDialogs(page, address, record = console.log) {
  const url = new URL(address);
  assert.ok(url.protocol === "http:" && url.hostname === "127.0.0.1");
  const failures = [];
  page.on("pageerror", error => failures.push(error.message));
  await page.setViewportSize({ width: 821, height: 400 });
  assert.ok((await page.goto(url.href, { waitUntil: "domcontentloaded" }))?.ok());
  for (const [opener, id] of [["how-open", "how-to"], ["credits-open", "credits-box"]]) {
    const dialog = page.locator("#" + id);
    const close = dialog.locator(".close");
    const inspect = () => dialog.evaluate(d => ({
      open: d.open, scroll: d.scrollTop, focus: document.activeElement.id,
      closeFocus: document.activeElement === d.querySelector(".close"),
    }));
    const check = (label, ok, details) => {
      record({ id, label, ok, ...details });
      if (!ok) failures.push(id + ": " + label);
    };
    const open = async () => {
      await page.locator("#" + opener).click();
      await dialog.waitFor({ state: "visible" });
      const state = await inspect();
      check("opens with Close focused", state.open && state.closeFocus, state);
    };
    const dismissed = async label => {
      const state = await inspect();
      check(label, !state.open && state.focus === opener, state);
    };
    await open();
    await page.keyboard.press("Home");
    await page.keyboard.press("PageDown");
    await dialog.evaluate(d => new Promise((resolve, reject) => {
      let last = d.scrollTop, stable = 0;
      const limit = performance.now() + 4000;
      const frame = () => {
        stable = d.scrollTop === last ? stable + 1 : 0;
        last = d.scrollTop;
        if (stable >= 6 && last > 0) resolve();
        else if (performance.now() > limit) reject(Error("No settled scroll in " + d.id));
        else requestAnimationFrame(frame);
      };
      requestAnimationFrame(frame);
    }));
    const points = await dialog.evaluate(d => {
      const r = d.getBoundingClientRect();
      const margin = [r.left + 10, r.top + 120];
      const outside = [r.left - 25, r.top + 120];
      const body = [...d.querySelectorAll("dd,p")].map(n => n.getBoundingClientRect())
        .find(b => b.top >= r.top + 5 && b.bottom <= r.bottom - 5);
      if (!body || outside[0] < 0 || document.elementFromPoint(...margin) !== d) throw Error("Missing click target");
      const content = [body.left + 8, body.top + 10];
      if (!document.elementFromPoint(...content)?.matches("dd,p")) throw Error("Not content");
      return { margin, outside, content, bounds: r.toJSON(), scroll: d.scrollTop };
    });
    record({ id, points });
    for (const label of ["content", "margin"]) {
      await page.mouse.click(...points[label]);
      const state = await inspect();
      check(label, state.open && state.scroll === points.scroll, state);
      // Preserve the failing observation, then continue the remaining independent cases.
      if (!state.open) await open();
    }
    await page.mouse.click(...points.outside);
    await dismissed("backdrop");
    if (!(await inspect()).open) await open();
    await page.keyboard.press("Escape");
    await dismissed("Escape");
    if (!(await inspect()).open) await open();
    await close.click();
    await dismissed("Close");
  }
  record({ failures });
  assert.deepEqual(failures, []);
}
