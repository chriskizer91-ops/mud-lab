# Mud Lab 22.4, alternate map 3: The Mountain (working title)

The same game as Mud Lab 22.4 on a mountain: a forest valley with a lake at its foot, rising 1,100 ft to an alpine pass,
with three race loops on it, one of dirt, one of gravel and one of asphalt, that join into one. His words (Dec 1):
"an Alpine pass crossed with a forest pass", "three different race tracks on this map. But in a way that all three race
tracks can become one race track", "asphalt dirt and gravel roads", the cars and the driving the same as the other
levels, "the difference is the surface you're driving on", drift "auto switches to that mode when you switch to this
level".

**Open `builds/mountain-drift-7.html`** (Build 7: the Summit at 10,000 ft, the Leap, the mountains on the map.) Before it: `builds/mountain-drift-6.html`** (Build 6: the mountains beyond the map twice as big.) Before it: `builds/mountain-drift-5.html`** (Build 5: twelve races against the clock, MENU > RACES; the Beacon's detailed models
in the bay. Earlier builds are kept as they were.) Before it: `builds/mountain-drift-4.html`** (one self-contained page, 51 MB: twelve vehicles' models are in it; Build 4: no
dirt road (the lower loop is asphalt), the Drift Lot by the Paddock, tyre smoke and tyre marks on asphalt: see
`docs/CHANGELOG.md`, which is ahead of the tables below where they still say dirt. `builds/mountain-drift-3.html`: the
Beacon 1.6, stock, Sleeper and Drift. `builds/mountain-drift-2.html` is as it was: nine vehicles; Build 2:
every road twice as wide, how high you are on the screen; `builds/mountain-drift-1.html` is as it was: roads 7 to 9 m
wide, no height). It keeps its
own saves. `docs/shots/map-2-plan.png` is the plan of the land and the roads. This first build is the land, the
roads, the three surfaces, nine vehicles, drift mode and the Plus button. The races, the Beacon, tyre smoke and marks
come next.

## The strip, west to east

6,144 m (3.8 miles) by 1,536 m (0.95 mile), the same size as Rimrock Run's and the other way up: low in the west, high
in the east. Heights are over the Lake's water.

| Place | Height | What it is |
| --- | --- | --- |
| The Lake, the Paddock | 0 to 40 ft | A forest lake at the valley's foot. The Paddock is a level pad beside the Lakeside Straight: where you start, where the other vehicles stand. |
| The Lower Woods | 40 to 250 ft | Deep forest, the valley's first step. **The Dirt Loop.** |
| The Upper Woods, the High Meadow | 250 to 520 ft | Pines thinning to the tree line, the second step, a meadow. **The Gravel Loop.** |
| The Headwall | 520 to 860 ft | The valley's head wall. The Hairpins go up its north half, the Descent comes down its south half, the Stream falls between them. |
| The Cirque, the Tarn | 860 to 920 ft | A wide bowl above the trees with a small cold lake in it. |
| The Pass | 1,075 ft | The saddle at the valley's head, peaks either side. **The Asphalt Loop** runs from the headwall's foot over it and back. |
| The Stream | | From the Tarn down the valley's middle to the Lake: a stair of pools (Rimrock Run's Cold Creek, laid on this land). |

## The roads: a ladder

Three loops one after another up the valley, each a closed lap of one surface. Each loop is a long way round and a
straight across the valley that closes it (a rung). A short link on each side of the valley joins a loop to the next.

| Race | Miles | How it goes |
| --- | --- | --- |
| Dirt Loop | 3.6 | The High Line and the Drop (two hairpins) down the north side, the Lake Sweep, the Lakeside Straight past the Paddock, the Staircase (four tight hairpins), its Top Straight |
| Gravel Loop | 3.5 | Its Bottom Straight, the Switchbacks (two hairpins) and the Meadow Esses up the north side, its Top Straight, the Tumble (three wide hairpins) down the south side |
| Asphalt Loop | 4.2 | Its Bottom Straight, the Hairpins (four, 21 m), the Cirque Sweepers, the Summit Curve over the Pass, the Descent (four wider ones, 28 m) |
| Dirt + Gravel | 6.6 | Both loops as one lap, the two rungs between them left out |
| Gravel + Asphalt | 7.2 | The same, higher up |
| All three | 10.2 | The outside of the whole ladder |

