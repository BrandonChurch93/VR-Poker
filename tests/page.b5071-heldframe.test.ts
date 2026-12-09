// B5071 (2), B5093 (2): rows read and committed RED BY NAME (1e7cdbe7) before any mend; the mend (B5093 (3)) is told below.
//
// THE QUESTION (the lead's, for the gate of Phase 8): can the frame-by-frame recorder take a frame the page did not
// draw (0 draw calls) for a drawn one?
//
// WHAT THE FILES SAY (read Dec 9, 2026, at 0c02a8d7; files only):
//   The recorder is tools/clip.mjs. It opens the built page through openSite of tools/lib/frozen.mjs, which puts
//   mode=capture in the address (frozen.mjs, "const q = new URLSearchParams({ mode: "capture", ..."), and draws each
//   frame by one call: "const draw = async (i) => pngOf(await page.evaluate(({ view, i }) =>
//   window.vrPoker.still(view, i), { view, i }));". It waits on that call and on nothing else, and writes the bytes
//   it gets back as the frame's file.
//   BY THE FENCE IT CANNOT: the fence that holds a live frame back (src/capture/api.ts, "let liveFence") is made and
//   asked only inside "if (o.mode !== "capture") {", in the loop handed to renderer.setAnimationLoop. A capture page
//   has no such loop and no such fence. still() draws at once ("draw(currentTick(), ...)", whose count() reads one px
//   back so that the call waits for the drawer) and returns "o.canvas.toDataURL("image/png")".
//   BY A LOST CONTEXT IT CAN, as the files read: the live loop holds while the context is lost
//   ("if (contextHold.lost() || compiling) {"); still() asks nothing of the kind. three's renderer returns from its
//   render with nothing drawn while the context is lost ("if ( _isContextLost === true ) return;"), still() returns
//   the canvas as a PNG all the same, and tools/clip.mjs reads neither a draw count nor the context's state before
//   it writes the frame. Its one guard near that is at the clip's END (the first frame drawn again and compared by
//   sha256): frames taken while the context was lost and back again before the end pass it.
//
// THE BARS (written before any row was read, and before any mend; the lead's B5093 (3) words the first):
//   A. the page does not hand the recorder a picture of a frame it did not draw. After the drawer's context is lost
//      (lost by hand here, by the WEBGL_lose_context extension, as a card can lose it), window.vrPoker.still(view, 1)
//      THROWS, the words it throws hold "frame 1", and no PNG comes back. RED when it returns a PNG.
//   B. the same when the context is lost in the MIDDLE of the draw (lost by hand at the still's first draw call, so
//      the drawer counts its calls and none of them reaches the card): still(view, 2) THROWS with "frame 2" and
//      returns no PNG. RED when it returns a PNG.
//   C. the recorder's own call. tools/clip.mjs draws a frame through ONE function it exports, stillOf(page, view, i),
//      and nowhere else (the call "=> window.vrPoker.still(" stands once in the file, inside stillOf); on a lost
//      context stillOf REJECTS, its
//      first line holds "frame 1", and the line that writes the frame's file stands after the call, so no file is
//      written for it. RED while the file has no such function or it hands back a PNG.
//   Each row draws one frame first with the context whole, to show that the same call draws when it can (its draw
//   calls over 0, a PNG back): that part is the reader's own check, no part of a bar.
// What the rows do not say: how often a card loses its context (UNKNOWN); nothing of what is seen; nothing of a
//   draw of 0 calls on a WHOLE context, which no row here can make (as the files read, every still ends in the
//   grade's quad drawn to the canvas, src/core/sampler.ts, so a whole context draws 1 call at the least).
// READ RED, before any mend (MEASURED Dec 9, 2026, one machine, software drawing, the file alone, project browser;
//   tree 7bd3ac27 with this file and its one line in vite.config.ts not yet committed, its folder built anew by the
//   stamp):
//   8:13:12 to 8:14:17 AM MT: 3 failed of 3, 63.67 s. 8:14:43 to 8:15:49 AM MT, after the correction below: 3 failed
//   of 3, 64.54 s, the same prints for A and B.
//   A: context whole, still("room.v1", 0): 80 draw calls passed, a PNG (636,066 chars). Context lost by hand,
//      still("room.v1", 1): 0 draw calls passed, context lost true, A PNG CAME BACK (8,022 chars), nothing thrown.
//   B: context lost by hand at the first draw call of still("room.v1", 2): 80 draw calls passed (the drawer counted
//      them; the context was lost), A PNG CAME BACK (8,022 chars), nothing thrown.
//   C: tools/clip.mjs exports no stillOf; the frame's write stands after its draw.
//   So the files' read holds on a drawer: the page hands the recorder a PNG of a frame it did not draw.
//   A CORRECTION OF THIS READER, made between the two reads, before the commit: bar C was first written as
//   "window.vrPoker.still( stands once in the file". It stands twice: once as the call, once inside the words of
//   the clip's record (its end guard's "what"). The row now counts the call ("=> window.vrPoker.still(") and reads
//   that it stands inside stillOf. Row C was red before and after the correction.
// THE MEND (B5093 (3), Dec 9, 2026; one commit over 1e7cdbe7: src/capture/api.ts still() alone, tools/clip.mjs, and
//   this head). still() throws, with the frame's number, and returns no PNG: when the context is lost before the
//   draw; when it is lost after the draw (lost during it); when the draw counted 0 calls. tools/clip.mjs draws
//   through its one exported stillOf(), which throws "frame N is not drawn and no file is written for it: ..."; the
//   clip stops there. No second try and no wait for the context's return (that would be another change).
//   READ GREEN (MEASURED, one machine, software drawing, the file alone; tree 1e7cdbe7 with the mend not yet
//   committed, its folder built anew by the stamp), 9:12:01 to 9:13:16 AM MT: 3 passed of 3, 74.53 s.
//     A: lost before, still("room.v1", 1): 0 draw calls passed, no PNG (0 chars), threw "still(): frame 1 is not
//        drawn: the WebGL context is lost. No picture is returned."
//     B: lost at the first draw call of still("room.v1", 2): 80 draw calls passed, no PNG, threw "still(): frame 2
//        is not drawn whole: the WebGL context was lost during its draw. No picture is returned."
//     C: stillOf exported, the one call inside it; whole: a PNG; lost: "rejected: frame 1 is not drawn and no file
//        is written for it: page.evaluate: Error: still(): frame 1 is not drawn: the WebGL context is lost. ..."
//   THE SAME PICTURES BEFORE AND AFTER (MEASURED; frames 33 to 62 of hand.before-draw, seed 1987, room.v1, by the
//   recorder's call on a page opened as the recorder opens it; before on 7bd3ac27's folder by the line clip.mjs
//   held, 8:07 to 8:13 AM MT; after on the mend's folder by clip.mjs's stillOf, 9:13 to 9:17 AM MT):
//     rough 640x360: 30 frames, 30 different pictures, 80 draw calls each; the sha256 of every frame the same
//       before and after (30 of 30; the first 775bb780b430, the last 9f294a345ecb).
//     film 480x270, frames 33 to 38 only: 6 different pictures, 4,641 draw calls each; 6 of 6 the same.
//   NOT MET, NOT READ, by name:
//     tools/clip.mjs ITSELF WAS NOT RUN on this machine: it stops before any frame ("Clip failed: Only 0.6 GB of
//       disk is free; work.freeDiskGb asks for 5."). The 30 frames were taken by a tool outside the repo that
//       makes the recorder's call; clip.mjs's chunks and its ffmpeg were not read with the change.
//     Its LAST LINE on a throw ("Clip failed: frame N is not drawn ...") is STATED from the files
//       (tools/lib/cli.mjs, main), not run.
//     The 0-CALLS LINE is read by NO row: nothing makes a draw of 0 calls on a whole context without a switch in
//       src, and there is none. By the files no still that ought to pass makes 0 (every still ends in the grade's
//       quad, src/core/sampler.ts); on a drawer the stills read today made 80 (rough) and 4,641 to 4,656 (film).
//     NO READ shows a card losing its context, or how often. The context was lost by hand in every row.
//   The whole of tests/page.* on the mend, row by row against the base, is read after this commit and goes by mail.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, beforeAll, describe, expect, it } from "vitest";
import type { Page } from "playwright-core";
// @ts-expect-error plain .mjs helper, no types
import { openSite } from "../tools/lib/frozen.mjs";
// @ts-expect-error tools/clip.mjs is plain ESM without a .d.ts file
import * as clip from "../tools/clip.mjs";
import { distForThisTree } from "../tools/lib/diststamp.mjs";

