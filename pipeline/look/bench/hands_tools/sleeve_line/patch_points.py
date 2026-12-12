p='/tmp/wp/fo53/pointscloth.print.mts'; t=open(p).read()
def rep(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:60]); t=t.replace(a,b)
rep('const PLACES_FILE = "/tmp/wp/fo44/places.json";','const PLACES_FILE = "/tmp/wp/fo53/points.json";')
rep('as { read: [string, number, "both" | "left" | "right"][] }).read;','as { read: [string, number, "both" | "left" | "right"][] }).read;\n  // B6638 (3): POINTS OF THE MAP, not places of any list: [x, z, turn in degrees] of an order\'s middle, held in this tool\'s memory alone. A read entry\n  // whose number is over the list\'s length names point (number - length), 1 first. No file of the game names them; the list is put back as it was.\n  const points = ((JSON.parse(fs.readFileSync(PLACES_FILE, "utf8")) as { points?: [number, number, number][] }).points ?? []).map((q) => ({ at: [q[0], q[1]] as const, yaw: (q[2] * Math.PI) / 180, room: 0 }));\n  console.log(`PLACESCLOTH POINTS (B6638 (3)): ${points.length} points of the map held in memory after the list\'s own places; a "place" numbered over the list\'s length in this print is such a point, not a place of the list: ${points.map((q, i) => `point ${i + 1} [${q.at[0]}, ${q.at[1]}] turn ${Math.round((q.yaw * 180) / Math.PI)}`).join("; ")}`);')
rep("    const orig = [...list];\n    for (const k of nums) {","    const own = [...list];\n    const orig = [...own, ...(points as unknown as Place[])];\n    for (const k of nums) {")
rep("      list.splice(0, list.length, place, ...orig.filter((_, i) => i !== k - 1));","      list.splice(0, list.length, place, ...own.filter((_, i) => i !== k - 1));")
rep("      list.splice(0, list.length, ...orig);\n    }\n","      list.splice(0, list.length, ...own);\n    }\n",2)
open(p,'w').write(t)
