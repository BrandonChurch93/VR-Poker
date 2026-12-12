115a\
          const c241L = []; root.traverse((o) => { if (o.isLight && o.shadow) c241L.push(o); });\
          const c241W = (o) => { const v = new T.Vector3(); o.getWorldPosition(v); return [+v.x.toFixed(3), +v.y.toFixed(3), +v.z.toFixed(3)]; };\
          const c241D = (o) => [o.type, o.name || "", o.parent ? (o.parent.name || o.parent.type) : "", o.castShadow, o.shadow.intensity, +o.intensity.toFixed(3), c241W(o)];\
          win.__c241 = { mount: c241W(mount), all: c241L.map(c241D), pics: [] };\
          for (const o of c241L.filter((q) => q.castShadow)) {\
            const was = o.shadow.intensity;\
            o.shadow.intensity = 0;\
            const data = await pixels(api.still("eyes"));\
            win.__c241.pics.push({ index: c241L.indexOf(o), was, after: c241L.map((q) => [q.castShadow, q.shadow.intensity]), data });\
            o.shadow.intensity = was;\
          }\
          win.__c241.end = c241L.map((q) => [q.castShadow, q.shadow.intensity]);
260s#return { c218: {#return { c241: { mount: win.__c241.mount, all: win.__c241.all, end: win.__c241.end, pics: win.__c241.pics.map((p) => { const keep = lit; lit = p.data; const patches = corners.map((c) => { const cx = Math.round(c.x), cy = Math.round(c.y), X0 = Math.max(0, cx - 45), X1 = Math.min(a.W - 1, cx + 45), Y0 = Math.max(0, cy - 30), Y1 = Math.min(a.H - 1, cy + 30); const L = []; for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) L.push(Math.round(lum(x, y) * 10)); return { X0, X1, Y0, Y1, L }; }); lit = keep; return { index: p.index, was: p.was, after: p.after, patches }; }) }, c218: {#
