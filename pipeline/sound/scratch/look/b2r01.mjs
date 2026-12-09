import fs from "node:fs";
const root = "/home/user/workspace/VR-Poker";
const nw = await import(`${root}/pipeline/sound/lib/noword.mjs`);
const { decode } = await import(`${root}/pipeline/sound/lib/wav.mjs`).catch(() => ({}));
console.log(Object.keys(nw).join(","));
