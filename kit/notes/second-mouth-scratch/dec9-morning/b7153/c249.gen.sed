s/const c243P = .*$/const c243P = mount.getObjectByName("head"); const c249M = []; mount.traverse((o) => { if (o.isMesh) c249M.push(o); }); const c249B = c249M.map((o) => [o.name, o.castShadow, o.receiveShadow]);/
s/if (!c243P) throw new Error("no light that casts");/if (!c243P || !c243P.isMesh) throw new Error("no draw of that name under the mount");/
s/const c243was = c243P.shadow.intensity;/const c243was = c243P.castShadow;/
s/c243P.shadow.intensity = 0;/c243P.castShadow = false;/
s/pick: c243L.indexOf(c243P), above: c243A.length > 0, was: c243was,/pick: -1, above: c243A.length > 0, was: c243was, draw: c243P.name, drawsBefore: c249B, drawsAfter: c249M.map((o) => [o.name, o.castShadow, o.receiveShadow]),/
