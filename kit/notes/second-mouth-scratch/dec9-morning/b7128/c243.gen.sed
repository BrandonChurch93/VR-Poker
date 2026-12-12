78a\
        const c243L = []; root.traverse((o) => { if (o.isLight && o.shadow) c243L.push(o); });\
        const c243W = (o) => { const v = new T.Vector3(); o.getWorldPosition(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };\
        const c243M = c243W(mount);\
        const c243R = (o) => { const p = c243W(o); return Math.hypot(p[0] - c243M[0], p[1] - c243M[1], p[2] - c243M[2]); };\
        const c243D = (o) => [o.type, o.name || "", o.parent ? (o.parent.name || o.parent.type) : "", o.castShadow, o.shadow.intensity, +o.intensity.toFixed(3), c243W(o)];\
        const c243C = c243L.filter((q) => q.castShadow);\
        const c243A = c243C.filter((q) => q.isSpotLight && c243W(q)[1] > c243M[1]);\
        const c243P = (c243A.length ? c243A : c243C).slice().sort((p, q) => c243R(p) - c243R(q))[0];\
        if (!c243P) throw new Error("no light that casts");\
        const c243B = c243L.map(c243D);\
        const c243was = c243P.shadow.intensity;\
        c243P.shadow.intensity = 0;
115a\
          win.__c243 = { mount: c243M, pick: c243L.indexOf(c243P), above: c243A.length > 0, was: c243was, before: c243B, after: c243L.map((q) => [q.castShadow, q.shadow.intensity]) };
260s/return { c218: {/return { c243: win.__c243, c218: {/