Each also runs the other way: twelve races, against the clock (`src/ml-race.js`). In the game they are named by where
they are, since the surfaces may change: LOWER LOOP, MIDDLE LOOP, UPPER LOOP, LOWER + MIDDLE, MIDDLE + UPPER, ALL THREE,
each CLOCKWISE or ANTICLOCKWISE as seen on the map, north up.

- MENU > RACES: six rows and a switch for which way round; each row its miles and the best time of the vehicle you
  are in. Pick one: in Free play you are set on its start line; in Real the arrow leads you there and you are lined up
  when you arrive.
- The start and finish: the Lakeside Straight by the Paddock for any course that takes in the lower loop's long way
  round; otherwise the middle of its own bottom straight. The other way round starts from the same line.
- Held on the brakes, READY, 3, 2, 1, GO; one lap. A checkpoint about every 250 m (23 on a single loop, 66 on ALL
  THREE), set where the road is straightest, to be driven through in order within the road's width and 8 m: a short
  cut doesn't count. The arrow leads along the course to the next one; a column of light stands at the next two and a
  tall gold one at the start and finish; the course is drawn on both maps. Miss one: the arrow points back at it and a
  line says so; the race goes on, and the finish doesn't count until it is driven through.
- RESET in a race: back to the last checkpoint passed, facing along the course, the clock running (in Real, bogged or
  drowned, RESET is as it always is there). MENU > LEAVE THE RACE ends it; so does being set down anywhere else or
  changing vehicle.
- Each vehicle's best on each race is kept (`mountaindrift:races`).

What a road is made of is where it is (`mlRoadKind` in `src/ml-world.js`): dirt west of the lower links' middle, asphalt
east of the upper links' middle, gravel between.

| Surface (how wide) | Under a tyre | Painted |
| --- | --- | --- |
| Dirt (14.4 m) | Mud Lab's own soil, packed: it ruts, digs and throws clods as Mud Lab's ground does | The soil, a little paler |
| Gravel (16 m) | A bed of stone on hard ground: hardly sinks (2 cm at most), a spinning tyre scratches a groove and throws stones and dust | Stones of every size, two darker wheel tracks, looser pale edges |
| Asphalt (18.4 m) | Sealed: nothing sinks, digs, throws or sticks | Dark, fine grained, a white line along each edge |

The grip on each is the engine's own for that surface and that tyre (its `TREAD_MU` table): nothing of the physics is
changed. On dirt the soil's own grip multiplies it, as everywhere in Mud Lab.

## How the roads were laid (`src/ml-world.js`)

- The land is a trough a glacier would cut: a flat floor 500 m wide (a wide bowl from the headwall up) between steep
  sides, rising in basins and steps.
- Every hairpin stack is fitted to the land (`mlStack`): each hairpin is set where the land is as high as the road
  will be when it gets there, so the road lies on the land all the way up a step.
- A road's heights are the land's along it, evened out, pinned at the junctions, never steeper than 10% (asphalt
  9.5%), half that round a tight bend (`mlRoadY`). Beside the road the ground is cut or filled to meet it over 10 m.
- `node tools/probe.js` prints every road's length, climb, steepest 40 m, tightest bend, deepest cut and highest fill,
  any two stretches of road closer than 44 m, and the six laps' lengths.

Measured now: no road steeper than 10.2% over 40 m; the tightest bends are the Staircase's (16 m) and the Hairpins'
(20 m); the deepest cut is 12 m (the Hairpins) and the highest fill 13 m (the Descent); the roads are 18.8 km in all.

## What is Mud Lab 22.4's and what is new

The code is Rimrock Run's copy of Mud Lab 22.4 (the strip, the far view, the fine ground kept as heights over the
coarse ground), with these changes:

- `ml-world.js`: the new land, the roads (`mlBends`, `mlFit`, `mlStack`, `ML_ROADS`, `mlRoadY`, `mlNear2`), the Lake,
  the Tarn, the Stream, the Paddock. In the picture's second texture the silt's place carries how near the road's
  middle is (the soil itself keeps its silt).
- `ml-soil.js`: the roads under a tyre (`mlRoad`, `ML_ROADSOIL`): the surface the engine is told, gravel's and
  asphalt's own numbers in place of the soil's, no stamping or throwing on asphalt; the roads' colours on the map.
- `ml-look.glsl`: the roads painted (sharp edges from the distance to the road's middle); the high ground (`mlAlp`:
  grey stone above the trees, snow from about 1,050 ft).
