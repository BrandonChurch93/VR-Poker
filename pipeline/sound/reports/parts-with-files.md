# The sound rows of parts/PARTS.json and their own files on this branch

MADE BY A TOOL: `node pipeline/sound/partslist.mjs --write`. It reads `parts/PARTS.json` (unit `sound`) and `public/audio/manifest.json` and looks for every file on the disk. No call is made. "Own file" means: the manifest names the row and every file of every piece is there in both sets. It says nothing of how a file sounds.

Rows: 783. Marked stand-in in parts/PARTS.json: 783. With their own file here: 760. Without: 23.

| group | rows | own file | none |
|---|---|---|---|
| sound | 132 | 131 | 1 |
| music | 5 | 5 | 0 |
| voice | 645 | 624 | 21 |
| mix | 1 | 0 | 1 |

## Rows with their own file

| part | pieces | files (first set; the second set holds the same names with its own extension) |
|---|---|---|
| sound.bed.room_tone | 1 | public/audio/opus/sfx/bed.room_tone.ogg |
| sound.bed.fan_motor | 1 | public/audio/opus/sfx/bed.fan_motor.ogg |
| sound.fan.tick | 3 | public/audio/opus/sfx/fan.tick.1.ogg public/audio/opus/sfx/fan.tick.2.ogg public/audio/opus/sfx/fan.tick.3.ogg |
| sound.bed.neon | 1 | public/audio/opus/sfx/bed.neon.ogg |
| sound.neon.flicker | 2 | public/audio/opus/sfx/neon.flicker.1.ogg public/audio/opus/sfx/neon.flicker.2.ogg |
| sound.bed.street | 1 | public/audio/opus/sfx/bed.street.ogg |
| sound.street.car_pass | 2 | public/audio/opus/sfx/street.car_pass.1.ogg public/audio/opus/sfx/street.car_pass.2.ogg |
| sound.street.horn_far | 1 | public/audio/opus/sfx/street.horn_far.ogg |
| sound.street.siren_pass | 1 | public/audio/opus/sfx/street.siren_pass.ogg |
| sound.bed.radio_static | 1 | public/audio/opus/sfx/bed.radio_static.ogg |
| sound.cards.riffle | 2 | public/audio/opus/sfx/cards.riffle.1.ogg public/audio/opus/sfx/cards.riffle.2.ogg |
| sound.cards.overhand | 1 | public/audio/opus/sfx/cards.overhand.ogg |
| sound.cards.deal | 5 | public/audio/opus/sfx/cards.deal.1.ogg public/audio/opus/sfx/cards.deal.2.ogg public/audio/opus/sfx/cards.deal.3.ogg public/audio/opus/sfx/cards.deal.4.ogg public/audio/opus/sfx/cards.deal.5.ogg |
| sound.cards.toss | 3 | public/audio/opus/sfx/cards.toss.1.ogg public/audio/opus/sfx/cards.toss.2.ogg public/audio/opus/sfx/cards.toss.3.ogg |
| sound.cards.flip | 4 | public/audio/opus/sfx/cards.flip.1.ogg public/audio/opus/sfx/cards.flip.2.ogg public/audio/opus/sfx/cards.flip.3.ogg public/audio/opus/sfx/cards.flip.4.ogg |
| sound.cards.pickup | 3 | public/audio/opus/sfx/cards.pickup.1.ogg public/audio/opus/sfx/cards.pickup.2.ogg public/audio/opus/sfx/cards.pickup.3.ogg |
| sound.cards.slide | 4 | public/audio/opus/sfx/cards.slide.1.ogg public/audio/opus/sfx/cards.slide.2.ogg public/audio/opus/sfx/cards.slide.3.ogg public/audio/opus/sfx/cards.slide.4.ogg |
| sound.cards.floor | 1 | public/audio/opus/sfx/cards.floor.ogg |
| sound.money.push | 4 | public/audio/opus/sfx/money.push.1.ogg public/audio/opus/sfx/money.push.2.ogg public/audio/opus/sfx/money.push.3.ogg public/audio/opus/sfx/money.push.4.ogg |
| sound.money.drop | 4 | public/audio/opus/sfx/money.drop.1.ogg public/audio/opus/sfx/money.drop.2.ogg public/audio/opus/sfx/money.drop.3.ogg public/audio/opus/sfx/money.drop.4.ogg |
| sound.money.rake | 2 | public/audio/opus/sfx/money.rake.1.ogg public/audio/opus/sfx/money.rake.2.ogg |
| sound.money.roll | 3 | public/audio/opus/sfx/money.roll.1.ogg public/audio/opus/sfx/money.roll.2.ogg public/audio/opus/sfx/money.roll.3.ogg |
| sound.money.handle | 3 | public/audio/opus/sfx/money.handle.1.ogg public/audio/opus/sfx/money.handle.2.ogg public/audio/opus/sfx/money.handle.3.ogg |
| sound.money.jacket | 2 | public/audio/opus/sfx/money.jacket.1.ogg public/audio/opus/sfx/money.jacket.2.ogg |
| sound.table.knock | 4 | public/audio/opus/sfx/table.knock.1.ogg public/audio/opus/sfx/table.knock.2.ogg public/audio/opus/sfx/table.knock.3.ogg public/audio/opus/sfx/table.knock.4.ogg |
| sound.keys.drop | 2 | public/audio/opus/sfx/keys.drop.1.ogg public/audio/opus/sfx/keys.drop.2.ogg |
| sound.keys.handle | 2 | public/audio/opus/sfx/keys.handle.1.ogg public/audio/opus/sfx/keys.handle.2.ogg |
| sound.table.slap | 3 | public/audio/opus/sfx/table.slap.1.ogg public/audio/opus/sfx/table.slap.2.ogg public/audio/opus/sfx/table.slap.3.ogg |
| sound.card.ranking | 2 | public/audio/opus/sfx/card.ranking.1.ogg public/audio/opus/sfx/card.ranking.2.ogg |
| sound.glass.down_felt | 4 | public/audio/opus/sfx/glass.down_felt.1.ogg public/audio/opus/sfx/glass.down_felt.2.ogg public/audio/opus/sfx/glass.down_felt.3.ogg public/audio/opus/sfx/glass.down_felt.4.ogg |
| sound.glass.down_wood | 3 | public/audio/opus/sfx/glass.down_wood.1.ogg public/audio/opus/sfx/glass.down_wood.2.ogg public/audio/opus/sfx/glass.down_wood.3.ogg |
| sound.glass.clink | 3 | public/audio/opus/sfx/glass.clink.1.ogg public/audio/opus/sfx/glass.clink.2.ogg public/audio/opus/sfx/glass.clink.3.ogg |
| sound.pour.short | 2 | public/audio/opus/sfx/pour.short.1.ogg public/audio/opus/sfx/pour.short.2.ogg |
| sound.pour.stream | 1 | public/audio/opus/sfx/pour.stream.ogg |
| sound.pour.glug | 4 | public/audio/opus/sfx/pour.glug.1.ogg public/audio/opus/sfx/pour.glug.2.ogg public/audio/opus/sfx/pour.glug.3.ogg public/audio/opus/sfx/pour.glug.4.ogg |
| sound.pour.end | 2 | public/audio/opus/sfx/pour.end.1.ogg public/audio/opus/sfx/pour.end.2.ogg |
| sound.pour.overflow | 1 | public/audio/opus/sfx/pour.overflow.ogg |
| sound.glass.tip | 2 | public/audio/opus/sfx/glass.tip.1.ogg public/audio/opus/sfx/glass.tip.2.ogg |
| sound.bottle.down | 3 | public/audio/opus/sfx/bottle.down.1.ogg public/audio/opus/sfx/bottle.down.2.ogg public/audio/opus/sfx/bottle.down.3.ogg |
| sound.beer.cap | 1 | public/audio/opus/sfx/beer.cap.1.ogg |
| sound.beer.crate | 2 | public/audio/opus/sfx/beer.crate.1.ogg public/audio/opus/sfx/beer.crate.2.ogg |
| sound.beer.down | 3 | public/audio/opus/sfx/beer.down.1.ogg public/audio/opus/sfx/beer.down.2.ogg public/audio/opus/sfx/beer.down.3.ogg |
| sound.bottle.smash | 2 | public/audio/opus/sfx/bottle.smash.1.ogg public/audio/opus/sfx/bottle.smash.2.ogg |
| sound.glass.smash | 2 | public/audio/opus/sfx/glass.smash.1.ogg public/audio/opus/sfx/glass.smash.2.ogg |
| sound.beer.smash | 1 | public/audio/opus/sfx/beer.smash.ogg |
| sound.glass.bounce | 2 | public/audio/opus/sfx/glass.bounce.1.ogg public/audio/opus/sfx/glass.bounce.2.ogg |
| sound.liquid.thrown | 2 | public/audio/opus/sfx/liquid.thrown.1.ogg public/audio/opus/sfx/liquid.thrown.2.ogg |
| sound.liquid.poured | 1 | public/audio/opus/sfx/liquid.poured.ogg |
| sound.lighter.open | 3 | public/audio/opus/sfx/lighter.open.1.ogg public/audio/opus/sfx/lighter.open.2.ogg public/audio/opus/sfx/lighter.open.3.ogg |
| sound.lighter.strike | 3 | public/audio/opus/sfx/lighter.strike.1.ogg public/audio/opus/sfx/lighter.strike.2.ogg public/audio/opus/sfx/lighter.strike.3.ogg |
| sound.lighter.miss | 2 | public/audio/opus/sfx/lighter.miss.1.ogg public/audio/opus/sfx/lighter.miss.2.ogg |
| sound.lighter.flame | 1 | public/audio/opus/sfx/lighter.flame.ogg |
| sound.lighter.close | 3 | public/audio/opus/sfx/lighter.close.1.ogg public/audio/opus/sfx/lighter.close.2.ogg public/audio/opus/sfx/lighter.close.3.ogg |
| sound.cigar.draw | 3 | public/audio/opus/sfx/cigar.draw.1.ogg public/audio/opus/sfx/cigar.draw.2.ogg public/audio/opus/sfx/cigar.draw.3.ogg |
| sound.cigar.ash | 3 | public/audio/opus/sfx/cigar.ash.1.ogg public/audio/opus/sfx/cigar.ash.2.ogg public/audio/opus/sfx/cigar.ash.3.ogg |
| sound.cigar.cut | 2 | public/audio/opus/sfx/cigar.cut.1.ogg public/audio/opus/sfx/cigar.cut.2.ogg |
| sound.cigar.light | 1 | public/audio/opus/sfx/cigar.light.ogg |
| sound.peanut.crack | 4 | public/audio/opus/sfx/peanut.crack.1.ogg public/audio/opus/sfx/peanut.crack.2.ogg public/audio/opus/sfx/peanut.crack.3.ogg public/audio/opus/sfx/peanut.crack.4.ogg |
| sound.peanut.bowl | 3 | public/audio/opus/sfx/peanut.bowl.1.ogg public/audio/opus/sfx/peanut.bowl.2.ogg public/audio/opus/sfx/peanut.bowl.3.ogg |
| sound.peanut.crunch | 3 | public/audio/opus/sfx/peanut.crunch.1.ogg public/audio/opus/sfx/peanut.crunch.2.ogg public/audio/opus/sfx/peanut.crunch.3.ogg |
| sound.peanut.head | 3 | public/audio/opus/sfx/peanut.head.1.ogg public/audio/opus/sfx/peanut.head.2.ogg public/audio/opus/sfx/peanut.head.3.ogg |
| sound.peanut.leather | 3 | public/audio/opus/sfx/peanut.leather.1.ogg public/audio/opus/sfx/peanut.leather.2.ogg public/audio/opus/sfx/peanut.leather.3.ogg |
| sound.peanut.plop | 2 | public/audio/opus/sfx/peanut.plop.1.ogg public/audio/opus/sfx/peanut.plop.2.ogg |
| sound.peanut.ashtray | 2 | public/audio/opus/sfx/peanut.ashtray.1.ogg public/audio/opus/sfx/peanut.ashtray.2.ogg |
| sound.peanut.land | 3 | public/audio/opus/sfx/peanut.land.1.ogg public/audio/opus/sfx/peanut.land.2.ogg public/audio/opus/sfx/peanut.land.3.ogg |
| sound.dice.roll | 3 | public/audio/opus/sfx/dice.roll.1.ogg public/audio/opus/sfx/dice.roll.2.ogg public/audio/opus/sfx/dice.roll.3.ogg |
| sound.dice.shake | 2 | public/audio/opus/sfx/dice.shake.1.ogg public/audio/opus/sfx/dice.shake.2.ogg |
| sound.dice.floor | 2 | public/audio/opus/sfx/dice.floor.1.ogg public/audio/opus/sfx/dice.floor.2.ogg |
| sound.lamp.chain | 3 | public/audio/opus/sfx/lamp.chain.1.ogg public/audio/opus/sfx/lamp.chain.2.ogg public/audio/opus/sfx/lamp.chain.3.ogg |
| sound.lamp.swing | 1 | public/audio/opus/sfx/lamp.swing.ogg |
| sound.watch.button | 3 | public/audio/opus/sfx/watch.button.1.ogg public/audio/opus/sfx/watch.button.2.ogg public/audio/opus/sfx/watch.button.3.ogg |
| sound.chair.creak | 4 | public/audio/opus/sfx/chair.creak.1.ogg public/audio/opus/sfx/chair.creak.2.ogg public/audio/opus/sfx/chair.creak.3.ogg public/audio/opus/sfx/chair.creak.4.ogg |
| sound.chair.scrape | 2 | public/audio/opus/sfx/chair.scrape.1.ogg public/audio/opus/sfx/chair.scrape.2.ogg |
| sound.cloth.leather | 4 | public/audio/opus/sfx/cloth.leather.1.ogg public/audio/opus/sfx/cloth.leather.2.ogg public/audio/opus/sfx/cloth.leather.3.ogg public/audio/opus/sfx/cloth.leather.4.ogg |
| sound.cloth.wool | 4 | public/audio/opus/sfx/cloth.wool.1.ogg public/audio/opus/sfx/cloth.wool.2.ogg public/audio/opus/sfx/cloth.wool.3.ogg public/audio/opus/sfx/cloth.wool.4.ogg |
| sound.cloth.satin | 4 | public/audio/opus/sfx/cloth.satin.1.ogg public/audio/opus/sfx/cloth.satin.2.ogg public/audio/opus/sfx/cloth.satin.3.ogg public/audio/opus/sfx/cloth.satin.4.ogg |
| sound.beads.click | 4 | public/audio/opus/sfx/beads.click.1.ogg public/audio/opus/sfx/beads.click.2.ogg public/audio/opus/sfx/beads.click.3.ogg public/audio/opus/sfx/beads.click.4.ogg |
| sound.felt.brush | 3 | public/audio/opus/sfx/felt.brush.1.ogg public/audio/opus/sfx/felt.brush.2.ogg public/audio/opus/sfx/felt.brush.3.ogg |
| sound.drop.felt | 3 | public/audio/opus/sfx/drop.felt.1.ogg public/audio/opus/sfx/drop.felt.2.ogg public/audio/opus/sfx/drop.felt.3.ogg |
| sound.drop.metal_floor | 3 | public/audio/opus/sfx/drop.metal_floor.1.ogg public/audio/opus/sfx/drop.metal_floor.2.ogg public/audio/opus/sfx/drop.metal_floor.3.ogg |
| sound.drop.plastic_floor | 2 | public/audio/opus/sfx/drop.plastic_floor.1.ogg public/audio/opus/sfx/drop.plastic_floor.2.ogg |
| sound.drop.wall | 3 | public/audio/opus/sfx/drop.wall.1.ogg public/audio/opus/sfx/drop.wall.2.ogg public/audio/opus/sfx/drop.wall.3.ogg |
| sound.hit.slap | 3 | public/audio/opus/sfx/hit.slap.1.ogg public/audio/opus/sfx/hit.slap.2.ogg public/audio/opus/sfx/hit.slap.3.ogg |
| sound.hit.pat | 3 | public/audio/opus/sfx/hit.pat.1.ogg public/audio/opus/sfx/hit.pat.2.ogg public/audio/opus/sfx/hit.pat.3.ogg |
| sound.hit.head_pat | 3 | public/audio/opus/sfx/hit.head_pat.1.ogg public/audio/opus/sfx/hit.head_pat.2.ogg public/audio/opus/sfx/hit.head_pat.3.ogg |
| sound.hit.body | 3 | public/audio/opus/sfx/hit.body.1.ogg public/audio/opus/sfx/hit.body.2.ogg public/audio/opus/sfx/hit.body.3.ogg |
| sound.hair.ruffle | 2 | public/audio/opus/sfx/hair.ruffle.1.ogg public/audio/opus/sfx/hair.ruffle.2.ogg |
| sound.catch.palm | 2 | public/audio/opus/sfx/catch.palm.1.ogg public/audio/opus/sfx/catch.palm.2.ogg |
| sound.menu.pick | 2 | public/audio/opus/sfx/menu.pick.1.ogg public/audio/opus/sfx/menu.pick.2.ogg |
| sound.menu.tap | 4 | public/audio/opus/sfx/menu.tap.1.ogg public/audio/opus/sfx/menu.tap.2.ogg public/audio/opus/sfx/menu.tap.3.ogg public/audio/opus/sfx/menu.tap.4.ogg |
| sound.shop.under | 2 | public/audio/opus/sfx/shop.under.1.ogg public/audio/opus/sfx/shop.under.2.ogg |
| sound.shop.slide | 3 | public/audio/opus/sfx/shop.slide.1.ogg public/audio/opus/sfx/shop.slide.2.ogg public/audio/opus/sfx/shop.slide.3.ogg |
| sound.darts.board | 4 | public/audio/opus/sfx/darts.board.1.ogg public/audio/opus/sfx/darts.board.2.ogg public/audio/opus/sfx/darts.board.3.ogg public/audio/opus/sfx/darts.board.4.ogg |
| sound.darts.wall | 3 | public/audio/opus/sfx/darts.wall.1.ogg public/audio/opus/sfx/darts.wall.2.ogg public/audio/opus/sfx/darts.wall.3.ogg |
| sound.darts.bounce | 2 | public/audio/opus/sfx/darts.bounce.1.ogg public/audio/opus/sfx/darts.bounce.2.ogg |
| sound.ball.floor | 4 | public/audio/opus/sfx/ball.floor.1.ogg public/audio/opus/sfx/ball.floor.2.ogg public/audio/opus/sfx/ball.floor.3.ogg public/audio/opus/sfx/ball.floor.4.ogg |
| sound.ball.table | 3 | public/audio/opus/sfx/ball.table.1.ogg public/audio/opus/sfx/ball.table.2.ogg public/audio/opus/sfx/ball.table.3.ogg |
| sound.ball.wall | 3 | public/audio/opus/sfx/ball.wall.1.ogg public/audio/opus/sfx/ball.wall.2.ogg public/audio/opus/sfx/ball.wall.3.ogg |
| sound.ball.head | 2 | public/audio/opus/sfx/ball.head.1.ogg public/audio/opus/sfx/ball.head.2.ogg |
| sound.coins.break | 1 | public/audio/opus/sfx/coins.break.ogg |
| sound.coins.scatter | 2 | public/audio/opus/sfx/coins.scatter.1.ogg public/audio/opus/sfx/coins.scatter.2.ogg |
| sound.coins.single | 3 | public/audio/opus/sfx/coins.single.1.ogg public/audio/opus/sfx/coins.single.2.ogg public/audio/opus/sfx/coins.single.3.ogg |
| sound.camera.shot | 2 | public/audio/opus/sfx/camera.shot.1.ogg public/audio/opus/sfx/camera.shot.2.ogg |
| sound.camera.charge | 1 | public/audio/opus/sfx/camera.charge.ogg |
| sound.camera.print | 2 | public/audio/opus/sfx/camera.print.1.ogg public/audio/opus/sfx/camera.print.2.ogg |
| sound.tape.buttons | 4 | public/audio/opus/sfx/tape.buttons.1.ogg public/audio/opus/sfx/tape.buttons.2.ogg public/audio/opus/sfx/tape.buttons.3.ogg public/audio/opus/sfx/tape.buttons.4.ogg |
| sound.tape.hiss | 1 | public/audio/opus/sfx/tape.hiss.ogg |
| sound.spray.burst | 3 | public/audio/opus/sfx/spray.burst.1.ogg public/audio/opus/sfx/spray.burst.2.ogg public/audio/opus/sfx/spray.burst.3.ogg |
| sound.spray.stream | 1 | public/audio/opus/sfx/spray.stream.ogg |
| sound.spray.shake | 2 | public/audio/opus/sfx/spray.shake.1.ogg public/audio/opus/sfx/spray.shake.2.ogg |
| sound.fire.ball | 2 | public/audio/opus/sfx/fire.ball.1.ogg public/audio/opus/sfx/fire.ball.2.ogg |
| sound.flare.strike | 1 | public/audio/opus/sfx/flare.strike.ogg |
| sound.flare.burn | 1 | public/audio/opus/sfx/flare.burn.ogg |
| sound.crackers.fuse | 1 | public/audio/opus/sfx/crackers.fuse.ogg |
| sound.crackers.string | 2 | public/audio/opus/sfx/crackers.string.1.ogg public/audio/opus/sfx/crackers.string.2.ogg |
| sound.crackers.single | 3 | public/audio/opus/sfx/crackers.single.1.ogg public/audio/opus/sfx/crackers.single.2.ogg public/audio/opus/sfx/crackers.single.3.ogg |
| sound.rocket.launch | 1 | public/audio/opus/sfx/rocket.launch.1.ogg |
| sound.rocket.skitter | 1 | public/audio/opus/sfx/rocket.skitter.ogg |
| sound.ext.pin | 2 | public/audio/opus/sfx/ext.pin.1.ogg public/audio/opus/sfx/ext.pin.2.ogg |
| sound.ext.start | 1 | public/audio/opus/sfx/ext.start.ogg |
| sound.ext.blast | 1 | public/audio/opus/sfx/ext.blast.ogg |
| sound.ext.end | 1 | public/audio/opus/sfx/ext.end.ogg |
| sound.ext.down | 2 | public/audio/opus/sfx/ext.down.1.ogg public/audio/opus/sfx/ext.down.2.ogg |
| sound.clip.on | 1 | public/audio/opus/sfx/clip.on.ogg |
| sound.clip.buzz | 1 | public/audio/opus/sfx/clip.buzz.ogg |
| sound.clip.cut | 1 | public/audio/opus/sfx/clip.cut.ogg |
| sound.clip.off | 1 | public/audio/opus/sfx/clip.off.ogg |
| sound.tonic.open | 2 | public/audio/opus/sfx/tonic.open.1.ogg public/audio/opus/sfx/tonic.open.2.ogg |
| sound.tonic.splash | 2 | public/audio/opus/sfx/tonic.splash.1.ogg public/audio/opus/sfx/tonic.splash.2.ogg |
| sound.tonic.grow | 2 | public/audio/opus/sfx/tonic.grow.1.ogg public/audio/opus/sfx/tonic.grow.2.ogg |
| sound.drop.can_floor | 2 | public/audio/opus/sfx/drop.can_floor.1.ogg public/audio/opus/sfx/drop.can_floor.2.ogg |
| sound.radio.last_kiss_goodnight | 1 | public/audio/opus/music/radio.last_kiss_goodnight.ogg |
| sound.radio.in_your_arms | 1 | public/audio/opus/music/radio.in_your_arms.ogg |
| sound.radio.apero_hour | 1 | public/audio/opus/music/radio.apero_hour.ogg |
| sound.radio.niles_blues | 1 | public/audio/opus/music/radio.niles_blues.ogg |
| sound.tape.donnie | 1 | public/audio/opus/music/tape.donnie.ogg |
| sound.voice.A1.01 | 1 | public/audio/opus/voice/A1.01.ogg |
| sound.voice.A1.02 | 1 | public/audio/opus/voice/A1.02.ogg |
| sound.voice.A1.06 | 1 | public/audio/opus/voice/A1.06.ogg |
| sound.voice.A1.10 | 1 | public/audio/opus/voice/A1.10.ogg |
| sound.voice.A1.11 | 1 | public/audio/opus/voice/A1.11.ogg |
| sound.voice.A2.01 | 1 | public/audio/opus/voice/A2.01.ogg |
| sound.voice.A2.03 | 1 | public/audio/opus/voice/A2.03.ogg |
| sound.voice.A2.07 | 1 | public/audio/opus/voice/A2.07.ogg |
| sound.voice.A3.01 | 1 | public/audio/opus/voice/A3.01.ogg |
| sound.voice.A3.02 | 1 | public/audio/opus/voice/A3.02.ogg |
| sound.voice.A3.07 | 1 | public/audio/opus/voice/A3.07.ogg |
| sound.voice.A3.10 | 1 | public/audio/opus/voice/A3.10.ogg |
| sound.voice.A3.13 | 1 | public/audio/opus/voice/A3.13.ogg |
| sound.voice.A3.16 | 1 | public/audio/opus/voice/A3.16.ogg |
| sound.voice.A3.19 | 1 | public/audio/opus/voice/A3.19.ogg |
| sound.voice.A4.03 | 1 | public/audio/opus/voice/A4.03.ogg |
| sound.voice.A4.07 | 1 | public/audio/opus/voice/A4.07.ogg |
| sound.voice.A4.09 | 1 | public/audio/opus/voice/A4.09.ogg |
| sound.voice.A5.01 | 1 | public/audio/opus/voice/A5.01.ogg |
| sound.voice.A5.05 | 1 | public/audio/opus/voice/A5.05.ogg |
| sound.voice.A5.07 | 1 | public/audio/opus/voice/A5.07.ogg |
| sound.voice.A5.08 | 1 | public/audio/opus/voice/A5.08.ogg |
| sound.voice.A5.09 | 1 | public/audio/opus/voice/A5.09.ogg |
| sound.voice.A5.11 | 1 | public/audio/opus/voice/A5.11.ogg |
| sound.voice.A5.13 | 1 | public/audio/opus/voice/A5.13.ogg |
| sound.voice.A5.14 | 1 | public/audio/opus/voice/A5.14.ogg |
| sound.voice.A5.15 | 1 | public/audio/opus/voice/A5.15.ogg |
| sound.voice.A5.16 | 1 | public/audio/opus/voice/A5.16.ogg |
| sound.voice.A5.18 | 1 | public/audio/opus/voice/A5.18.ogg |
| sound.voice.A5.20 | 1 | public/audio/opus/voice/A5.20.ogg |
| sound.voice.A5.21 | 1 | public/audio/opus/voice/A5.21.ogg |
| sound.voice.A5.22 | 1 | public/audio/opus/voice/A5.22.ogg |
| sound.voice.A5.24 | 1 | public/audio/opus/voice/A5.24.ogg |
| sound.voice.A5.26 | 1 | public/audio/opus/voice/A5.26.ogg |
| sound.voice.A5.27 | 1 | public/audio/opus/voice/A5.27.ogg |
| sound.voice.A5.28 | 1 | public/audio/opus/voice/A5.28.ogg |
| sound.voice.A5.31 | 1 | public/audio/opus/voice/A5.31.ogg |
| sound.voice.A5.32 | 1 | public/audio/opus/voice/A5.32.ogg |
| sound.voice.A5.33 | 1 | public/audio/opus/voice/A5.33.ogg |
| sound.voice.A6.01 | 1 | public/audio/opus/voice/A6.01.ogg |
| sound.voice.A6.04 | 1 | public/audio/opus/voice/A6.04.ogg |
| sound.voice.A6.05 | 1 | public/audio/opus/voice/A6.05.ogg |
| sound.voice.A6.07 | 1 | public/audio/opus/voice/A6.07.ogg |
| sound.voice.A6.08 | 1 | public/audio/opus/voice/A6.08.ogg |
| sound.voice.A6.11 | 1 | public/audio/opus/voice/A6.11.ogg |
| sound.voice.A6.12 | 1 | public/audio/opus/voice/A6.12.ogg |
| sound.voice.A6.15 | 1 | public/audio/opus/voice/A6.15.ogg |
| sound.voice.A6.16 | 1 | public/audio/opus/voice/A6.16.ogg |
| sound.voice.A6.18 | 1 | public/audio/opus/voice/A6.18.ogg |
| sound.voice.A6.22 | 1 | public/audio/opus/voice/A6.22.ogg |
| sound.voice.A6.23 | 1 | public/audio/opus/voice/A6.23.ogg |
| sound.voice.A6.27 | 1 | public/audio/opus/voice/A6.27.ogg |
| sound.voice.A6.29 | 1 | public/audio/opus/voice/A6.29.ogg |
| sound.voice.A6.33 | 1 | public/audio/opus/voice/A6.33.ogg |
| sound.voice.A6.34 | 1 | public/audio/opus/voice/A6.34.ogg |
| sound.voice.A6.38 | 1 | public/audio/opus/voice/A6.38.ogg |
| sound.voice.A6.39 | 1 | public/audio/opus/voice/A6.39.ogg |
| sound.voice.A6.43 | 1 | public/audio/opus/voice/A6.43.ogg |
| sound.voice.A6.45 | 1 | public/audio/opus/voice/A6.45.ogg |
| sound.voice.A6.48 | 1 | public/audio/opus/voice/A6.48.ogg |
| sound.voice.A6.50 | 1 | public/audio/opus/voice/A6.50.ogg |
| sound.voice.A6.53 | 1 | public/audio/opus/voice/A6.53.ogg |
| sound.voice.A6.54 | 1 | public/audio/opus/voice/A6.54.ogg |
| sound.voice.A6.56 | 1 | public/audio/opus/voice/A6.56.ogg |
| sound.voice.A6.58 | 1 | public/audio/opus/voice/A6.58.ogg |
| sound.voice.A6.60 | 1 | public/audio/opus/voice/A6.60.ogg |
| sound.voice.A6.63 | 1 | public/audio/opus/voice/A6.63.ogg |
| sound.voice.A6.64 | 1 | public/audio/opus/voice/A6.64.ogg |
| sound.voice.A6.66 | 1 | public/audio/opus/voice/A6.66.ogg |
| sound.voice.A6.70 | 1 | public/audio/opus/voice/A6.70.ogg |
| sound.voice.A6.73 | 1 | public/audio/opus/voice/A6.73.ogg |
| sound.voice.A6.76 | 1 | public/audio/opus/voice/A6.76.ogg |
| sound.voice.A6.79 | 1 | public/audio/opus/voice/A6.79.ogg |
| sound.voice.A6.82 | 1 | public/audio/opus/voice/A6.82.ogg |
| sound.voice.A7.01 | 1 | public/audio/opus/voice/A7.01.ogg |
| sound.voice.A7.05 | 1 | public/audio/opus/voice/A7.05.ogg |
| sound.voice.A7.06 | 1 | public/audio/opus/voice/A7.06.ogg |
| sound.voice.A7.07 | 1 | public/audio/opus/voice/A7.07.ogg |
| sound.voice.A7.08 | 1 | public/audio/opus/voice/A7.08.ogg |
| sound.voice.A7.09 | 1 | public/audio/opus/voice/A7.09.ogg |
| sound.voice.A7.10 | 1 | public/audio/opus/voice/A7.10.ogg |
| sound.voice.A7.11 | 1 | public/audio/opus/voice/A7.11.ogg |
| sound.voice.A7.12 | 1 | public/audio/opus/voice/A7.12.ogg |
| sound.voice.A7.13 | 1 | public/audio/opus/voice/A7.13.ogg |
| sound.voice.A7.14 | 1 | public/audio/opus/voice/A7.14.ogg |
| sound.voice.A7.19 | 1 | public/audio/opus/voice/A7.19.ogg |
| sound.voice.A7.21 | 1 | public/audio/opus/voice/A7.21.ogg |
| sound.voice.A8.01 | 1 | public/audio/opus/voice/A8.01.ogg |
| sound.voice.A8.03 | 1 | public/audio/opus/voice/A8.03.ogg |
| sound.voice.A8.05 | 1 | public/audio/opus/voice/A8.05.ogg |
| sound.voice.A8.07 | 1 | public/audio/opus/voice/A8.07.ogg |
| sound.voice.A8.09 | 1 | public/audio/opus/voice/A8.09.ogg |
| sound.voice.A8.10 | 1 | public/audio/opus/voice/A8.10.ogg |
| sound.voice.A8.11 | 1 | public/audio/opus/voice/A8.11.ogg |
| sound.voice.A8.12 | 1 | public/audio/opus/voice/A8.12.ogg |
| sound.voice.A8.13 | 1 | public/audio/opus/voice/A8.13.ogg |
| sound.voice.A9.01 | 1 | public/audio/opus/voice/A9.01.ogg |
| sound.voice.A9.03 | 1 | public/audio/opus/voice/A9.03.ogg |
| sound.voice.A9.05 | 1 | public/audio/opus/voice/A9.05.ogg |
| sound.voice.A9.07 | 1 | public/audio/opus/voice/A9.07.ogg |
| sound.voice.A9.09 | 1 | public/audio/opus/voice/A9.09.ogg |
| sound.voice.A9.11 | 1 | public/audio/opus/voice/A9.11.ogg |
| sound.voice.A9.13 | 1 | public/audio/opus/voice/A9.13.ogg |
| sound.voice.A9.16 | 1 | public/audio/opus/voice/A9.16.ogg |
| sound.voice.A9.17 | 1 | public/audio/opus/voice/A9.17.ogg |
| sound.voice.A9.20 | 1 | public/audio/opus/voice/A9.20.ogg |
| sound.voice.A9.22 | 1 | public/audio/opus/voice/A9.22.ogg |
| sound.voice.A9.24 | 1 | public/audio/opus/voice/A9.24.ogg |
| sound.voice.A9.25 | 1 | public/audio/opus/voice/A9.25.ogg |
| sound.voice.A9.26 | 1 | public/audio/opus/voice/A9.26.ogg |
| sound.voice.A9.27 | 1 | public/audio/opus/voice/A9.27.ogg |
| sound.voice.A9.28 | 1 | public/audio/opus/voice/A9.28.ogg |
| sound.voice.A9.29 | 1 | public/audio/opus/voice/A9.29.ogg |
| sound.voice.A9.30 | 1 | public/audio/opus/voice/A9.30.ogg |
| sound.voice.A9.31 | 1 | public/audio/opus/voice/A9.31.ogg |
| sound.voice.A9.32 | 1 | public/audio/opus/voice/A9.32.ogg |
| sound.voice.A9.33 | 1 | public/audio/opus/voice/A9.33.ogg |
| sound.voice.A9.34 | 1 | public/audio/opus/voice/A9.34.ogg |
| sound.voice.A9.35 | 1 | public/audio/opus/voice/A9.35.ogg |
| sound.voice.A9.36 | 1 | public/audio/opus/voice/A9.36.ogg |
| sound.voice.A10.01 | 1 | public/audio/opus/voice/A10.01.ogg |
| sound.voice.A10.06 | 1 | public/audio/opus/voice/A10.06.ogg |
| sound.voice.A10.08 | 1 | public/audio/opus/voice/A10.08.ogg |
| sound.voice.A10.13 | 1 | public/audio/opus/voice/A10.13.ogg |
| sound.voice.A10.18 | 1 | public/audio/opus/voice/A10.18.ogg |
| sound.voice.A10.20 | 1 | public/audio/opus/voice/A10.20.ogg |
| sound.voice.A10.22 | 1 | public/audio/opus/voice/A10.22.ogg |
| sound.voice.A10.22a | 1 | public/audio/opus/voice/A10.22a.ogg |
| sound.voice.A10.23 | 1 | public/audio/opus/voice/A10.23.ogg |
| sound.voice.A10.27 | 1 | public/audio/opus/voice/A10.27.ogg |
| sound.voice.A10.30 | 1 | public/audio/opus/voice/A10.30.ogg |
| sound.voice.A10.34 | 1 | public/audio/opus/voice/A10.34.ogg |
| sound.voice.A10.35 | 1 | public/audio/opus/voice/A10.35.ogg |
| sound.voice.A10.37 | 1 | public/audio/opus/voice/A10.37.ogg |
| sound.voice.A10.38 | 1 | public/audio/opus/voice/A10.38.ogg |
| sound.voice.A10.39 | 1 | public/audio/opus/voice/A10.39.ogg |
| sound.voice.A10.41 | 1 | public/audio/opus/voice/A10.41.ogg |
| sound.voice.A11.01 | 1 | public/audio/opus/voice/A11.01.ogg |
| sound.voice.A11.04 | 1 | public/audio/opus/voice/A11.04.ogg |
| sound.voice.A11.05 | 1 | public/audio/opus/voice/A11.05.ogg |
| sound.voice.A11.07 | 1 | public/audio/opus/voice/A11.07.ogg |
| sound.voice.A11.11 | 1 | public/audio/opus/voice/A11.11.ogg |
| sound.voice.A12.02 | 1 | public/audio/opus/voice/A12.02.ogg |
| sound.voice.A12.04 | 1 | public/audio/opus/voice/A12.04.ogg |
| sound.voice.A12.09 | 1 | public/audio/opus/voice/A12.09.ogg |
| sound.voice.A12.10 | 1 | public/audio/opus/voice/A12.10.ogg |
| sound.voice.A13.01 | 1 | public/audio/opus/voice/A13.01.ogg |
| sound.voice.A13.04 | 1 | public/audio/opus/voice/A13.04.ogg |
| sound.voice.A13.06 | 1 | public/audio/opus/voice/A13.06.ogg |
| sound.voice.A13.08 | 1 | public/audio/opus/voice/A13.08.ogg |
| sound.voice.A13.08a | 1 | public/audio/opus/voice/A13.08a.ogg |
| sound.voice.A13.08b | 1 | public/audio/opus/voice/A13.08b.ogg |
| sound.voice.B1.01 | 1 | public/audio/opus/voice/B1.01.ogg |
| sound.voice.B1.03 | 1 | public/audio/opus/voice/B1.03.ogg |
| sound.voice.B1.04 | 1 | public/audio/opus/voice/B1.04.ogg |
| sound.voice.B1.06 | 1 | public/audio/opus/voice/B1.06.ogg |
| sound.voice.B1.07 | 1 | public/audio/opus/voice/B1.07.ogg |
| sound.voice.B1.09 | 1 | public/audio/opus/voice/B1.09.ogg |
| sound.voice.B1.10 | 1 | public/audio/opus/voice/B1.10.ogg |
| sound.voice.B1.11 | 1 | public/audio/opus/voice/B1.11.ogg |
| sound.voice.B1.13 | 1 | public/audio/opus/voice/B1.13.ogg |
| sound.voice.B1.15 | 1 | public/audio/opus/voice/B1.15.ogg |
| sound.voice.B2.01 | 1 | public/audio/opus/voice/B2.01.ogg |
| sound.voice.B2.02 | 1 | public/audio/opus/voice/B2.02.ogg |
| sound.voice.B2.03 | 1 | public/audio/opus/voice/B2.03.ogg |
| sound.voice.B2.04 | 1 | public/audio/opus/voice/B2.04.ogg |
| sound.voice.B2.12 | 1 | public/audio/opus/voice/B2.12.ogg |
| sound.voice.B2.13 | 1 | public/audio/opus/voice/B2.13.ogg |
| sound.voice.B2.14 | 1 | public/audio/opus/voice/B2.14.ogg |
| sound.voice.B2.15 | 1 | public/audio/opus/voice/B2.15.ogg |
| sound.voice.B3.01 | 1 | public/audio/opus/voice/B3.01.ogg |
| sound.voice.B3.05 | 1 | public/audio/opus/voice/B3.05.ogg |
| sound.voice.B3.07 | 1 | public/audio/opus/voice/B3.07.ogg |
| sound.voice.B3.09 | 1 | public/audio/opus/voice/B3.09.ogg |
| sound.voice.B4.01 | 1 | public/audio/opus/voice/B4.01.ogg |
| sound.voice.B4.04 | 1 | public/audio/opus/voice/B4.04.ogg |
| sound.voice.B4.07 | 1 | public/audio/opus/voice/B4.07.ogg |
| sound.voice.B5.01 | 1 | public/audio/opus/voice/B5.01.ogg |
| sound.voice.B5.02 | 1 | public/audio/opus/voice/B5.02.ogg |
| sound.voice.B5.04 | 1 | public/audio/opus/voice/B5.04.ogg |
| sound.voice.B5.07 | 1 | public/audio/opus/voice/B5.07.ogg |
| sound.voice.B5.09 | 1 | public/audio/opus/voice/B5.09.ogg |
| sound.voice.B6.01 | 1 | public/audio/opus/voice/B6.01.ogg |
| sound.voice.B6.04 | 1 | public/audio/opus/voice/B6.04.ogg |
| sound.voice.B6.06 | 1 | public/audio/opus/voice/B6.06.ogg |
| sound.voice.B6.08 | 1 | public/audio/opus/voice/B6.08.ogg |
| sound.voice.B7.01 | 1 | public/audio/opus/voice/B7.01.ogg |
| sound.voice.B7.02 | 1 | public/audio/opus/voice/B7.02.ogg |
| sound.voice.B7.03 | 1 | public/audio/opus/voice/B7.03.ogg |
| sound.voice.B7.07 | 1 | public/audio/opus/voice/B7.07.ogg |
| sound.voice.B7.11 | 1 | public/audio/opus/voice/B7.11.ogg |
| sound.voice.B7.16 | 1 | public/audio/opus/voice/B7.16.ogg |
| sound.voice.B7.17 | 1 | public/audio/opus/voice/B7.17.ogg |
| sound.voice.B8.01 | 1 | public/audio/opus/voice/B8.01.ogg |
| sound.voice.B8.03 | 1 | public/audio/opus/voice/B8.03.ogg |
| sound.voice.B8.06 | 1 | public/audio/opus/voice/B8.06.ogg |
| sound.voice.B8.10 | 1 | public/audio/opus/voice/B8.10.ogg |
| sound.voice.B8.11 | 1 | public/audio/opus/voice/B8.11.ogg |
| sound.voice.B9.01 | 1 | public/audio/opus/voice/B9.01.ogg |
| sound.voice.B9.04 | 1 | public/audio/opus/voice/B9.04.ogg |
| sound.voice.B9.05 | 1 | public/audio/opus/voice/B9.05.ogg |
| sound.voice.B9.06 | 1 | public/audio/opus/voice/B9.06.ogg |
| sound.voice.B9.07 | 1 | public/audio/opus/voice/B9.07.ogg |
| sound.voice.B9.09 | 1 | public/audio/opus/voice/B9.09.ogg |
| sound.voice.B9.11 | 1 | public/audio/opus/voice/B9.11.ogg |
| sound.voice.B10.01 | 1 | public/audio/opus/voice/B10.01.ogg |
| sound.voice.B11.02 | 1 | public/audio/opus/voice/B11.02.ogg |
| sound.voice.B11.05 | 1 | public/audio/opus/voice/B11.05.ogg |
| sound.voice.B12.04 | 1 | public/audio/opus/voice/B12.04.ogg |
| sound.voice.B12.05 | 1 | public/audio/opus/voice/B12.05.ogg |
| sound.voice.B12.06 | 1 | public/audio/opus/voice/B12.06.ogg |
| sound.voice.B12.07 | 1 | public/audio/opus/voice/B12.07.ogg |
| sound.voice.B12.08 | 1 | public/audio/opus/voice/B12.08.ogg |
| sound.voice.B12.09 | 1 | public/audio/opus/voice/B12.09.ogg |
| sound.voice.B12.10 | 1 | public/audio/opus/voice/B12.10.ogg |
| sound.voice.B12.12 | 1 | public/audio/opus/voice/B12.12.ogg |
| sound.voice.B12.13 | 1 | public/audio/opus/voice/B12.13.ogg |
| sound.voice.B12.14 | 1 | public/audio/opus/voice/B12.14.ogg |
| sound.voice.B12.15 | 1 | public/audio/opus/voice/B12.15.ogg |
| sound.voice.B12.16 | 1 | public/audio/opus/voice/B12.16.ogg |
| sound.voice.B12.17 | 1 | public/audio/opus/voice/B12.17.ogg |
| sound.voice.B12.19 | 1 | public/audio/opus/voice/B12.19.ogg |
| sound.voice.B12.22 | 1 | public/audio/opus/voice/B12.22.ogg |
| sound.voice.B13.01 | 1 | public/audio/opus/voice/B13.01.ogg |
| sound.voice.B13.02 | 1 | public/audio/opus/voice/B13.02.ogg |
| sound.voice.B13.05 | 1 | public/audio/opus/voice/B13.05.ogg |
| sound.voice.B13.06 | 1 | public/audio/opus/voice/B13.06.ogg |
| sound.voice.C1.01 | 1 | public/audio/opus/voice/C1.01.ogg |
| sound.voice.C1.03 | 1 | public/audio/opus/voice/C1.03.ogg |
| sound.voice.C1.07 | 1 | public/audio/opus/voice/C1.07.ogg |
| sound.voice.C2.01 | 1 | public/audio/opus/voice/C2.01.ogg |
| sound.voice.C2.03 | 1 | public/audio/opus/voice/C2.03.ogg |
| sound.voice.C2.04 | 1 | public/audio/opus/voice/C2.04.ogg |
| sound.voice.C2.05 | 1 | public/audio/opus/voice/C2.05.ogg |
| sound.voice.C2.09 | 1 | public/audio/opus/voice/C2.09.ogg |
| sound.voice.C2.10 | 1 | public/audio/opus/voice/C2.10.ogg |
| sound.voice.C2.12 | 1 | public/audio/opus/voice/C2.12.ogg |
| sound.voice.C3.06 | 1 | public/audio/opus/voice/C3.06.ogg |
| sound.voice.C3.07 | 1 | public/audio/opus/voice/C3.07.ogg |
| sound.voice.C3.08 | 1 | public/audio/opus/voice/C3.08.ogg |
| sound.voice.C3.09 | 1 | public/audio/opus/voice/C3.09.ogg |
| sound.voice.C4.03 | 1 | public/audio/opus/voice/C4.03.ogg |
| sound.voice.C4.04 | 1 | public/audio/opus/voice/C4.04.ogg |
| sound.voice.C4.05 | 1 | public/audio/opus/voice/C4.05.ogg |
| sound.voice.C5.02 | 1 | public/audio/opus/voice/C5.02.ogg |
| sound.voice.C5.04 | 1 | public/audio/opus/voice/C5.04.ogg |
| sound.voice.C5.05 | 1 | public/audio/opus/voice/C5.05.ogg |
| sound.voice.C5.06 | 1 | public/audio/opus/voice/C5.06.ogg |
| sound.voice.C6.01 | 1 | public/audio/opus/voice/C6.01.ogg |
| sound.voice.C6.02 | 1 | public/audio/opus/voice/C6.02.ogg |
| sound.voice.C6.03 | 1 | public/audio/opus/voice/C6.03.ogg |
| sound.voice.C6.04 | 1 | public/audio/opus/voice/C6.04.ogg |
| sound.voice.C6.07 | 1 | public/audio/opus/voice/C6.07.ogg |
| sound.voice.C6.09 | 1 | public/audio/opus/voice/C6.09.ogg |
| sound.voice.C6.10 | 1 | public/audio/opus/voice/C6.10.ogg |
| sound.voice.C6.11 | 1 | public/audio/opus/voice/C6.11.ogg |
| sound.voice.C6.19 | 1 | public/audio/opus/voice/C6.19.ogg |
| sound.voice.C6.20 | 1 | public/audio/opus/voice/C6.20.ogg |
| sound.voice.C6.21 | 1 | public/audio/opus/voice/C6.21.ogg |
| sound.voice.C6.22 | 1 | public/audio/opus/voice/C6.22.ogg |
| sound.voice.C6.23 | 1 | public/audio/opus/voice/C6.23.ogg |
| sound.voice.C6.24 | 1 | public/audio/opus/voice/C6.24.ogg |
| sound.voice.C7.02 | 1 | public/audio/opus/voice/C7.02.ogg |
| sound.voice.C7.05 | 1 | public/audio/opus/voice/C7.05.ogg |
| sound.voice.C7.09 | 1 | public/audio/opus/voice/C7.09.ogg |
| sound.voice.C8.01 | 1 | public/audio/opus/voice/C8.01.ogg |
| sound.voice.C8.02 | 1 | public/audio/opus/voice/C8.02.ogg |
| sound.voice.C8.03 | 1 | public/audio/opus/voice/C8.03.ogg |
| sound.voice.C8.04 | 1 | public/audio/opus/voice/C8.04.ogg |
| sound.voice.C8.05 | 1 | public/audio/opus/voice/C8.05.ogg |
| sound.voice.C8.07 | 1 | public/audio/opus/voice/C8.07.ogg |
| sound.voice.C9.01 | 1 | public/audio/opus/voice/C9.01.ogg |
| sound.voice.C9.03 | 1 | public/audio/opus/voice/C9.03.ogg |
| sound.voice.C9.04 | 1 | public/audio/opus/voice/C9.04.ogg |
| sound.voice.C10.01 | 1 | public/audio/opus/voice/C10.01.ogg |
| sound.voice.C10.05 | 1 | public/audio/opus/voice/C10.05.ogg |
| sound.voice.C10.06 | 1 | public/audio/opus/voice/C10.06.ogg |
| sound.voice.C10.06a | 1 | public/audio/opus/voice/C10.06a.ogg |
| sound.voice.C10.07 | 1 | public/audio/opus/voice/C10.07.ogg |
| sound.voice.C10.10 | 1 | public/audio/opus/voice/C10.10.ogg |
| sound.voice.C10.11 | 1 | public/audio/opus/voice/C10.11.ogg |
| sound.voice.C10.12 | 1 | public/audio/opus/voice/C10.12.ogg |
| sound.voice.C10.13 | 1 | public/audio/opus/voice/C10.13.ogg |
| sound.voice.C11.01 | 1 | public/audio/opus/voice/C11.01.ogg |
| sound.voice.C11.04 | 1 | public/audio/opus/voice/C11.04.ogg |
| sound.voice.C11.05 | 1 | public/audio/opus/voice/C11.05.ogg |
| sound.voice.C11.06 | 1 | public/audio/opus/voice/C11.06.ogg |
| sound.voice.C11.08 | 1 | public/audio/opus/voice/C11.08.ogg |
| sound.voice.C11.10 | 1 | public/audio/opus/voice/C11.10.ogg |
| sound.voice.C11.13 | 1 | public/audio/opus/voice/C11.13.ogg |
| sound.voice.C11.14 | 1 | public/audio/opus/voice/C11.14.ogg |
| sound.voice.C11.15 | 1 | public/audio/opus/voice/C11.15.ogg |
| sound.voice.C12.01 | 1 | public/audio/opus/voice/C12.01.ogg |
| sound.voice.C12.04 | 1 | public/audio/opus/voice/C12.04.ogg |
| sound.voice.C12.05 | 1 | public/audio/opus/voice/C12.05.ogg |
| sound.voice.C14.01 | 1 | public/audio/opus/voice/C14.01.ogg |
| sound.voice.C14.02 | 1 | public/audio/opus/voice/C14.02.ogg |
| sound.voice.C14.03 | 1 | public/audio/opus/voice/C14.03.ogg |
| sound.voice.C14.04 | 1 | public/audio/opus/voice/C14.04.ogg |
| sound.voice.C14.07 | 1 | public/audio/opus/voice/C14.07.ogg |
| sound.voice.C15.03 | 1 | public/audio/opus/voice/C15.03.ogg |
| sound.voice.C15.04 | 1 | public/audio/opus/voice/C15.04.ogg |
| sound.voice.C15.05 | 1 | public/audio/opus/voice/C15.05.ogg |
| sound.voice.D1.01 | 1 | public/audio/opus/voice/D1.01.ogg |
| sound.voice.D1.02 | 1 | public/audio/opus/voice/D1.02.ogg |
| sound.voice.D1.03 | 1 | public/audio/opus/voice/D1.03.ogg |
| sound.voice.D1.04 | 1 | public/audio/opus/voice/D1.04.ogg |
| sound.voice.D1.05 | 1 | public/audio/opus/voice/D1.05.ogg |
| sound.voice.D1.06 | 1 | public/audio/opus/voice/D1.06.ogg |
| sound.voice.D1.07 | 1 | public/audio/opus/voice/D1.07.ogg |
| sound.voice.D1.08 | 1 | public/audio/opus/voice/D1.08.ogg |
| sound.voice.D1.09 | 1 | public/audio/opus/voice/D1.09.ogg |
| sound.voice.D1.10 | 1 | public/audio/opus/voice/D1.10.ogg |
| sound.voice.D1.11 | 1 | public/audio/opus/voice/D1.11.ogg |
| sound.voice.D1.12 | 1 | public/audio/opus/voice/D1.12.ogg |
| sound.voice.D1.13 | 1 | public/audio/opus/voice/D1.13.ogg |
| sound.voice.D1.14 | 1 | public/audio/opus/voice/D1.14.ogg |
| sound.voice.D1.15 | 1 | public/audio/opus/voice/D1.15.ogg |
| sound.voice.D1.16 | 1 | public/audio/opus/voice/D1.16.ogg |
| sound.voice.D1.17 | 1 | public/audio/opus/voice/D1.17.ogg |
| sound.voice.D1.18 | 1 | public/audio/opus/voice/D1.18.ogg |
| sound.voice.D1.19 | 1 | public/audio/opus/voice/D1.19.ogg |
| sound.voice.D1.20 | 1 | public/audio/opus/voice/D1.20.ogg |
| sound.voice.D1.21 | 1 | public/audio/opus/voice/D1.21.ogg |
| sound.voice.D1.22 | 1 | public/audio/opus/voice/D1.22.ogg |
| sound.voice.D1.42 | 1 | public/audio/opus/voice/D1.42.ogg |
| sound.voice.D1.43 | 1 | public/audio/opus/voice/D1.43.ogg |
| sound.voice.D1.44 | 1 | public/audio/opus/voice/D1.44.ogg |
| sound.voice.D1.45 | 1 | public/audio/opus/voice/D1.45.ogg |
| sound.voice.D1.46 | 1 | public/audio/opus/voice/D1.46.ogg |
| sound.voice.D1.47 | 1 | public/audio/opus/voice/D1.47.ogg |
| sound.voice.D1.56 | 1 | public/audio/opus/voice/D1.56.ogg |
| sound.voice.D1.57 | 1 | public/audio/opus/voice/D1.57.ogg |
| sound.voice.D1.58 | 1 | public/audio/opus/voice/D1.58.ogg |
| sound.voice.D1.59 | 1 | public/audio/opus/voice/D1.59.ogg |
| sound.voice.D1.60 | 1 | public/audio/opus/voice/D1.60.ogg |
| sound.voice.D1.79 | 1 | public/audio/opus/voice/D1.79.ogg |
| sound.voice.D1.80 | 1 | public/audio/opus/voice/D1.80.ogg |
| sound.voice.D1.81 | 1 | public/audio/opus/voice/D1.81.ogg |
| sound.voice.D1.82 | 1 | public/audio/opus/voice/D1.82.ogg |
| sound.voice.D1.99 | 1 | public/audio/opus/voice/D1.99.ogg |
| sound.voice.D1.100 | 1 | public/audio/opus/voice/D1.100.ogg |
| sound.voice.D1.105 | 1 | public/audio/opus/voice/D1.105.ogg |
| sound.voice.D1.106 | 1 | public/audio/opus/voice/D1.106.ogg |
| sound.voice.D1.107 | 1 | public/audio/opus/voice/D1.107.ogg |
| sound.voice.D1.124 | 1 | public/audio/opus/voice/D1.124.ogg |
| sound.voice.D1.125 | 1 | public/audio/opus/voice/D1.125.ogg |
| sound.voice.D1.126 | 1 | public/audio/opus/voice/D1.126.ogg |
| sound.voice.D1.127 | 1 | public/audio/opus/voice/D1.127.ogg |
| sound.voice.D1.149 | 1 | public/audio/opus/voice/D1.149.ogg |
| sound.voice.D1.150 | 1 | public/audio/opus/voice/D1.150.ogg |
| sound.voice.D1.154 | 1 | public/audio/opus/voice/D1.154.ogg |
| sound.voice.D1.155 | 1 | public/audio/opus/voice/D1.155.ogg |
| sound.voice.D1.156 | 1 | public/audio/opus/voice/D1.156.ogg |
| sound.voice.D1.157 | 1 | public/audio/opus/voice/D1.157.ogg |
| sound.voice.D1.158 | 1 | public/audio/opus/voice/D1.158.ogg |
| sound.voice.D1.159 | 1 | public/audio/opus/voice/D1.159.ogg |
| sound.voice.D1.164 | 1 | public/audio/opus/voice/D1.164.ogg |
| sound.voice.D1.165 | 1 | public/audio/opus/voice/D1.165.ogg |
| sound.voice.D1.166 | 1 | public/audio/opus/voice/D1.166.ogg |
| sound.voice.D2.01 | 1 | public/audio/opus/voice/D2.01.ogg |
| sound.voice.D2.02 | 1 | public/audio/opus/voice/D2.02.ogg |
| sound.voice.D2.03 | 1 | public/audio/opus/voice/D2.03.ogg |
| sound.voice.D2.04 | 1 | public/audio/opus/voice/D2.04.ogg |
| sound.voice.D2.05 | 1 | public/audio/opus/voice/D2.05.ogg |
| sound.voice.D2.06 | 1 | public/audio/opus/voice/D2.06.ogg |
| sound.voice.D2.07 | 1 | public/audio/opus/voice/D2.07.ogg |
| sound.voice.D2.08 | 1 | public/audio/opus/voice/D2.08.ogg |
| sound.voice.D2.09 | 1 | public/audio/opus/voice/D2.09.ogg |
| sound.voice.D2.10 | 1 | public/audio/opus/voice/D2.10.ogg |
| sound.voice.D2.11 | 1 | public/audio/opus/voice/D2.11.ogg |
| sound.voice.D2.12 | 1 | public/audio/opus/voice/D2.12.ogg |
| sound.voice.D2.29 | 1 | public/audio/opus/voice/D2.29.ogg |
| sound.voice.D2.30 | 1 | public/audio/opus/voice/D2.30.ogg |
| sound.voice.D2.31 | 1 | public/audio/opus/voice/D2.31.ogg |
| sound.voice.D2.32 | 1 | public/audio/opus/voice/D2.32.ogg |
| sound.voice.D2.33 | 1 | public/audio/opus/voice/D2.33.ogg |
| sound.voice.D2.34 | 1 | public/audio/opus/voice/D2.34.ogg |
| sound.voice.D2.35 | 1 | public/audio/opus/voice/D2.35.ogg |
| sound.voice.D2.36 | 1 | public/audio/opus/voice/D2.36.ogg |
| sound.voice.D2.37 | 1 | public/audio/opus/voice/D2.37.ogg |
| sound.voice.D2.38 | 1 | public/audio/opus/voice/D2.38.ogg |
| sound.voice.D2.39 | 1 | public/audio/opus/voice/D2.39.ogg |
| sound.voice.D2.40 | 1 | public/audio/opus/voice/D2.40.ogg |
| sound.voice.D2.41 | 1 | public/audio/opus/voice/D2.41.ogg |
| sound.voice.D2.57 | 1 | public/audio/opus/voice/D2.57.ogg |
| sound.voice.D2.58 | 1 | public/audio/opus/voice/D2.58.ogg |
| sound.voice.D2.59 | 1 | public/audio/opus/voice/D2.59.ogg |
| sound.voice.D2.60 | 1 | public/audio/opus/voice/D2.60.ogg |
| sound.voice.D2.61 | 1 | public/audio/opus/voice/D2.61.ogg |
| sound.voice.D2.62 | 1 | public/audio/opus/voice/D2.62.ogg |
| sound.voice.D2.63 | 1 | public/audio/opus/voice/D2.63.ogg |
| sound.voice.D2.64 | 1 | public/audio/opus/voice/D2.64.ogg |
| sound.voice.D2.65 | 1 | public/audio/opus/voice/D2.65.ogg |
| sound.voice.D2.66 | 1 | public/audio/opus/voice/D2.66.ogg |
| sound.voice.D2.67 | 1 | public/audio/opus/voice/D2.67.ogg |
| sound.voice.D2.68 | 1 | public/audio/opus/voice/D2.68.ogg |
| sound.voice.D2.69 | 1 | public/audio/opus/voice/D2.69.ogg |
| sound.voice.D2.70 | 1 | public/audio/opus/voice/D2.70.ogg |
| sound.voice.D2.71 | 1 | public/audio/opus/voice/D2.71.ogg |
| sound.voice.D2.72 | 1 | public/audio/opus/voice/D2.72.ogg |
| sound.voice.D2.73 | 1 | public/audio/opus/voice/D2.73.ogg |
| sound.voice.D2.74 | 1 | public/audio/opus/voice/D2.74.ogg |
| sound.voice.D2.75 | 1 | public/audio/opus/voice/D2.75.ogg |
| sound.voice.D2.76 | 1 | public/audio/opus/voice/D2.76.ogg |
| sound.voice.D2.77 | 1 | public/audio/opus/voice/D2.77.ogg |
| sound.voice.D2.78 | 1 | public/audio/opus/voice/D2.78.ogg |
| sound.voice.D2.79 | 1 | public/audio/opus/voice/D2.79.ogg |
| sound.voice.D2.80 | 1 | public/audio/opus/voice/D2.80.ogg |
| sound.voice.D2.81 | 1 | public/audio/opus/voice/D2.81.ogg |
| sound.voice.D2.82 | 1 | public/audio/opus/voice/D2.82.ogg |
| sound.voice.D2.83 | 1 | public/audio/opus/voice/D2.83.ogg |
| sound.voice.D2.84 | 1 | public/audio/opus/voice/D2.84.ogg |
| sound.voice.D2.97 | 1 | public/audio/opus/voice/D2.97.ogg |
| sound.voice.D2.98 | 1 | public/audio/opus/voice/D2.98.ogg |
| sound.voice.D2.99 | 1 | public/audio/opus/voice/D2.99.ogg |
| sound.voice.D2.100 | 1 | public/audio/opus/voice/D2.100.ogg |
| sound.voice.D2.101 | 1 | public/audio/opus/voice/D2.101.ogg |
| sound.voice.D2.102 | 1 | public/audio/opus/voice/D2.102.ogg |
| sound.voice.D2.103 | 1 | public/audio/opus/voice/D2.103.ogg |
| sound.voice.D2.104 | 1 | public/audio/opus/voice/D2.104.ogg |
| sound.voice.D2.105 | 1 | public/audio/opus/voice/D2.105.ogg |
| sound.voice.D2.106 | 1 | public/audio/opus/voice/D2.106.ogg |
| sound.voice.D2.107 | 1 | public/audio/opus/voice/D2.107.ogg |
| sound.voice.D2.108 | 1 | public/audio/opus/voice/D2.108.ogg |
| sound.voice.D2.109 | 1 | public/audio/opus/voice/D2.109.ogg |
| sound.voice.D2.110 | 1 | public/audio/opus/voice/D2.110.ogg |
| sound.voice.D2.111 | 1 | public/audio/opus/voice/D2.111.ogg |
| sound.voice.D2.112 | 1 | public/audio/opus/voice/D2.112.ogg |
| sound.voice.D2.113 | 1 | public/audio/opus/voice/D2.113.ogg |
| sound.voice.D2.114 | 1 | public/audio/opus/voice/D2.114.ogg |
| sound.voice.D3.01 | 1 | public/audio/opus/voice/D3.01.ogg |
| sound.voice.D3.04 | 1 | public/audio/opus/voice/D3.04.ogg |
| sound.voice.D3.07 | 1 | public/audio/opus/voice/D3.07.ogg |
| sound.voice.D3.08 | 1 | public/audio/opus/voice/D3.08.ogg |
| sound.voice.D3.09 | 1 | public/audio/opus/voice/D3.09.ogg |
| sound.voice.D3.10 | 1 | public/audio/opus/voice/D3.10.ogg |
| sound.voice.D3.14 | 1 | public/audio/opus/voice/D3.14.ogg |
| sound.voice.D3.14a | 1 | public/audio/opus/voice/D3.14a.ogg |
| sound.voice.D3.23 | 1 | public/audio/opus/voice/D3.23.ogg |
| sound.voice.D3.24 | 1 | public/audio/opus/voice/D3.24.ogg |
| sound.voice.D3.27 | 1 | public/audio/opus/voice/D3.27.ogg |
| sound.voice.D3.30 | 1 | public/audio/opus/voice/D3.30.ogg |
| sound.voice.D4.02 | 1 | public/audio/opus/voice/D4.02.ogg |
| sound.voice.D4.03 | 1 | public/audio/opus/voice/D4.03.ogg |
| sound.voice.D4.05 | 1 | public/audio/opus/voice/D4.05.ogg |
| sound.voice.D5.01 | 1 | public/audio/opus/voice/D5.01.ogg |
| sound.voice.D5.05 | 1 | public/audio/opus/voice/D5.05.ogg |
| sound.voice.D5.05a | 1 | public/audio/opus/voice/D5.05a.ogg |
| sound.voice.D5.08 | 1 | public/audio/opus/voice/D5.08.ogg |
| sound.voice.D5.08a | 1 | public/audio/opus/voice/D5.08a.ogg |
| sound.voice.E1.01 | 1 | public/audio/opus/voice/E1.01.ogg |
| sound.voice.E1.02 | 1 | public/audio/opus/voice/E1.02.ogg |
| sound.voice.E1.03 | 1 | public/audio/opus/voice/E1.03.ogg |
| sound.voice.E1.04 | 1 | public/audio/opus/voice/E1.04.ogg |
| sound.voice.E1.05 | 1 | public/audio/opus/voice/E1.05.ogg |
| sound.voice.E1.06 | 1 | public/audio/opus/voice/E1.06.ogg |
| sound.voice.E1.07 | 1 | public/audio/opus/voice/E1.07.ogg |
| sound.voice.E1.08 | 1 | public/audio/opus/voice/E1.08.ogg |
| sound.voice.E1.09 | 1 | public/audio/opus/voice/E1.09.ogg |
| sound.voice.E1.10 | 1 | public/audio/opus/voice/E1.10.ogg |
| sound.voice.E1.11 | 1 | public/audio/opus/voice/E1.11.ogg |
| sound.voice.E1.12 | 1 | public/audio/opus/voice/E1.12.ogg |
| sound.voice.E1.13 | 1 | public/audio/opus/voice/E1.13.ogg |
| sound.voice.E1.14 | 1 | public/audio/opus/voice/E1.14.ogg |
| sound.voice.E1.19 | 1 | public/audio/opus/voice/E1.19.ogg |
| sound.voice.E1.20 | 1 | public/audio/opus/voice/E1.20.ogg |
| sound.voice.E1.21 | 1 | public/audio/opus/voice/E1.21.ogg |
| sound.voice.E1.22 | 1 | public/audio/opus/voice/E1.22.ogg |
| sound.voice.E1.23 | 1 | public/audio/opus/voice/E1.23.ogg |
| sound.voice.E2.01 | 1 | public/audio/opus/voice/E2.01.ogg |
| sound.voice.E2.02 | 1 | public/audio/opus/voice/E2.02.ogg |
| sound.voice.E2.03 | 1 | public/audio/opus/voice/E2.03.ogg |
| sound.voice.E2.04 | 1 | public/audio/opus/voice/E2.04.ogg |
| sound.voice.E2.05 | 1 | public/audio/opus/voice/E2.05.ogg |
| sound.voice.E3.02 | 1 | public/audio/opus/voice/E3.02.ogg |
| sound.voice.E3.04 | 1 | public/audio/opus/voice/E3.04.ogg |
| sound.voice.E3.07 | 1 | public/audio/opus/voice/E3.07.ogg |
| sound.voice.E4.04 | 1 | public/audio/opus/voice/E4.04.ogg |
| sound.voice.E4.05 | 1 | public/audio/opus/voice/E4.05.ogg |
| sound.voice.E4.06 | 1 | public/audio/opus/voice/E4.06.ogg |
| sound.voice.E4.07 | 1 | public/audio/opus/voice/E4.07.ogg |
| sound.voice.E4.08 | 1 | public/audio/opus/voice/E4.08.ogg |
| sound.voice.E4.09 | 1 | public/audio/opus/voice/E4.09.ogg |
| sound.voice.E5.01 | 1 | public/audio/opus/voice/E5.01.ogg |
| sound.voice.E5.02 | 1 | public/audio/opus/voice/E5.02.ogg |
| sound.voice.E5.04 | 1 | public/audio/opus/voice/E5.04.ogg |
| sound.voice.E5.08 | 1 | public/audio/opus/voice/E5.08.ogg |
| sound.voice.E5.09 | 1 | public/audio/opus/voice/E5.09.ogg |
| sound.voice.E8.01 | 1 | public/audio/opus/voice/E8.01.ogg |
| sound.voice.E8.02 | 1 | public/audio/opus/voice/E8.02.ogg |
| sound.voice.E8.05 | 1 | public/audio/opus/voice/E8.05.ogg |
| sound.voice.E8.06 | 1 | public/audio/opus/voice/E8.06.ogg |
| sound.voice.E8.07 | 1 | public/audio/opus/voice/E8.07.ogg |
| sound.voice.E8.08 | 1 | public/audio/opus/voice/E8.08.ogg |
| sound.voice.E9.01 | 1 | public/audio/opus/voice/E9.01.ogg |
| sound.voice.E9.03 | 1 | public/audio/opus/voice/E9.03.ogg |
| sound.voice.E9.04 | 1 | public/audio/opus/voice/E9.04.ogg |
| sound.voice.E9.05 | 1 | public/audio/opus/voice/E9.05.ogg |
| sound.voice.F1.01 | 1 | public/audio/opus/voice/F1.01.ogg |
| sound.voice.F1.02 | 1 | public/audio/opus/voice/F1.02.ogg |
| sound.voice.F1.03 | 1 | public/audio/opus/voice/F1.03.ogg |
| sound.voice.F1.04 | 1 | public/audio/opus/voice/F1.04.ogg |
| sound.voice.F1.05 | 1 | public/audio/opus/voice/F1.05.ogg |
| sound.voice.F1.06 | 1 | public/audio/opus/voice/F1.06.ogg |
| sound.voice.F1.08 | 1 | public/audio/opus/voice/F1.08.ogg |
| sound.voice.F1.16 | 1 | public/audio/opus/voice/F1.16.ogg |
| sound.voice.F1.17 | 1 | public/audio/opus/voice/F1.17.ogg |
| sound.voice.F1.18 | 1 | public/audio/opus/voice/F1.18.ogg |
| sound.voice.F1.19 | 1 | public/audio/opus/voice/F1.19.ogg |
| sound.voice.F1.20 | 1 | public/audio/opus/voice/F1.20.ogg |
| sound.voice.F1.22 | 1 | public/audio/opus/voice/F1.22.ogg |
| sound.voice.F1.23 | 1 | public/audio/opus/voice/F1.23.ogg |
| sound.voice.F1.24 | 1 | public/audio/opus/voice/F1.24.ogg |
| sound.voice.F1.25 | 1 | public/audio/opus/voice/F1.25.ogg |
| sound.voice.F1.26 | 1 | public/audio/opus/voice/F1.26.ogg |
| sound.voice.F1.27 | 1 | public/audio/opus/voice/F1.27.ogg |
| sound.voice.F1.29 | 1 | public/audio/opus/voice/F1.29.ogg |
| sound.voice.F1.31 | 1 | public/audio/opus/voice/F1.31.ogg |
| sound.voice.F1.32 | 1 | public/audio/opus/voice/F1.32.ogg |
| sound.voice.F1.33 | 1 | public/audio/opus/voice/F1.33.ogg |
| sound.voice.F1.34 | 1 | public/audio/opus/voice/F1.34.ogg |
| sound.voice.F1.35 | 1 | public/audio/opus/voice/F1.35.ogg |
| sound.voice.F1.45 | 1 | public/audio/opus/voice/F1.45.ogg |
| sound.voice.G1.01 | 1 | public/audio/opus/voice/G1.01.ogg |
| sound.voice.G1.02 | 1 | public/audio/opus/voice/G1.02.ogg |
| sound.voice.G1.03 | 1 | public/audio/opus/voice/G1.03.ogg |
| sound.voice.G2.01 | 1 | public/audio/opus/voice/G2.01.ogg |
| sound.voice.G2.02 | 1 | public/audio/opus/voice/G2.02.ogg |
| sound.voice.G2.03 | 1 | public/audio/opus/voice/G2.03.ogg |
| sound.voice.G2.04 | 1 | public/audio/opus/voice/G2.04.ogg |
| sound.voice.G2.05 | 1 | public/audio/opus/voice/G2.05.ogg |
| sound.voice.G2.06 | 1 | public/audio/opus/voice/G2.06.ogg |
| sound.voice.G2.07 | 1 | public/audio/opus/voice/G2.07.ogg |
| sound.voice.G2.08 | 1 | public/audio/opus/voice/G2.08.ogg |
| sound.voice.G3.01 | 1 | public/audio/opus/voice/G3.01.ogg |
| sound.voice.G3.02 | 1 | public/audio/opus/voice/G3.02.ogg |
| sound.voice.G3.03 | 1 | public/audio/opus/voice/G3.03.ogg |
| sound.voice.G3.04 | 1 | public/audio/opus/voice/G3.04.ogg |
| sound.voice.G3.05 | 1 | public/audio/opus/voice/G3.05.ogg |
| sound.voice.G3.06 | 1 | public/audio/opus/voice/G3.06.ogg |
| sound.voice.G3.07 | 1 | public/audio/opus/voice/G3.07.ogg |
| sound.voice.G3.08 | 1 | public/audio/opus/voice/G3.08.ogg |
| sound.voice.G3.09 | 1 | public/audio/opus/voice/G3.09.ogg |
| sound.voice.G3.10 | 1 | public/audio/opus/voice/G3.10.ogg |
| sound.voice.G3.11 | 1 | public/audio/opus/voice/G3.11.ogg |
| sound.voice.G3.12 | 1 | public/audio/opus/voice/G3.12.ogg |
| sound.voice.G3.13 | 1 | public/audio/opus/voice/G3.13.ogg |
| sound.voice.G3.14 | 1 | public/audio/opus/voice/G3.14.ogg |
| sound.voice.G3.15 | 1 | public/audio/opus/voice/G3.15.ogg |
| sound.voice.G3.16 | 1 | public/audio/opus/voice/G3.16.ogg |
| sound.voice.G3.17 | 1 | public/audio/opus/voice/G3.17.ogg |
| sound.voice.G3.18 | 1 | public/audio/opus/voice/G3.18.ogg |
| sound.voice.G3.19 | 1 | public/audio/opus/voice/G3.19.ogg |
| sound.voice.G3.20 | 1 | public/audio/opus/voice/G3.20.ogg |
| sound.voice.G3.21 | 1 | public/audio/opus/voice/G3.21.ogg |
| sound.voice.G3.22 | 1 | public/audio/opus/voice/G3.22.ogg |
| sound.voice.G3.23 | 1 | public/audio/opus/voice/G3.23.ogg |
| sound.voice.G4.01 | 1 | public/audio/opus/voice/G4.01.ogg |
| sound.voice.G4.02 | 1 | public/audio/opus/voice/G4.02.ogg |
| sound.voice.G4.03 | 1 | public/audio/opus/voice/G4.03.ogg |
| sound.voice.G4.04 | 1 | public/audio/opus/voice/G4.04.ogg |
| sound.voice.G4.05 | 1 | public/audio/opus/voice/G4.05.ogg |
| sound.voice.G4.06 | 1 | public/audio/opus/voice/G4.06.ogg |
| sound.voice.G4.07 | 1 | public/audio/opus/voice/G4.07.ogg |
| sound.voice.G4.08 | 1 | public/audio/opus/voice/G4.08.ogg |
| sound.voice.G4.09 | 1 | public/audio/opus/voice/G4.09.ogg |
| sound.voice.G4.10 | 1 | public/audio/opus/voice/G4.10.ogg |
| sound.voice.G4.11 | 1 | public/audio/opus/voice/G4.11.ogg |
| sound.voice.G4.12 | 1 | public/audio/opus/voice/G4.12.ogg |
| sound.voice.G4.13 | 1 | public/audio/opus/voice/G4.13.ogg |
| sound.voice.G4.14 | 1 | public/audio/opus/voice/G4.14.ogg |
| sound.voice.G4.15 | 1 | public/audio/opus/voice/G4.15.ogg |
| sound.voice.G4.16 | 1 | public/audio/opus/voice/G4.16.ogg |
| sound.voice.G4.17 | 1 | public/audio/opus/voice/G4.17.ogg |
| sound.voice.G4.18 | 1 | public/audio/opus/voice/G4.18.ogg |
| sound.voice.G4.19 | 1 | public/audio/opus/voice/G4.19.ogg |
| sound.voice.G4.20 | 1 | public/audio/opus/voice/G4.20.ogg |
| sound.voice.G4.21 | 1 | public/audio/opus/voice/G4.21.ogg |
| sound.voice.G4.22 | 1 | public/audio/opus/voice/G4.22.ogg |
| sound.voice.G4.23 | 1 | public/audio/opus/voice/G4.23.ogg |
| sound.voice.G4.24 | 1 | public/audio/opus/voice/G4.24.ogg |
| sound.voice.G5.01 | 1 | public/audio/opus/voice/G5.01.ogg |
| sound.voice.G5.02 | 1 | public/audio/opus/voice/G5.02.ogg |
| sound.voice.G5.03 | 1 | public/audio/opus/voice/G5.03.ogg |
| sound.voice.G5.04 | 1 | public/audio/opus/voice/G5.04.ogg |
| sound.voice.G5.05 | 1 | public/audio/opus/voice/G5.05.ogg |
| sound.voice.G5.06 | 1 | public/audio/opus/voice/G5.06.ogg |
| sound.voice.G5.07 | 1 | public/audio/opus/voice/G5.07.ogg |
| sound.voice.G5.08 | 1 | public/audio/opus/voice/G5.08.ogg |
| sound.voice.G5.09 | 1 | public/audio/opus/voice/G5.09.ogg |
| sound.voice.G5.10 | 1 | public/audio/opus/voice/G5.10.ogg |
| sound.voice.G5.11 | 1 | public/audio/opus/voice/G5.11.ogg |
| sound.voice.G5.12 | 1 | public/audio/opus/voice/G5.12.ogg |
| sound.voice.G5.13 | 1 | public/audio/opus/voice/G5.13.ogg |
| sound.voice.G5.14 | 1 | public/audio/opus/voice/G5.14.ogg |
| sound.voice.G5.15 | 1 | public/audio/opus/voice/G5.15.ogg |
| sound.voice.G5.16 | 1 | public/audio/opus/voice/G5.16.ogg |
| sound.voice.G5.17 | 1 | public/audio/opus/voice/G5.17.ogg |
| sound.voice.H1.01 | 1 | public/audio/opus/voice/H1.01.ogg |
| sound.voice.H1.02 | 1 | public/audio/opus/voice/H1.02.ogg |
| sound.voice.H1.03 | 1 | public/audio/opus/voice/H1.03.ogg |
| sound.voice.H1.04 | 1 | public/audio/opus/voice/H1.04.ogg |
| sound.voice.H1.05 | 1 | public/audio/opus/voice/H1.05.ogg |
| sound.voice.H1.06 | 1 | public/audio/opus/voice/H1.06.ogg |
| sound.voice.H1.07 | 1 | public/audio/opus/voice/H1.07.ogg |
| sound.voice.H1.08 | 1 | public/audio/opus/voice/H1.08.ogg |
| sound.voice.H1.09 | 1 | public/audio/opus/voice/H1.09.ogg |
| sound.voice.H1.10 | 1 | public/audio/opus/voice/H1.10.ogg |
| sound.voice.H1.11 | 1 | public/audio/opus/voice/H1.11.ogg |
| sound.voice.H1.12 | 1 | public/audio/opus/voice/H1.12.ogg |
| sound.voice.H1.13 | 1 | public/audio/opus/voice/H1.13.ogg |
| sound.voice.H1.14 | 1 | public/audio/opus/voice/H1.14.ogg |
| sound.voice.H1.15 | 1 | public/audio/opus/voice/H1.15.ogg |
| sound.voice.H1.16 | 1 | public/audio/opus/voice/H1.16.ogg |
| sound.voice.H1.17 | 1 | public/audio/opus/voice/H1.17.ogg |
| sound.voice.H2.01 | 1 | public/audio/opus/voice/H2.01.ogg |
| sound.voice.H2.02 | 1 | public/audio/opus/voice/H2.02.ogg |
| sound.voice.H2.03 | 1 | public/audio/opus/voice/H2.03.ogg |
| sound.voice.H2.04 | 1 | public/audio/opus/voice/H2.04.ogg |
| sound.voice.H2.05 | 1 | public/audio/opus/voice/H2.05.ogg |
| sound.voice.H2.06 | 1 | public/audio/opus/voice/H2.06.ogg |
| sound.voice.H2.07 | 1 | public/audio/opus/voice/H2.07.ogg |
| sound.voice.H2.08 | 1 | public/audio/opus/voice/H2.08.ogg |

## Rows without (the game treats them as stand-ins)

- sound: tape.load
- music: none
- voice: F1.07 F1.09 F1.10 F1.11 F1.12 F1.13 F1.14 F1.15 F1.21 F1.28 F1.30 F1.36 F1.37 F1.38 F1.39 F1.40 F1.41 F1.42 F1.43 F1.44 F1.46
- mix: mix
