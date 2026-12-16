// tools/lib/framed-plan.mjs: the frames the game is put in by tools/framed.mjs, and what a read of each must say.
import { describe, expect, it } from "vitest";
import { copy } from "../src/copy";
// @ts-expect-error a plain module of the tools
import { LIVE_FRAME, NO_POPUP_SANDBOX, PRIVATE_TEST_HOST, SECRET_TAIL, HEADSET_AGENT, frameTag, hostPage, casesOf, faultsOf, linesOf, codeOf } from "../tools/lib/framed-plan.mjs";
import { ownPageOf } from "../src/ui/page/ownpage";
import { ui } from "../src/ui/tuning";

const F = "xr-spatial-tracking";
type Case = { id: string; host: string; frame: { sandbox: string; allow: string | null } | null; agent: string; want: string; press?: boolean; sit?: boolean };
const cases: Case[] = casesOf(F);
const by = (id: string) => cases.find((c) => c.id === id)!;
const base = { top: false, feature: "not allowed", kind: null as string | null, link: null as { href: string } | null, addressShown: false, helpShown: false, say: "", how: "", pictureHeight: 600, textHoldsHost: false };
const linkRead = { ...base, kind: "link", link: { href: "http://127.0.0.1:1/" }, how: copy.howTo.headsetFramed };
const pressed = { opened: true, popup: { href: "http://127.0.0.1:1/", top: true, feature: "allowed", game: true, kind: null }, say: copy.page.ownPageOpened, address: "http://127.0.0.1:1/", helpShown: true, framePathBefore: "a", framePathAfter: "a" };
const seated = { helpShown: false, linkShown: false, panelShown: false };

