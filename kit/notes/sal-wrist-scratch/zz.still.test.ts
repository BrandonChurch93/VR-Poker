// SCRATCH, never committed: a still from the seat of a state the cutters' row writes.
import { mkdirSync, writeFileSync } from "node:fs";
import { describe, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

describe("still", () => {
  it("still", async () => {
    const tier = process.env.TIER ?? "rough";
    const W = Number(process.env.W ?? 1280), H = Number(process.env.H ?? 720);
    const variant = Number(process.env.VARIANT ?? 0), cut = Number(process.env.CUT ?? 48);
    const afters = (process.env.AFTERS ?? "11,12").split(",").map(Number);
    const label = process.env.LABEL ?? "k2";
    const site = await frozenSite();
    const served = await serveDirs([site.dir, site.publicDir]);
    const { browser, page } = await launch({ width: W, height: H });
    try {
      await page.setViewportSize({ width: W, height: H });
      await page.goto(`${served.address}?mode=capture&preset=hand.before-draw&seed=1987&tier=${tier}&w=${W}&h=${H}`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
      const out = await page.evaluate(async ([variant, cut, afters]: [number, number, number[]]) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const api = (window as any).vrPoker;
        await api.ready;
        const w = api.state();
        const k = 4;
        const t0 = w.tick;
        const sipSince = t0 + 18 * k, firstSince = t0, cutAt = sipSince + cut * k, idleAt = cutAt + 34 * k;
        const firstB = { action: "show his cards", variant: 0, since: firstSince, line: null, lineSince: -1 };
        const sipB = { action: "sip", variant, since: sipSince, line: null, lineSince: -1 };
        const m = w.men.Sal;
        const was = { action: m.action, variant: m.variant, actionSince: m.actionSince, tick: t0, lineId: m.lineId };
        Object.assign(m, { action: "push the pot", variant: 0, actionSince: cutAt, actionUntil: idleAt, cut: true, cutOf: sipB, before: sipB, befores: cut >= 9 ? [sipB] : [sipB, firstB], homing: { ...sipB, cutAt } });
        const money = w.things.list.filter((t: any) => t.where === "table" && (t.kind === "stack" || t.kind === "roll" || t.kind === "bill") && t.p[0] >= -0.45 && t.p[0] <= -0.04 && t.p[2] >= -0.46 && t.p[2] <= -0.12).map((t: any) => `${t.id} ${t.kind} (${t.p[0].toFixed(3)},${t.p[1].toFixed(3)},${t.p[2].toFixed(3)})`);
        const glass = w.things.list.filter((t: any) => t.id === "glass.Sal").map((t: any) => `${t.where} (${t.p[0].toFixed(3)},${t.p[1].toFixed(3)},${t.p[2].toFixed(3)})`);
        const stills: { after: number; tick: number; url: string }[] = [];
        for (const after of afters) {
          w.tick = cutAt + after * k;
          stills.push({ after, tick: w.tick, url: api.still("eyes") });
        }
        return { was, money, glass, stills, info: api.info ? { renderer: api.info().renderer, samples: api.info().samples } : null };
      }, [variant, cut, afters] as [number, number, number[]]);
      mkdirSync("/tmp/stills", { recursive: true });
      console.log(`STILL page was: ${JSON.stringify(out.was)}; info ${JSON.stringify(out.info)}`);
      console.log(`STILL money in the box (${out.money.length}): ${out.money.join("; ")}`);
      console.log(`STILL glass: ${out.glass.join("; ")}`);
      for (const s of out.stills) {
        const file = `/tmp/stills/${label}.sip${variant + 1}cut${cut}.after${s.after}.${tier}.${W}x${H}.png`;
        writeFileSync(file, Buffer.from(s.url.split(",")[1]!, "base64"));
        console.log(`STILL wrote ${file} (tick ${s.tick})`);
      }
    } finally {
      await browser.close();
      await served.close();
    }
  }, 300000);
});
