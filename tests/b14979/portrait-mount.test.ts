import { readFileSync } from "node:fs";
import { Group } from "three";
import { afterEach, expect, it, vi } from "vitest";
import { config } from "../../src/core/config";
import { beginDeferredPortraits, deferPortraits, portraitsButtonReady } from "../../src/ui/portraits-defer";
import { buildWords } from "../../src/ui/words3d";

afterEach(() => {
  deferPortraits(false);
  vi.unstubAllGlobals();
});

it.each(["/", "/site/"])("loads each built portrait once under %s before releasing the seat", async (mount) => {
  const baseURI = "https://poker.invalid" + mount;
  const requests: string[] = [];
  const image = vi.fn();
  vi.stubGlobal("window", { location: new URL(baseURI) });
  vi.stubGlobal("document", { baseURI });
  vi.stubGlobal("Image", image);
  vi.stubGlobal("fetch", (url: string) => {
    const path = new URL(url, baseURI).pathname;
    requests.push(path);
    const file = path.split("/").pop();
    return Promise.resolve(new Response(readFileSync("public/assets/ui/" + file)));
  });

  deferPortraits(true);
  const stage = { tier: "rough", root: new Group(), standIn: () => {} } as never;
  const words = buildWords(stage, { config } as never);
  let seated = false;
  const seat = portraitsButtonReady().then(() => { seated = true; });
  await words.ready;
  expect(requests).toEqual([]);
  expect(seated).toBe(false);
  const loading = beginDeferredPortraits();
  expect(seated).toBe(false);
  await Promise.all([loading, beginDeferredPortraits(), seat]);
  expect(requests.sort()).toEqual(["donnie", "sal", "vince"].map(man => mount + "assets/ui/portrait-" + man + ".png"));
  expect(image).not.toHaveBeenCalled();
  expect(seated).toBe(true);
});
