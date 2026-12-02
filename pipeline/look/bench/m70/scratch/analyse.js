// SCRATCH: runs in the page. Where each light's mirror point falls on each of the built Sal's eyeballs from the
// camera, and what stands between (camera side and light side). Returns numbers only.
const T = I.THREE;
const out = { lights: [], eyes: {}, places: I.places, camera: { at: I.camera.getWorldPosition(new T.Vector3()).toArray(), fov: I.camera.fov } };
I.scene.updateMatrixWorld(true);
const C = I.camera.getWorldPosition(new T.Vector3());
const sources = [];
I.scene.traverse((o) => {
  if (!o.isLight) return;
  const at = o.getWorldPosition(new T.Vector3());
  const L = { name: o.name, type: o.type, intensity: o.intensity, at: at.toArray().map((n) => +n.toFixed(4)), visible: o.visible, castShadow: !!o.castShadow };
  if (o.isSpotLight) {
    const to = o.target.getWorldPosition(new T.Vector3());
    Object.assign(L, { target: to.toArray().map((n) => +n.toFixed(4)), angleDeg: +(o.angle * 180 / Math.PI).toFixed(2), penumbra: o.penumbra, decay: o.decay, distance: o.distance, shadowNear: o.shadow.camera.near, shadowFar: o.shadow.camera.far, shadowMap: o.shadow.mapSize.x });
    sources.push({ name: o.name, at, light: o, to });
  }
  out.lights.push(L);
});
const wide = sources.find((s) => s.name === "world.light.lamp-wide");
if (wide) sources.push({ name: "wide-read-from-the-bulb", at: wide.at.clone().sub(new T.Vector3(0, I.places?.upM ?? 0.5, 0)), light: wide.light, to: wide.to, fromBulb: true });
const ray = new T.Raycaster();
ray.camera = I.camera;
const things = [];
I.scene.traverse((o) => { if (o.isMesh && o.visible) things.push(o); });
const nameOf = (h) => `${h.object.name}|${(Array.isArray(h.object.material) ? h.object.material[h.face?.materialIndex ?? 0] : h.object.material)?.name ?? ""}`;
const cast = (from, to, skipNear = 0) => {
  const d = to.clone().sub(from); const far = d.length(); d.normalize();
  ray.set(from, d); ray.near = skipNear; ray.far = far - 1e-5;
  const hits = ray.intersectObjects(things, false);
  return hits.slice(0, 3).map((h) => ({ what: nameOf(h), m: +h.distance.toFixed(4), short: +(far - h.distance).toFixed(4) }));
};
for (const side of ["L", "R"]) {
  const node = I.scene.getObjectByName(`eyeball_${side}`);
  if (!node) { out.eyes[side] = "no node"; continue; }
  const centre = node.getWorldPosition(new T.Vector3());
  const scale = node.getWorldScale(new T.Vector3());
  const r = 0.021999 * scale.x;
  const fwd = new T.Vector3(0, 0, 1).transformDirection(node.matrixWorld);
  const up = new T.Vector3(0, 1, 0).transformDirection(node.matrixWorld);
  const right = new T.Vector3(1, 0, 0).transformDirection(node.matrixWorld);
  const mats = [];
  node.traverse((o) => { if (o.isMesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) mats.push({ mesh: o.name, name: m.name, type: m.type, roughness: m.roughness, metalness: m.metalness, clearcoat: m.clearcoat, defines: m.defines, side: m.side, receiveShadow: o.receiveShadow, castShadow: o.castShadow, hasNormals: !!o.geometry.attributes.normal, envMapIntensity: m.envMapIntensity, specularIntensity: m.specularIntensity, visible: o.visible }); });
  const E = { centre: centre.toArray().map((n) => +n.toFixed(4)), radiusM: +r.toFixed(5), scale: scale.toArray(), forward: fwd.toArray().map((n) => +n.toFixed(4)), up: up.toArray().map((n) => +n.toFixed(4)), px: b.px(centre.x, centre.y, centre.z), mats, points: [] };
  const toCam = C.clone().sub(centre).normalize();
  E.cameraFromForwardDeg = +(Math.acos(Math.max(-1, Math.min(1, toCam.dot(fwd)))) * 180 / Math.PI).toFixed(2);
  E.frontPx = (() => { const p = centre.clone().addScaledVector(fwd, r); return b.px(p.x, p.y, p.z); })();
  // What of the ball the camera sees: up and down along the ball through the point that faces the camera, and across.
  const seen = (dir) => {
    const row = [];
    for (let mm = -14; mm <= 14.01; mm += 0.5) {
      // a point on the ball whose place, seen from the camera, is mm along dir from the ball's middle
      const off = dir.clone().multiplyScalar(mm / 1000);
      const h = Math.sqrt(Math.max(0, r * r - off.lengthSq()));
      const P = centre.clone().add(off).addScaledVector(toCam, h);
      const hit = cast(C, P)[0];
      row.push([mm, hit ? hit.what.replace(/\|.*/, "") + ":" + (hit.short * 1000).toFixed(1) : "open"]);
    }
    return row;
  };
  const camUp = new T.Vector3(0, 1, 0).applyQuaternion(I.camera.getWorldQuaternion(new T.Quaternion()));
  const camRight = new T.Vector3(1, 0, 0).applyQuaternion(I.camera.getWorldQuaternion(new T.Quaternion()));
  E.seenUpDown = seen(camUp);
  E.seenAcross = seen(camRight);
  for (const s of sources) {
    let P = centre.clone().addScaledVector(toCam, r); let n = toCam.clone();
    for (let i = 0; i < 40; i++) { n = C.clone().sub(P).normalize().add(s.at.clone().sub(P).normalize()).normalize(); P = centre.clone().addScaledVector(n, r); }
    const rel = P.clone().sub(centre);
    const lightDir = s.to.clone().sub(s.light.getWorldPosition(new T.Vector3())).normalize();
    const fromLight = P.clone().sub(s.light.getWorldPosition(new T.Vector3())).normalize();
    const coneDeg = Math.acos(Math.max(-1, Math.min(1, lightDir.dot(fromLight)))) * 180 / Math.PI;
    const coneCos = Math.cos(s.light.angle), penCos = Math.cos(s.light.angle * (1 - s.light.penumbra));
    const x = Math.max(0, Math.min(1, (Math.cos(coneDeg * Math.PI / 180) - coneCos) / (penCos - coneCos)));
    const pt = {
      light: s.name, lightAt: s.at.toArray().map((v) => +v.toFixed(4)),
      point: P.toArray().map((v) => +v.toFixed(4)), px: b.px(P.x, P.y, P.z).map((v) => +v.toFixed(1)),
      onBallMm: { up: +(rel.dot(camUp) * 1000).toFixed(2), right: +(rel.dot(camRight) * 1000).toFixed(2) },
      normalFromForwardDeg: +(Math.acos(Math.max(-1, Math.min(1, n.dot(fwd)))) * 180 / Math.PI).toFixed(2),
      lightAboveLevelDeg: +(Math.asin((s.at.y - P.y) / s.at.distanceTo(P)) * 180 / Math.PI).toFixed(2),
      metresToLight: +s.at.distanceTo(P).toFixed(4),
      offConeAxisDeg: +coneDeg.toFixed(2), coneShare: +(x * x * (3 - 2 * x)).toFixed(4),
      betweenCameraAndPoint: cast(C, P),
      betweenPointAndLight: cast(P.clone().addScaledVector(n, 1e-4), s.at),
      betweenPointAndWideAsPlaced: s.fromBulb ? cast(P.clone().addScaledVector(n, 1e-4), s.light.getWorldPosition(new T.Vector3())) : undefined,
    };
    E.points.push(pt);
  }
  out.eyes[side] = E;
}
return out;
