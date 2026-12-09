import sys, json
p = sys.argv[1]; s = open(p).read()
a = '''    if (tier === "rough")
      it.skipIf(!there)("the rough head's one material reads its roughness from a picture on the second unwrapping, and no metal", () => {'''
assert s.count(a) == 1
b = '''    if (tier === "rough")
      it.skipIf(!there)("the 40 front rows of the rough hairline hold 4 texels a square millimetre or more at the middle, in the one colour picture (lead's B1696 (3))", async () => {
        // The triangles are the ones the hair's builder named (draw `head`, counted from 0), kept in tripo.json with the
        // place of each one's middle, so a changed net fails here and does not read other triangles.
        const rows = (JSON.parse(readFileSync("pipeline/heads/vince/tripo/tripo.json", "utf8")) as { hairlineRows: { rough: { triangles: number[]; placesMm: number[][]; withinMm: number; texelsAMm2: number } } }).hairlineRows.rough;
        expect(rows.triangles.length).toBe(40);
        const head = (await loaded(file)).find((m) => nodeOf(m) === "head")!;
        const P = head.geometry.getAttribute("position");
        const UV = head.geometry.getAttribute("uv");
        const I = head.geometry.index!;
        // the colour picture's own width and height, from its bytes (a JPEG's frame header)
        const bytes = readFileSync(file);
        const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
        const jsonLength = dv.getUint32(12, true);
        const json = JSON.parse(new TextDecoder().decode(bytes.subarray(20, 20 + jsonLength))) as {
          materials: { name: string; pbrMetallicRoughness: { baseColorTexture: { index: number } } }[];
          textures: { source: number }[];
          images: { bufferView: number; mimeType: string }[];
          bufferViews: { byteOffset?: number; byteLength: number }[];
        };
        const image = json.images[json.textures[json.materials.find((m) => m.name === "clay_head")!.pbrMetallicRoughness.baseColorTexture.index]!.source]!;
        expect(image.mimeType).toBe("image/jpeg");
        const view = json.bufferViews[image.bufferView]!;
        const at0 = 20 + jsonLength + 8 + (view.byteOffset ?? 0);
        let wide = 0;
        let high = 0;
        for (let at = at0 + 2; at < at0 + view.byteLength; ) {
          const marker = dv.getUint16(at);
          const length = dv.getUint16(at + 2);
          if (marker >= 0xffc0 && marker <= 0xffcf && marker !== 0xffc4 && marker !== 0xffc8 && marker !== 0xffcc) {
            high = dv.getUint16(at + 5);
            wide = dv.getUint16(at + 7);
            break;
          }
          at += 2 + length;
        }
        expect(wide).toBeGreaterThan(0);
        expect(Math.max(wide, high)).toBeLessThanOrEqual(1024);
        const density: number[] = [];
        let furthest = 0;
        rows.triangles.forEach((t, k) => {
          const c = [0, 1, 2].map((j) => I.getX(3 * t + j));
          const p = c.map((i) => [P.getX(i), P.getY(i), P.getZ(i)]);
          const q = c.map((i) => [UV.getX(i) * wide, UV.getY(i) * high]);
          const mid = [0, 1, 2].map((j) => ((p[0]![j]! + p[1]![j]! + p[2]![j]!) / 3) * 1000);
          furthest = Math.max(furthest, Math.hypot(mid[0]! - rows.placesMm[k]![0]!, mid[1]! - rows.placesMm[k]![1]!, mid[2]! - rows.placesMm[k]![2]!));
          const e1 = [0, 1, 2].map((j) => (p[1]![j]! - p[0]![j]!) * 1000);
          const e2 = [0, 1, 2].map((j) => (p[2]![j]! - p[0]![j]!) * 1000);
          const mm2 = Math.hypot(e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!) / 2;
          const texels = Math.abs((q[1]![0]! - q[0]![0]!) * (q[2]![1]! - q[0]![1]!) - (q[2]![0]! - q[0]![0]!) * (q[1]![1]! - q[0]![1]!)) / 2;
          density.push(texels / mm2);
        });
        density.sort((x, y) => x - y);
        const middle = (density[19]! + density[20]!) / 2;
        console.log(`faces: Vince's rough head, the hairline's 40 rows: ${density[0]!.toFixed(2)} / ${middle.toFixed(2)} / ${density[39]!.toFixed(2)} texels a mm2 (least / middle / most) in a colour picture of ${wide} x ${high}; the furthest row lies ${furthest.toFixed(2)} mm from its named place; ${P.count} points in the head's draw`);
        expect(furthest, "the rows lie where tripo.json names them").toBeLessThan(rows.withinMm);
        expect(middle, "texels a mm2 at the middle of the 40 rows").toBeGreaterThanOrEqual(rows.texelsAMm2);
      });

'''
s = s.replace(a, b + a); open(p, 'w').write(s)
