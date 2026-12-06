// npx tsx pipeline/look/bench/hands_pass30/names/shoulders.mts : the player's two shoulders in the room, metres (src/hands/sleeve.ts).
const R = (process.env.R ?? process.cwd()) + "/";
const { config } = await import(R + "src/core/config.ts");
const { shoulderOf } = await import(R + "src/hands/sleeve.ts");
console.log(JSON.stringify({ left: shoulderOf("left", config), right: shoulderOf("right", config), reachM_of_the_seat: config.seat.reachM }));