- `ml-menu.js`: this map's THINGS TO DO and RACES (`ml-race.js`: the races; `build.py`: one marked block for them at its
  end). `ml-ui.js`: the title. `build.py`: its own name and saves
  (`mountaindrift:`), the start at the Paddock.
- `ml-truck.js`, `ml-suv.js`, `ml-recover.js`, `ml-menu.js`, `ml-keys.js`: the nine vehicles from one table
  (`ML_FLEET`), drift mode, Plus (below). `build.py`: one marked block for them at its end.
- `ml-beacon.js`, `../base/beacon-game.js`: the Beacon 1.6 (Build 3; `docs/CHANGELOG.md`).
- Not here yet: the Beacon's detailed models in the bay, robot drivers to race against, tyre smoke and marks.

## Twelve vehicles, drift mode, Plus

| Vehicle | The engine's build | Drive | Its engine breathes at |
| --- | --- | --- | --- |
| Rock & Mud | `crawler` | 4WD | 6.7 ft (snorkel) |
| Stock SUV | `stock` | 4WD | 3.4 ft |
| Group B hatch | `hatchB` | 4WD | about 1 ft |
| Stock hatch | `hatch` | 4WD | 0.72 m |
| Coupe | `coupe` | rear | 0.55 m |
| Coupe GT | `coupeGT` | rear | 0.50 m |
| Electric sedan | `ev` | 4WD, no engine | shuts down with water at 0.95 m |
| Wedge | `wedge` | rear | 0.55 m |
| Night Runner | `wedgeNR` | rear | 0.50 m |
| Beacon 1.6 (new, Build 3) | `beacon` | front | 0.62 m |
| Beacon Sleeper (new) | `beaconSleeper` | front | 0.58 m |
| Beacon Drift (new) | `beaconDrift` | rear | 0.55 m |

Each is the engine's own build, unchanged, drawn from its own baked play model (45,000 to 55,000 triangles). Pick one
on the title (one at a time, the arrows step through them); the other eight stand in a row on the Paddock. MENU > THE
OTHER VEHICLES: get in one where it stands, or (Free play) have it brought to you. Another vehicle is one row in
`ML_FLEET` (`src/ml-truck.js`) and its baked file's name in `FLEET_BAKES` (`src/build.py`).

**Drift mode** (on unless switched off: MENU > DRIFT MODE, or the apostrophe key; remembered). It is the engine's own
drift helper, which every level the engine ships has switched off; the switch is set from outside, nothing of the
physics is changed. What it does, from the engine's code:

- It starts above 20 mph when you pull the handbrake with the steering turned, or are already sliding more than 13
  degrees with the throttle well down and the steering turned.
- While it holds (the DRIFT lamp on the HUD is lit) it aims the slide at 17 degrees with the steering straight, up to
  34 with full steering into the turn: it turns the car toward that with a push of its own and works the throttle
  (your pedal counts for between 10% and 100%). A car's own traction control is off while it holds.
- It lets go when the slide is under 6 degrees or you steer hard the other way for a third of a second, under 13 mph,
  or after half a second in the air.

The handbrake: Space, a gamepad's bottom face button, E-BRAKE on a phone.

**Plus** (each vehicle's own: PLUS on the title, PLUS in the MENU; remembered): the engine's Plus tune, 15% more power
and a final drive 15% taller, on top of whatever tune and tyres it has. The electric sedan's motors are scaled 15% by
this level (the engine's own Plus only made its gearing taller).

## Building and checking

```
python3 src/build.py mountain-drift-1                        # from this folder; each build its own name
python3 ../tools/world/syntax.py builds/mountain-drift-1.html # every script of the page parses
node tools/probe.js                                           # the roads' numbers
node tools/map.js out.rgb 3 && node tools/probe.js roads.json && python tools/mappng.py out.rgb roads.json plan.png   # the plan's picture
python tools/run.py file://$PWD/builds/mountain-drift-1.html TAG l "start;wait:8;place:888_0_1.57;wait:8;shot:asphalt;drive:.6_0_0_3"
```

`tools/run.py` is `../tools/test/ml-run.py` with a longer wait for a picture. The Python is one with Playwright and
Pillow in it (this session's: `/home/user/tools/bl/bin/python`). The test browser draws with software graphics: its
pictures are right, its speeds are not a laptop's, and the far land takes minutes to come in.

See `docs/CHANGELOG.md` for what was measured.