describe("the game inside another site's frame", () => {
  it("the live frame carries its sandbox list and no allow attribute", () => {
    const tag = frameTag("http://127.0.0.1:1/?a=1&b=2", LIVE_FRAME);
    expect(tag).toContain(`sandbox="${LIVE_FRAME.sandbox}"`);
    expect(tag).not.toMatch(/\sallow=/);
    expect(tag).toContain("?a=1&amp;b=2");
    expect(hostPage("http://127.0.0.1:1/")).toContain(frameTag("http://127.0.0.1:1/"));
    expect(LIVE_FRAME.sandbox).toContain("allow-popups");
    expect(LIVE_FRAME.sandbox).not.toContain("allow-top-navigation");
    expect(NO_POPUP_SANDBOX).not.toContain("popups");
  });
  it("the cases cover the page alone, a frame that is allowed, the link, nothing opening, the private host, and a headset's name on both", () => {
    expect(cases.map((c) => c.id)).toEqual(["own", "allowed", "link", "link-nothing-opens", "link-headset", "private", "private-headset"]);
    expect(by("own").frame).toBeNull();
    expect(by("allowed").frame!.allow).toBe(F);
    expect(by("link").frame).toEqual(LIVE_FRAME);
    expect(by("link").press && by("link").sit).toBe(true);
    expect(by("private").host).toBe("private");
  });
  it("the private test host is one the page holds private, the open one is not, and the tail is never passed along", () => {
    const blocked = { framed: true, allowed: false };
    expect(ownPageOf(blocked, `http://${PRIVATE_TEST_HOST}:4000/${SECRET_TAIL}`)).toEqual({ kind: "unavailable" });
    expect(ownPageOf(blocked, `http://127.0.0.1:4000/${SECRET_TAIL}`)).toEqual({ kind: "link", address: "http://127.0.0.1:4000/" });
    expect(ui.page.headsetBrowsers.some((n: string) => HEADSET_AGENT.includes(n))).toBe(true);
  });
  it("a clean read of every case has no fault", () => {
    expect(faultsOf(by("own"), { ...base, top: true, feature: "allowed" }, copy)).toEqual([]);
    expect(faultsOf(by("allowed"), { ...base, feature: "allowed" }, copy)).toEqual([]);
    expect(faultsOf(by("link"), { ...linkRead, pressed, seated }, copy, { pictureHeight: 600 })).toEqual([]);
    expect(faultsOf(by("link-nothing-opens"), { ...linkRead, pressed: { ...pressed, opened: false, popup: null, say: copy.page.ownPageFailed } }, copy)).toEqual([]);
    expect(faultsOf(by("link-headset"), { ...linkRead, say: copy.page.ownPageHeadset, pictureHeight: 560 }, copy, { pictureHeight: 600 })).toEqual([]);
    expect(faultsOf(by("private"), { ...base, kind: "unavailable", how: copy.howTo.headsetNotHere }, copy, { pictureHeight: 600 })).toEqual([]);
    expect(faultsOf(by("private-headset"), { ...base, kind: "unavailable", how: copy.howTo.headsetNotHere, say: copy.page.headsetNotHere }, copy)).toEqual([]);
  });
  it("a link or an address on the private host, a passed tail, a moved frame, a covered desk and a kept panel are faults", () => {
    const priv = { ...base, kind: "unavailable", how: copy.howTo.headsetNotHere };
    expect(faultsOf(by("private"), { ...priv, link: { href: "x" } }, copy)).toContain("a link is in the page");
    expect(faultsOf(by("private"), { ...priv, addressShown: true }, copy)).toContain("an address is shown");
    expect(faultsOf(by("private"), { ...priv, textHoldsHost: true }, copy)).toContain("the page's words hold the host's name");
    expect(faultsOf(by("private"), { ...priv, kind: "link" }, copy)[0]).toMatch(/offered "link"/);
    expect(faultsOf(by("link"), { ...linkRead, link: { href: "http://127.0.0.1:1/?grant=NOT-TO-BE-PASSED" }, pressed, seated }, copy).join()).toMatch(/carries what follows the path/);
    expect(faultsOf(by("link"), { ...linkRead, pressed: { ...pressed, popup: { ...pressed.popup, href: "http://127.0.0.1:1/#token" } }, seated }, copy).join()).toMatch(/new tab's address carries/);
    expect(faultsOf(by("link"), { ...linkRead, pressed: { ...pressed, popup: { ...pressed.popup, feature: "not allowed" } }, seated }, copy).join()).toMatch(/not allowed in the new tab/);
    expect(faultsOf(by("link"), { ...linkRead, pressed: { ...pressed, framePathAfter: "b" }, seated }, copy)).toContain("the frame itself was moved");
    expect(faultsOf(by("link"), { ...linkRead, pressed, seated: { ...seated, panelShown: true } }, copy)).toContain("the panel stays under a seated visitor's picture");
    expect(faultsOf(by("link"), { ...linkRead, pressed, seated }, copy, { pictureHeight: 640 }).join()).toMatch(/the picture is 600 px high, 640/);
    expect(faultsOf(by("link"), { ...linkRead, say: "x", pressed, seated }, copy).join()).toMatch(/a desk browser was told/);
    expect(faultsOf(by("own"), { ...base, top: true, feature: "allowed", kind: "link", link: { href: "x" } }, copy).length).toBeGreaterThan(0);
    expect(faultsOf(by("own"), null, copy)).toEqual(["no read"]);
  });
  it("no line says PASS or MET; the live address is UNKNOWN and a headset NOT MEASURED in every run", () => {
    const reads = { own: { ...base, top: true, feature: "allowed" } };
    const lines: string[] = linesOf(cases, reads, { own: [] }, F);
    expect(lines.some((l) => /PASS|\bMET\b/.test(l))).toBe(false);
    expect(lines[0]).toMatch(/^OK {2}own/);
    expect(lines[1]).toMatch(/^NOT MEASURED {2}allowed/);
    expect(lines.at(-2)).toMatch(/^UNKNOWN {2}the live address itself/);
    expect(lines.at(-1)).toMatch(/^NOT MEASURED {2}a real headset/);
    expect(codeOf(cases, reads, { own: [] })).toBe(1);
    expect(codeOf([by("own")], reads, { own: [] })).toBe(0);
    expect(codeOf([by("own")], reads, { own: ["x"] })).toBe(1);
  });
});
