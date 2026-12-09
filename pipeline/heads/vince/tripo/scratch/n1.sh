cd /tmp/vh/join
node src/world/bench/holes.mjs --tier rough --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out /tmp/vh/n_rough0 --faces "$(cat /tmp/vh/holes_rl.json)" > /tmp/vh/n_rough0.log 2>&1
node src/world/bench/holes.mjs --tier film --normals 1 --place 0,1.2,0.9 --aim -0.83,1.285,0.0 --fov 16.67 --name seat3x --out /tmp/vh/n_film --faces "$(cat /tmp/vh/holes_rl.json)" > /tmp/vh/n_film.log 2>&1
node src/world/bench/holes.mjs --tier film --twosided 746,654 --out /tmp/vh/hf8 --faces "$(cat /tmp/vh/holes_rest.json)" --only xminus30_yplus15_zforward35 > /tmp/vh/hf8.log 2>&1
