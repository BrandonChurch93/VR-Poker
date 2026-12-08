// SCRATCH, never committed: five stills from the seat around one drawn step of a night.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, it } from "vitest";
// @ts-expect-error plain JavaScript helper command
import { frozenSite, serveDirs } from "../tools/lib/frozen.mjs";
// @ts-expect-error plain JavaScript helper command
import { launch } from "../tools/lib/browser.mjs";

describe("dealstrip", () => {
  it("strip", async () => {
    const tier = process.env.TIER ?? "rough";
    const W = Number(process.env.W ?? 1280), H = Number(process.env.H ?? 720);
    const seed = Number(process.env.SEED ?? 2);
    const ticks = (process.env.TICKS ?? "10108,10112,10116,10120,10124").split(",").map(Number);
    const label = process.env.LABEL ?? "x";
    const site = await frozenSite();
    const served = await serveDirs([site.dir, site.publicDir]);
    const { browser, page } = await launch({ width: W, height: H });
    try {
      await page.setViewportSize({ width: W, height: H });
      await page.goto(`${served.address}?mode=capture&preset=night.first&seed=${seed}&tier=${tier}&w=${W}&h=${H}`, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() => "vrPoker" in window, null, { timeout: 60000 });
      const worlds = ticks.map((t) => readFileSync(`/tmp/world_${seed}_${t}.json`, "utf8"));
      const out = await page.evaluate(async ([ticks, worlds, whole]: [number[], string[], boolean]) => {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        const api = (window as any).vrPoker;
        await api.ready;
        const t0 = api.state().tick;
        const stills: { tick: number; sal: string; url: string }[] = [];
        for (let i = 0; i < ticks.length; i++) {
          const w = api.state();
          const from = JSON.parse(worlds[i]!);
          // The counter's night laid over the page's world: the whole of it, or Sal's slice and the tick alone.
          if (whole) for (const key of Object.keys(from)) w[key] = from[key];
          else { Object.assign(w.men.Sal, from.men.Sal); w.tick = from.tick; }
          const m = w.men.Sal;
          stills.push({ tick: w.tick, sal: `"${m.action}"#${m.variant} since ${m.actionSince} until ${m.actionUntil} cut=${m.cut}`, url: api.still("eyes") });
        }
        return { t0, stills, info: api.info ? { renderer: api.info().renderer, samples: api.info().samples } : null };
      }, [ticks, worlds, process.env.WHOLE !== "0"] as [number[], string[], boolean]);
      mkdirSync("/tmp/stills", { recursive: true });
      console.log(`STRIP page began at tick ${out.t0}; info ${JSON.stringify(out.info)}`);
      for (const s of out.stills) {
        const file = `/tmp/stills/${label}.seed${seed}.tick${s.tick}.${tier}.${W}x${H}.png`;
        writeFileSync(file, Buffer.from(s.url.split(",")[1]!, "base64"));
        console.log(`STRIP wrote ${file} (tick ${s.tick}) Sal ${s.sal}`);
      }
    } finally {
      await browser.close();
      await served.close();
    }
  }, 600000);
});
