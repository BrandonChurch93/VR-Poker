import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createRequire } from "node:module";
import { describe, expect, it } from "vitest";
import { startNight } from "../src/capture/worldtake";
import { readTheList } from "../src/sound/testing/listread";

const req = createRequire(import.meta.url);

async function loadInstrumentedUi() {
  const esbuild = req("esbuild");
  const { parseSync } = await import("rolldown/experimental");
  const { walk } = await import("estree-walker");
  const MagicString = (await import("magic-string")).default;

  const repoRoot = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vrpoker-ui-alloc-"));

  const alloc = {
    placer: { obj: 0, arr: 0, str: 0 },
    system: { obj: 0, arr: 0, str: 0 },
  };
  const g = globalThis as unknown as Record<string, unknown>;
  g.__uiAlloc = alloc;
  g.__uiCObj = (b: "placer" | "system", v: unknown) => {
    alloc[b].obj++;
    return v;
  };
  g.__uiCArr = (b: "placer" | "system", v: unknown) => {
    alloc[b].arr++;
    return v;
  };
  g.__uiCStr = (b: "placer" | "system", v: unknown) => {
    alloc[b].str++;
    return v;
  };

  const instrumentFile = (srcPath: string, bucket: "placer" | "system", outPath: string) => {
    const raw = fs.readFileSync(srcPath, "utf8");
    const { code } = esbuild.transformSync(raw, { loader: "ts", target: "es2022", format: "esm" });
    const parsed = parseSync(path.basename(outPath), code);
    const ast = parsed.program;
    const ms = new MagicString(code);

    for (const stmt of ast.body as Array<{ type: string; source?: { type: string; value: string; start: number; end: number } }>) {
      if (stmt.type === "ImportDeclaration" && stmt.source?.type === "Literal") {
        const spec = stmt.source.value;
        if (spec === "./placer") {
          ms.overwrite(stmt.source.start, stmt.source.end, `"./placer.mjs"`);
        } else if (spec.startsWith(".")) {
          let target = path.resolve(path.dirname(srcPath), spec);
          if (fs.existsSync(target + ".ts")) target += ".ts";
          else if (fs.existsSync(path.join(target, "index.ts"))) target = path.join(target, "index.ts");
          ms.overwrite(stmt.source.start, stmt.source.end, JSON.stringify(target));
        }
      }
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    walk(ast as any, {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      enter(node: any) {
        if (node.type === "ObjectExpression") {
          ms.prependLeft(node.start, `globalThis.__uiCObj("${bucket}",(`);
          ms.appendRight(node.end, `))`);
        } else if (node.type === "ArrayExpression") {
          ms.prependLeft(node.start, `globalThis.__uiCArr("${bucket}",(`);
          ms.appendRight(node.end, `))`);
        } else if (node.type === "TemplateLiteral" && node.expressions.length > 0) {
          ms.prependLeft(node.start, `globalThis.__uiCStr("${bucket}",(`);
          ms.appendRight(node.end, `))`);
        } else if (node.type === "NewExpression" && node.callee?.type === "Identifier") {
          const nm = node.callee.name;
          if (nm === "Map" || nm === "Set" || nm === "WeakMap") {
            ms.prependLeft(node.start, `globalThis.__uiCObj("${bucket}",(`);
            ms.appendRight(node.end, `))`);
          } else if (nm === "Uint8Array" || nm === "Float64Array") {
            ms.prependLeft(node.start, `globalThis.__uiCArr("${bucket}",(`);
            ms.appendRight(node.end, `))`);
          }
        } else if (node.type === "CallExpression" && node.callee?.type === "MemberExpression" && !node.callee.computed) {
          const prop = node.callee.property?.name;
          if (prop === "map" || prop === "filter" || prop === "slice" || prop === "split") {
            ms.prependLeft(node.start, `globalThis.__uiCArr("${bucket}",(`);
            ms.appendRight(node.end, `))`);
          } else if (prop === "join") {
            ms.prependLeft(node.start, `globalThis.__uiCStr("${bucket}",(`);
            ms.appendRight(node.end, `))`);
          }
        }
      },
    });

    fs.writeFileSync(outPath, ms.toString());
  };

  instrumentFile(path.join(repoRoot, "src/ui/placer.ts"), "placer", path.join(tmpDir, "placer.mjs"));
  instrumentFile(path.join(repoRoot, "src/ui/system.ts"), "system", path.join(tmpDir, "system.mjs"));

  const instSys = await import(path.join(tmpDir, "system.mjs"));
  const instPlacer = await import(path.join(tmpDir, "placer.mjs"));
  return {
    alloc,
    instUi: instSys.system,
    placeCaptionCalls: instPlacer.placeCaptionCalls as () => number,
    resetPlaceCaptionCalls: instPlacer.resetPlaceCaptionCalls as () => void,
    cleanup: () => fs.rmSync(tmpDir, { recursive: true, force: true }),
  };
}

describe("B1997 (2): steady-caption tick allocations in src/ui/placer.ts and src/ui/system.ts", () => {
  it(
    "allocates 0 objects & 0 arrays in placer.ts and 0 strings in system.ts on steady-caption ticks where the line does not change",
    async () => {
      await readTheList();
      const { alloc, instUi, placeCaptionCalls, resetPlaceCaptionCalls, cleanup } = await loadInstrumentedUi();
      try {
        const night = startNight({ preset: "night.first", seed: 2, captions: true, autoplay: true, mode: "capture" });
        const uiSys = night.engine.systems.find((s) => s.name === "ui");
        if (!uiSys) throw new Error("ui system not found");
        const origStep = uiSys.step;

        let steadyTicks = 0;
        let sumPlacerObj = 0;
        let sumPlacerArr = 0;
        let sumSysStr = 0;
        let maxPlacerObj = 0;
        let maxPlacerArr = 0;
        let maxSysStr = 0;
        let prevLineSig = "";

        uiSys.step = (world, inputs, tick, ctx) => {
          alloc.placer.obj = 0;
          alloc.placer.arr = 0;
          alloc.placer.str = 0;
          alloc.system.obj = 0;
          alloc.system.arr = 0;
          alloc.system.str = 0;
          resetPlaceCaptionCalls();

          instUi.step(world, inputs, tick, ctx);

          const placed = placeCaptionCalls() > 0;
          const caps = world.ui.captions;
          let lineSig = "";
          for (let i = 0; i < caps.length; i++) {
            lineSig += `${caps[i].lineId}:${caps[i].fromTick}|`;
          }
          // Steady-caption tick: caption up, nothing placed, and the active line/part set did not change
          if (caps.length > 0 && !placed && lineSig === prevLineSig) {
            steadyTicks++;
            sumPlacerObj += alloc.placer.obj;
            sumPlacerArr += alloc.placer.arr;
            sumSysStr += alloc.system.str;
            if (alloc.placer.obj > maxPlacerObj) maxPlacerObj = alloc.placer.obj;
            if (alloc.placer.arr > maxPlacerArr) maxPlacerArr = alloc.placer.arr;
            if (alloc.system.str > maxSysStr) maxSysStr = alloc.system.str;
          }
          prevLineSig = lineSig;
        };

        try {
          for (let i = 0; i < 7200 && !night.engine.world.game.over; i++) {
            night.engine.step(1);
          }
        } finally {
          uiSys.step = origStep;
        }

        const avgPlacerObj = +(sumPlacerObj / Math.max(1, steadyTicks)).toFixed(2);
        const avgPlacerArr = +(sumPlacerArr / Math.max(1, steadyTicks)).toFixed(2);
        const avgSysStr = +(sumSysStr / Math.max(1, steadyTicks)).toFixed(2);
        console.log(
          `STEADY_ALLOC_MEASURED ticks=${steadyTicks} placerObj(avg=${avgPlacerObj},max=${maxPlacerObj}) placerArr(avg=${avgPlacerArr},max=${maxPlacerArr}) systemStr(avg=${avgSysStr},max=${maxSysStr})`,
        );

        expect(steadyTicks).toBeGreaterThan(4000);
        expect(maxPlacerObj).toBe(0);
        expect(maxPlacerArr).toBe(0);
        expect(maxSysStr).toBe(0);
      } finally {
        cleanup();
      }
    },
    30_000,
  );
});
