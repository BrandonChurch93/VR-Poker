const { register } = await import("file:///home/user/workspace/VR-Poker/node_modules/tsx/dist/esm/api/index.mjs");
register();
if (process.argv[2] === "list") { const { readTheList } = await import("file:///home/user/workspace/VR-Poker/src/sound/testing/listread.ts"); console.log((await readTheList()).said); } else console.log("NO LIST READ: silent lengths, as the test stands");
const { run } = await import("file:///tmp/look/mend/b2771/mouthdrawn.mts");
process.exit(await run());
