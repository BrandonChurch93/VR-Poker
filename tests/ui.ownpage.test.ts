// src/ui/page/ownpage.ts: what the page offers when it sits inside another site's frame that is not allowed
// the headset's feature. No browser: plain objects stand for the window. The page itself is read in a real
// browser by tools/framed.mjs.
import { describe, expect, it } from "vitest";
import { config } from "../src/core/config";
import { copy } from "../src/copy";
import { HEADSET_FEATURE, PRIVATE_HOSTS, bareAddress, openOwnPage, ownPageOf, readFrame } from "../src/ui/page/ownpage";

const policy = (allowed: boolean) => ({ allowsFeature: (f: string) => f === HEADSET_FEATURE && allowed });
const framedWin = (allowed: boolean | null) => ({ top: {}, document: allowed === null ? {} : { featurePolicy: policy(allowed) } });

describe("the game as its own page", () => {
  it("asks for the feature the config names", () => {
    expect(HEADSET_FEATURE).toBe(config.host.xrCheck);
  });
  it("reads the frame: the top page is not framed, and a browser that does not say is null", () => {
    const top: { top?: unknown; document: object } = { document: { featurePolicy: policy(true) } };
    top.top = top;
    expect(readFrame(top)).toEqual({ framed: false, allowed: true });
    expect(readFrame(framedWin(false))).toEqual({ framed: true, allowed: false });
    expect(readFrame(framedWin(true))).toEqual({ framed: true, allowed: true });
    expect(readFrame(framedWin(null))).toEqual({ framed: true, allowed: null });
    expect(readFrame({ top: {}, document: { permissionsPolicy: policy(false) } })).toEqual({ framed: true, allowed: false });
    const thrower = { get top(): unknown { throw new Error("no"); }, document: { get featurePolicy(): unknown { throw new Error("no"); } } };
    expect(readFrame(thrower)).toEqual({ framed: true, allowed: null });
  });
  it("offers nothing on the top page, in a frame that is allowed the feature, or where the browser does not say", () => {
    const href = "https://example.org/game/";
    expect(ownPageOf({ framed: false, allowed: true }, href)).toEqual({ kind: "none" });
    expect(ownPageOf({ framed: false, allowed: false }, href)).toEqual({ kind: "none" });
    expect(ownPageOf({ framed: true, allowed: true }, href)).toEqual({ kind: "none" });
    expect(ownPageOf({ framed: true, allowed: null }, href)).toEqual({ kind: "none" });
  });
  it("offers the link elsewhere, to the document's own address with nothing after its path", () => {
    const blocked = { framed: true, allowed: false };
    expect(ownPageOf(blocked, "https://example.org/game/?seed=7&grant=abc#token=xyz")).toEqual({ kind: "link", address: "https://example.org/game/" });
    expect(ownPageOf(blocked, "http://127.0.0.1:4173/index.html?key=1")).toEqual({ kind: "link", address: "http://127.0.0.1:4173/index.html" });
    expect(bareAddress("https://user:secret@example.org/a/b?c=d#e")).toBe("https://example.org/a/b");
  });
  it("on the private preview host gives no link and no address: the sentence only", () => {
    const blocked = { framed: true, allowed: false };
    for (const href of ["https://preview--p--0123456789abcdef0123456789abcdef.pplx.app/", "https://preview--p--abc.pplx.app/?entry=1#grant", "https://pplx.app/x", "https://ANY.PPLX.APP/"]) expect(ownPageOf(blocked, href)).toEqual({ kind: "unavailable" });
    expect(ownPageOf(blocked, "https://notpplx.app/")).toEqual({ kind: "link", address: "https://notpplx.app/" });
    expect(ownPageOf(blocked, "https://pplx.app.example.org/")).toEqual({ kind: "link", address: "https://pplx.app.example.org/" });
    expect(PRIVATE_HOSTS.length).toBeGreaterThan(0);
  });
  it("an address that is no http address has nothing to open", () => {
    const blocked = { framed: true, allowed: false };
    for (const href of ["about:srcdoc", "blob:https://example.org/1", "data:text/html,x", "not an address"]) {
      expect(bareAddress(href)).toBeNull();
      expect(ownPageOf(blocked, href)).toEqual({ kind: "unavailable" });
    }
  });
  it("opens the address in a new tab and says whether the browser gave a window; this page is never moved", () => {
    const asked: [string, string][] = [];
    const given = { opener: {} as unknown };
    expect(openOwnPage({ open: (a, t) => (asked.push([a, t]), given) }, "https://example.org/")).toBe(true);
    expect(asked).toEqual([["https://example.org/", "_blank"]]);
    expect(given.opener).toBeNull();
    expect(openOwnPage({ open: () => null }, "https://example.org/")).toBe(false);
    expect(openOwnPage({ open: () => { throw new Error("blocked"); } }, "https://example.org/")).toBe(false);
  });
  it("the words name no address and promise no headset", () => {
    const words = [copy.page.headsetNotHere, copy.page.ownPage, copy.page.ownPageHeadset, copy.page.ownPageOpened, copy.page.ownPageFailed, copy.howTo.headsetNotHere, copy.howTo.headsetFramed];
    for (const w of words) {
      expect(w).not.toMatch(/https?:|pplx|perplexity/i);
      expect(w.length).toBeGreaterThan(10);
    }
    expect(copy.page.headsetNotHere).toContain("Immersive mode is not available inside this page.");
  });
});
