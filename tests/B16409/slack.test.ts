// Small real loader pool. Byte tags identify the decoder's input; its
// result describes frame storage, never a sample, asset or playback.
import { expect, it } from "vitest";
import { createLoader } from "../../src/sound/loader";
import { liveGestures, type Acceptance } from "../../src/sound/wordless";
import { config } from "../../src/core/config";

const cut: Acceptance = { id: "F1.43", man: "Donnie", role: "wordless", cut: "a".repeat(64) };
const bytes = 48000 * 4, MiB = 1024 ** 2;
const pool = async (accepted: Acceptance[] = [cut], mode = "") => {
  const a = accepted[0] ?? cut;
  const fetched: string[] = [], decoded: string[] = [];
  const seconds = [0.01, 0.9, 0.6, 0.3, 0.4];
  const ids = ["probe", "A1.01", "A2.01", "B1.01", a.id];
  const names = ids.map((id, n) => n === 0 ? id : "voice/" + id +
    (n === 4 ? "." + (mode === "changed" ? "b".repeat(64) : a.cut) : ""));
  const items = Object.fromEntries(ids.slice(1).map((id, i) => [id, {
    kind: "line", pieces: [{ file: names[i + 1], seconds: seconds[i + 1], loop: null, lufs: -19, peakDb: -4 }],
    timing: { passed: mode !== "unchecked", state: "no words", by: "unit", sound: { from: 0, to: .2 }, words: [] },
  }]));
  const list = { version: 1, sets: { first: { dir: "opus", ext: "ogg", probe: "probe" } }, items };
  let resume!: () => void, gone = false;
  const wait = new Promise<void>(resolve => { resume = resolve; });
  const options = { decodedLinesMb: bytes / MiB, decodedLineBytesPerSecond: bytes, gestureCuts: accepted };
  const l = createLoader({
    letGo: () => gone,
    async fetchBytes(url) {
      fetched.push(url);
      if (url === "audio/manifest.json") return new TextEncoder().encode(JSON.stringify(list)).buffer;
      const n = names.findIndex(name => url === "audio/opus/" + name + ".ogg");
      if (n < 0) throw Error(url);
      return new Uint8Array([n]).buffer;
    },
    async decode(data) {
      const n = new Uint8Array(data)[0];
      decoded.push(ids[n]);
      if (n === 4 && mode === "hold") await wait;
      if (n === 4 && mode === "reject") throw Error("rejected");
      return { length: Math.round(seconds[n] * 48000), numberOfChannels: n === 4 && mode === "large" ? 2 : 1,
        duration: seconds[n], sampleRate: 48000, getChannelData(): never { throw Error("no samples"); } };
    },
    log() {},
  }, options);
  expect((await l.start()).state).toBe("ready");
  l.begin();
  await l.buttonReady;
  expect(l.stats().buttonDone).toBe(true);
  await l.idle();
  expect(decoded).toEqual(["probe", "A1.01"]);
  expect(fetched).toEqual(["audio/manifest.json", ...names.map(n => "audio/opus/" + n + ".ogg")]);
  expect(l.fileState(a.id)).toBe("fetched");
  expect(l.stats().decodedLineMegabytes * MiB).toBe(bytes * .9);
  l.readBlockedPrefix(true); // 0.1s free is insufficient
  await l.idle();
  expect(decoded).toHaveLength(2);
  await l.demand("A2.01"); // ordinary demand frees 0.4s; not a gesture eviction
  expect(l.fileState("A1.01")).toBe("fetched");
  expect(l.isLineLoaded("A2.01")).toBe(true);
  expect(l.stats().decodedLineMegabytes * MiB).toBe(bytes * .6);
  l.readBlockedPrefix(false);
  await l.idle();
  expect(decoded).toEqual(["probe", "A1.01", "A2.01"]);
  return { l, decoded, fetched, resume, leave: () => { gone = true; } };
};

it("a reviewed gesture stays cold after ordinary demand frees enough decoded space unless proactively decoded", async () => {
  const { l, decoded, fetched } = await pool();
  expect(liveGestures(l.manifest(), config, l.isLineLoaded, [cut])).toBeDefined();
  for (let i = 0; i < 8; i++) l.readBlockedPrefix(true);
  await l.idle();
  console.log("free-space opportunity", { fetched, decoded, state: l.fileState(cut.id), bytes: l.stats().decodedLineMegabytes * MiB });
  expect(l.isLineLoaded(cut.id)).toBe(true);
  expect(decoded).toEqual(["probe", "A1.01", "A2.01", cut.id]);
  expect(l.stats().decodedLineMegabytes * MiB).toBe(bytes);
  expect(l.buffer("A2.01")).toBeDefined(); // ordinary line now first in the played eviction order
  await l.demand("B1.01");
  expect(l.fileState(cut.id)).toBe("fetched");
  expect(l.isLineLoaded("A2.01") && l.isLineLoaded("B1.01")).toBe(true);
  expect(l.stats().decodedLineMegabytes * MiB).toBe(bytes * .9);
  expect(fetched).toHaveLength(6);
});

it.each(["empty", "changed", "unchecked", "duplicate", "speaker", "role", "F1.17", "F1.44"])(
  "unchanged normal loading: %s", async mode => {
    const accepted: Acceptance[] = mode === "empty" ? [] : mode === "duplicate" ? [cut, cut] :
      [{ ...cut, id: mode.startsWith("F1.") ? mode : cut.id,
        man: mode === "speaker" || mode === "F1.17" ? "Vince" : "Donnie",
        role: mode === "role" ? "toothpick" : "wordless" }];
    const { l, decoded, fetched } = await pool(accepted, mode);
    l.readBlockedPrefix(true);
    await l.idle();
    expect(decoded).toEqual(["probe", "A1.01", "A2.01"]);
    expect(fetched).toHaveLength(6);
  });

it.each(["large", "reject"])("actual bytes or failure prevent speculative retention: %s", async mode => {
  const { l, decoded, fetched } = await pool([cut], mode);
  for (let i = 0; i < 5; i++) { l.readBlockedPrefix(true); await l.idle(); }
  expect(l.isLineLoaded(cut.id)).toBe(false);
  expect(l.isLineLoaded("A2.01")).toBe(true);
  expect(l.stats().decodedLineMegabytes * MiB).toBe(bytes * .6);
  expect(decoded.filter(id => id === cut.id)).toHaveLength(1);
  expect(fetched).toHaveLength(6);
});

it.each(["priority", "shutdown"])("a pending gesture cannot block %s or reclaim released space", async mode => {
  const { l, decoded, fetched, resume, leave } = await pool([cut], "hold");
  l.readBlockedPrefix(true);
  expect(decoded.at(-1)).toBe(cut.id);
  if (mode === "shutdown") leave();
  else {
    await l.demand("B1.01");
    expect(l.isLineLoaded("B1.01")).toBe(true);
  }
  resume();
  await l.idle();
  expect(l.isLineLoaded(cut.id)).toBe(false);
  expect(l.isLineLoaded("A2.01")).toBe(true);
  expect(l.stats().decodedLineMegabytes * MiB).toBe(bytes * (mode === "shutdown" ? .6 : .9));
  expect(fetched).toHaveLength(6);
});