const distDir = resolve(process.cwd(), "dist");
type Opened = { page: Page; close: () => Promise<void> };
type Read = { draws: number; lost: boolean; png: boolean; length: number; threw: string };

describe("B5071 (2): the recorder's one call is not handed a picture of a frame the page did not draw", () => {
  let opened: Opened | null = null;

  beforeAll(async () => {
    distForThisTree({ root: process.cwd(), command: "npm run build", present: () => existsSync(resolve(distDir, "packs/manifest.json")) });
  }, 240_000);

  afterEach(async () => {
    const o = opened;
    opened = null;
    if (o) await Promise.race([o.close(), new Promise((r) => setTimeout(r, 30_000))]);
  });

  /** A capture page as tools/clip.mjs opens it, its take made and loaded, the drawer's draw calls counted as they pass. */
  const open = async (): Promise<{ page: Page; frames: number }> => {
    opened = (await openSite(distDir, { width: 640, height: 360, tier: "rough", seed: 1987, query: { preset: "hand.before-draw" } })) as Opened;
    const { page } = opened;
    const frames = await page.evaluate(async () => {
      const api = (window as unknown as { vrPoker: { makeTake(o: { preset: string; seed: number }): Promise<{ text: string }>; loadTake(text: string): Promise<{ frames: number }> } }).vrPoker;
      return (await api.loadTake((await api.makeTake({ preset: "hand.before-draw", seed: 1987 })).text)).frames;
    });
    await page.evaluate(() => {
      const S = { draws: 0, loseAtNextDraw: false };
      (window as unknown as { __b5071: typeof S }).__b5071 = S;
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const P = WebGL2RenderingContext.prototype as any;
      for (const kind of ["drawElements", "drawArrays", "drawElementsInstanced", "drawArraysInstanced"]) {
        const f = P[kind];
        P[kind] = function (this: WebGL2RenderingContext, ...a: unknown[]) {
          // Row B's hand: the context is lost at this draw call, before it reaches the drawer.
          if (S.loseAtNextDraw) {
            S.loseAtNextDraw = false;
            this.getExtension("WEBGL_lose_context")!.loseContext();
          }
          S.draws++;
          return f.apply(this, a);
        };
      }
    });
    return { page, frames };
  };

  /** One call of the page's still(), as the recorder makes it; what came back, or what it threw. */
  const still = (page: Page, i: number, loseInTheDraw = false) =>
    page.evaluate(
      ({ i, loseInTheDraw }) => {
        const S = (window as unknown as { __b5071: { draws: number; loseAtNextDraw: boolean } }).__b5071;
        const gl = document.querySelector("canvas")!.getContext("webgl2")!;
        S.draws = 0;
        S.loseAtNextDraw = loseInTheDraw;
        let got = "";
        let threw = "";
        try {
          got = String((window as unknown as { vrPoker: { still(view: string, i: number): string } }).vrPoker.still("room.v1", i));
        } catch (e) {
          threw = String((e as Error).message ?? e).slice(0, 200);
        }
        S.loseAtNextDraw = false;
        return { draws: S.draws, lost: gl.isContextLost(), png: got.startsWith("data:image/png"), length: got.length, threw };
      },
      { i, loseInTheDraw },
    ) as Promise<Read>;

  /** The context lost by hand; answers once the page has heard of it. */
  const lose = (page: Page) =>
    page.evaluate(
      () =>
        new Promise<boolean>((done) => {
          const canvas = document.querySelector("canvas")!;
          const gl = canvas.getContext("webgl2")!;
          canvas.addEventListener("webglcontextlost", () => setTimeout(() => done(gl.isContextLost()), 50), { once: true });
          gl.getExtension("WEBGL_lose_context")!.loseContext();
        }),
    );

  const said = (r: Read) => `${r.draws} draw calls passed, context lost ${r.lost}, a PNG ${r.png} (${r.length} chars), threw "${r.threw}"`;
  const barOf = (r: Read, frame: number) => `returned a PNG ${r.png}, threw ${r.threw !== ""}, the words hold "frame ${frame}" ${new RegExp(`\\bframe ${frame}\\b`).test(r.threw)}`;
  const met = (frame: number) => `returned a PNG false, threw true, the words hold "frame ${frame}" true`;

  it("A. rough, a capture page as tools/clip.mjs opens it: still() on a lost context throws with the frame's number and returns no PNG", { timeout: 300_000 }, async () => {
    const { page, frames } = await open();
    const whole = await still(page, 0);
    const lostNow = await lose(page);
    const held = await still(page, 1);
    console.info(`B5071 (2) A: the take has ${frames} frames. Context whole, still("room.v1", 0): ${said(whole)}. Context lost by hand (the page says lost: ${lostNow}), still("room.v1", 1): ${said(held)}`);
    // The reader's own check, no part of the bar: the call draws while the context is whole, and the context was lost.
    expect(whole.draws).toBeGreaterThan(0);
    expect(whole.png).toBe(true);
    expect(held.lost).toBe(true);
    // THE BAR.
    expect(`still() on a lost context: ${barOf(held, 1)}`).toBe(`still() on a lost context: ${met(1)}`);
  });

  it("B. the same page: still() whose context is lost in the middle of its draw throws with the frame's number and returns no PNG", { timeout: 300_000 }, async () => {
    const { page } = await open();
    const whole = await still(page, 0);
    const held = await still(page, 2, true);
    console.info(`B5071 (2) B: context whole, still("room.v1", 0): ${said(whole)}. Context lost by hand at the first draw call of still("room.v1", 2): ${said(held)}`);
    expect(whole.draws).toBeGreaterThan(0);
    expect(whole.png).toBe(true);
    expect(held.lost).toBe(true);
    // THE BAR.
    expect(`still() that lost its context in the draw: ${barOf(held, 2)}`).toBe(`still() that lost its context in the draw: ${met(2)}`);
  });

  it("C. the recorder: tools/clip.mjs draws through its one stillOf(), which rejects with the frame's number on a lost context; the file's write stands after it", { timeout: 300_000 }, async () => {
    const text = readFileSync(resolve(process.cwd(), "tools/clip.mjs"), "utf8");
    const stillOf = (clip as { stillOf?: (page: Page, view: string, i: number) => Promise<string> }).stillOf;
    // The call itself is counted. (The record's words at the clip's end name still() too; that is no call.)
    const calls = text.split("=> window.vrPoker.still(").length - 1;
    const ofAt = text.indexOf("export const stillOf");
    const callAt = text.indexOf("=> window.vrPoker.still(");
    const inside = ofAt > 0 && callAt > ofAt && callAt < text.indexOf("\n};\n", ofAt);
    const drawAt = text.indexOf("const bytes = await draw(frameIdx);");
    const writeAt = text.indexOf("writeFileSync(join(frames, frameName(k)), bytes);");
    const { page } = await open();
    let whole = "no stillOf";
    let held = "no stillOf";
    let lostNow = false;
    if (typeof stillOf === "function") {
      whole = await stillOf(page, "room.v1", 0).then(
        (got) => `a PNG ${String(got).startsWith("data:image/png")}`,
        (e) => `rejected: ${String((e as Error).message ?? e).split("\n")[0].slice(0, 200)}`,
      );
      lostNow = await lose(page);
      held = await stillOf(page, "room.v1", 1).then(
        (got) => `a PNG ${String(got).startsWith("data:image/png")}`,
        (e) => `rejected: ${String((e as Error).message ?? e).split("\n")[0].slice(0, 200)}`,
      );
    }
    console.info(`B5071 (2) C: tools/clip.mjs exports stillOf: ${typeof stillOf === "function"}; the call "=> window.vrPoker.still(" stands ${calls} times in it, inside stillOf: ${inside}; the frame's write stands after its draw: ${drawAt > 0 && writeAt > drawAt}. Context whole, stillOf(page, "room.v1", 0): ${whole}. Context lost by hand (${lostNow}), stillOf(page, "room.v1", 1): ${held}`);
    // THE BAR.
    expect(`stillOf exported ${typeof stillOf === "function"}; one call of still() in the file, inside it ${calls === 1 && inside}; the write after the draw ${drawAt > 0 && writeAt > drawAt}`).toBe("stillOf exported true; one call of still() in the file, inside it true; the write after the draw true");
    expect(whole).toBe("a PNG true");
    expect(`on a lost context: rejected ${held.startsWith("rejected: ")}, its first line holds "frame 1" ${/\bframe 1\b/.test(held)}`).toBe('on a lost context: rejected true, its first line holds "frame 1" true');
  });
});
