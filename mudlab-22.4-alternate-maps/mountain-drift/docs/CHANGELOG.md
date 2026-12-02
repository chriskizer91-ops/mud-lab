# Changelog: The Mountain (working title)

## mountain-drift-6 (Dec 2 2026): the mountains beyond the map, twice as big

His words: "I would like for you to look into how the big mountain off of the map works ... can we make a mountain
that's like twice as big?"

**How it works.** The map is the strip (3.8 miles by 0.95): `mlZone` in `src/ml-world.js`, where the soil, the roads
and the water are. Everything beyond the strip is one small function, `mlOuter`, which the engine asks for the height
of any spot out to the edge of its own world: it carries the strip's edge on outward and adds, by how far out the
spot is, a steady climb, a rise on top of it, and rolling ground. The engine makes that land as you drive toward it,
so there is no edge to it.

**Now twice as big.** Every length in `mlOuter` is twice what it was and every height over the strip's edge twice what
it was: twice as high, reaching twice as far out, no steeper.

| Where (`mlOuter`, measured every 50 m out to 9 km) | Build 5 | Build 6 |
| --- | --- | --- |
| North of the Pass | about 3,700 ft by 1 km out, 4,070 at the most | 6,100 ft by 3 km out, 6,330 at the most |
| South of the Pass | about 3,400 ft, 3,580 at the most | 6,060 ft by 3 km out |
| Beyond the east end | 2,690 ft | 4,310 ft |
| The corners beyond the Pass (north-east, south-east) | not measured | 9,230 ft |
| North of the Lake | 1,090 ft | 1,820 ft |
| The steepest 50 m on those lines | not measured | 63% to 91% |

Snow no longer lies on a steep face: from about one in three the grey stone shows through it (`mlAlp` in
`src/ml-look.glsl`). The strip, its roads and everything on it are as they were.

**Checked** (the test browser): the page builds (51.5 MB) and parses; set down 730 m north of the strip beside the
Pass: 2,768 FT on the screen, snow on the ground, no page errors. **Not checked**: the long view (the far land does
not come in in the test browser); the climb itself; his laptop.

## mountain-drift-5 (Dec 2 2026): twelve races against the clock, the Beacon's detailed models in the bay

**The races** (`src/ml-race.js`, the RACES page in `src/ml-menu.js`). MENU > RACES: six courses, each clockwise or
anticlockwise (the WAY ROUND switch): LAKE LOOP 3.6 miles, GRAVEL LOOP 3.5, PASS LOOP 4.2, LAKE + GRAVEL 6.6, GRAVEL +
PASS 7.2, ALL THREE 10.2. Picking one sets you on its start line (the Lakeside Straight by the Paddock, or a loop's
own Bottom Straight); READY, 3, 2, 1, GO with the car held; one lap. A checkpoint about every 250 m has to be crossed
in order (a column of light at the next one, the arrow and the feet to it at the top left, the course drawn on both
maps), so a short cut does not count: miss one and the arrow leads back to it. RESET puts you at the last checkpoint
passed, the clock running. The time, and each vehicle's best for each race, kept on the device. LEAVE THE RACE in the
MENU. No opponents yet: against the clock.

**The bay**: each Beacon is its detailed model there (stock 903,604 triangles, Sleeper 903,097, Drift 903,737), the
bonnet open on its own engine, built on the device from the model library's source (`../base/beacon-kit/`), as the
bay does for the other cars. The bay's top line names the vehicle you picked.

**Checked** (the test browser; by the two builders on their own copies, then the joined page here):
- The joined page builds (51.5 MB), every script parses, a LAKE LOOP race picked in the Coupe: on the line, READY, the
  clock, checkpoint 1 of 23, the course on the corner map, the run under way; no page errors
  (`docs/shots/mountain-drift-5-race-start.png`).
- The races, with a test robot in the Rock & Mud held to 40 mph: full laps of the upper loop (6:27 each way) and the
  lower loop (5:31 each way), every checkpoint in order; a short cut refused (the race stayed on and pointed back at
  checkpoint 13); the best kept and not overwritten by a slower lap; RESET to the last checkpoint with the clock
  running; the RACES page at a phone's size, all six rows on the screen.
- The bay: each Beacon's detailed model on screen in 16 to 31 seconds from the BAY button in the test browser (4 to 6
  seconds of that the build itself), the hatch's and the Coupe's bay models unchanged, driving out of the bay still on
  the play model, a phone's size showing the same full model.

**Not checked**: his laptop or phone; a full lap of the middle, the two-loop and the all-three courses; a race in any
vehicle but the Rock & Mud (and the Coupe's start here); Real mode's trip to a start line; the bay's other views with
a Beacon, its dyno, a Plus Beacon; how much memory a Beacon's detailed model takes on a phone.

**Known rough edges**: no opponents; the race's box can be overlapped for a moment by the game's long centred
messages on a laptop; the course's line on the big map is thin.

## mountain-drift-4 (Dec 2 2026): no dirt road, the Drift Lot, tyre smoke and tyre marks

His words: "I think we should make all of the road gravel and asphalt and add a large parking lot sized drift area".

- **Two surfaces.** The lower loop (the one round the Lake, past the Paddock) is asphalt now; the middle loop is still
  gravel; the upper loop, over the Pass, still asphalt. On the screen the lower loop is the LAKE LOOP and the upper the
  PASS LOOP (in the code their roads keep the names they were given, 'Dirt Loop' and 'Asphalt Loop'). One line decides
  it (`mlRoadKind` in `src/ml-world.js`, and the same rule in `src/ml-look.glsl`).
- **The Drift Lot**: a level sheet of asphalt 190 m by 240 m (about 620 by 790 ft) on the valley floor east of the
  Lake, open along its south side onto the Lakeside Straight, across the road from the Paddock; a white line round
  it. MENU > THINGS TO DO > THE DRIFT LOT sets you down on it.
- **Tyre smoke and tyre marks on asphalt** (`mlSkid` in `src/ml-soil.js`; only what is seen, nothing of the driving): a
  tyre whose patch slides over the road faster than 2.5 m/s (spinning, locked or sideways) smokes, and from 3 m/s it
  leaves a black mark that stays until CLEAR ALL RUTS. The asphalt is a lighter grey than it was so the marks show.

**Checked** (the test browser): the page builds (51.3 MB) and parses; no page errors; the old dirt road and the Drift
Lot read asphalt under all four tyres; the Coupe on the Lot (42 mph, the steering and the handbrake for half a
second, then throttle): the drift lamp lit, a trail of smoke, two black marks (17.7 m2 of marked road)
(`docs/shots/mountain-drift-4-smoke-and-marks.png`); the Lot from above (`docs/shots/mountain-drift-4-drift-lot.png`).

**Not checked**: his laptop or phone; how much smoke a long drift makes against the frame rate (the puffs share the
engine's fixed budget of 360 at once, 220 on a phone); gravel (it throws stones and dust as before, no marks).

**Known rough edges**: the Lot is bare: no cones, no painted circles; where it meets the Lakeside Straight the road
tilts a little over its last few metres.

## mountain-drift-3 (Dec 2 2026): the Beacon 1.6, stock, Sleeper and Drift

Three new cars, twelve vehicles in all. The Beacon is new to every one of his games: its models were made for this
level in the model library (salt-mini-plus `models/beacon*/`, from his three sheets), and its numbers are its own,
added to the engine's tables (`../base/beacon-game.js`, `src/ml-beacon.js`); no other car and none of the engine's
code is changed.

| | Stock | Sleeper | Drift |
| --- | --- | --- | --- |
| Drive | front wheels (the first front-wheel-drive car in his games) | front wheels, limited-slip differential | rear wheels, a two-way differential |
| Engine | 1.6 four | 1.6 turbo four | 2.5 turbo straight-six, set lengthways |
| Power, measured in the page | 120 hp | 259 hp | 419 hp |
| Weight | 1,010 kg | 1,040 kg | 1,060 kg |
| Tyres | 185/70R14 all-season | 195/60R14 performance | 225/45R15, a tyre that lets go gently |
| Full throttle from a stop on the asphalt: after 4 s, after 8 s | 30 mph, 55 mph | 43 mph, 80 mph | 51 mph, 98 mph |
| Which tyres spun in that run | front | front | rear |
| The detailed model (for the bay) | 903,604 triangles | 903,097 | 903,737 |
| The play model drawn in the game | 48,423 | 52,251 | 51,929 |

**Checked** (the test browser): the page builds (51.3 MB) and parses; a fresh start in each Beacon from the title: no
page errors, drawn from its baked model, the other eleven parked on the Paddock; the numbers in the table.

**Found and put right**: with the torque the models' file gave the two turbo engines, the engine's simulation made 486
and 1,029 hp (it adds the boost, intake, exhaust and tune on top). Their torque is set in `src/ml-beacon.js` so they
make the 260 and 420 hp intended.

**Not checked**: his laptop or phone; how the three feel (the Stock should push wide in a bend, the Drift should hold a
slide: nobody has driven them); drift mode's numbers for the Drift; the bay with a Beacon in it (the detailed models
are made and saved but the game's bay does not load them yet: it will show the play model or the game's plain one);
deep water; a rescue.

**Known rough edges**: the play models' headlamps bake as dark blocky patches close up, and the Drift's front arch
edge is ragged; the Drift's detailed model has a live rear axle where his sheet shows wishbones; twelve names on the
big map lie over each other at the Paddock.

## mountain-drift-2 (Dec 2 2026): roads twice as wide, how high you are on the screen

His words on Build 1, driven on his laptop at High (his pictures show 72 frames a second): "it runs smooth", "Drifting
in group B is fun", "The beacon looks good", "I feel like you could make the road maybe twice as wide across the whole
thing just to reinforce the like type of traction that you're on", "I want an elevation ticker somewhere on the
screen". He drove off the strip and up the mountains beyond it, thousands of feet over the Pass ("which I love",
"Don't change it unless you make it more epic"), and from up there the arrow was not on the whole map.

- **Every road is twice as wide**: dirt 14.4 m, gravel 16 m, asphalt 18.4 m (`ML_RHW` in `src/ml-world.js`, the same
  three numbers in `src/ml-look.glsl`). The ground beside a road is cut or filled to meet it over 10 m (it was 14 m),
  so two legs of a hairpin stack do not pull the ground between them two ways.
- **How high you are**, in feet over the Lake, under the driving level at the top left (where the engine shows its
  money): `mlElevTxt` in `src/ml-soil.js`.
- **Off the map**, the arrow stands at the big map's edge on the side you are, and the whole map says how many miles
  out you are.
- The mountains beyond the strip are as they were.

**Checked** (the test browser): the page builds (41.4 MB) and parses; it starts with no page errors; set down on the
wide asphalt, the wide gravel and a hairpin, all four tyres read the right surface; the roads' numbers
(`node tools/probe.js`) are Build 1's (the same lines, the same heights: none steeper than 10.2%, deepest cut 12 m,
highest fill 13 m); the height reads 617 FT part way up the Hairpins (`docs/shots/mountain-drift-2-hairpins.png`).

**Not checked**: his laptop or phone; the off-the-map arrow and its line (not driven that far in the test browser);
a whole lap.

## mountain-drift-1 (Dec 2 2026): the land, the roads, three surfaces, nine vehicles, drift mode, Plus

The first build. What is in it: README. All checks in the test browser (software graphics) or with the map's own
tools. **Nothing driven by hand, nothing seen on his laptop or phone.**

**Passed**

- The page builds (41.4 MB) and every script in it parses.
- A fresh start in each of the nine vehicles, picked with the title's arrow at a phone's size (`tools/fleet-test.py
  starts`): all nine start at the Paddock with no page errors, each drawn from its own baked model with its three
  pictures loaded, the other eight parked in their row.
- The three surfaces under the Rock & Mud's tyres (set down on each, then 3 seconds at six tenths throttle, 0 to 53 mph):

  | Road | What the tyres were told | Ground churned | Deepest rut |
  | --- | --- | --- | --- |
  | Asphalt Loop's Bottom Straight | asphalt, all four | none | none |
  | Gravel Loop's Bottom Straight | gravel, all four | 29 m2 | no deeper than where it was set down |
  | Dirt Loop's Top Straight | dirt, all four | 28 m2 | 5.7 cm |

- The roads (`node tools/probe.js`): Dirt Loop 3.6 miles, Gravel Loop 3.5, Asphalt Loop 4.2, all three 10.2. None
  steeper than 10.2% over 40 m. Tightest bends 16 m (the Staircase) and 20 m (the Hairpins). Deepest cut 12 m, highest
  fill 13 m.
- From the vehicles' own checks (run on the vehicles' working copy before it was joined to the roads; the joined
  page's nine starts are the line above): the title fits a phone held sideways with START on the screen for all nine;
  getting into a parked vehicle where it stands; Plus and drift mode switched from the MENU and remembered; the
  handbrake reaching the game from Space, a (stand-in) gamepad and the phone's E-BRAKE; the electric sedan's HUD, its
  own sound, a tow on the strap.

**Drift mode, measured** (physics only, on the engine's own endless level asphalt: 45 mph, the steering held at 70%,
the handbrake for 1 second with no throttle, then full throttle for 5 seconds):

| Vehicle | Drift mode on | Drift mode off |
| --- | --- | --- |
| Coupe | No spin (most it slid: 65 degrees); the handbrake took it down to walking pace and the helper let go | Spun right round |
| Wedge | Went past 90 degrees, caught it again: not steady | Spun right round |
| Group B | Held 22 to 27 degrees at 48 mph to the end | Spun |
| Stock SUV | Held, then rolled over when the helper took hold a second time | Slid 69 degrees and straightened |

With a short tug of the handbrake (0.4 s) in place of a full second: the electric sedan held 22 degrees for all 5
seconds, the Coupe held 16 to 36 degrees for 2 seconds. The Rock & Mud rolls over at 45 mph with the handbrake and
the steering, on or off. On the real roads (9 m wide) a Coupe with the helper holding was off the asphalt in about a
second with the steering held at 70%: it wants driving, and nobody has driven it yet.

**Plus, measured** (the engine's own speed test; without, then with):

| Vehicle | Power | 0 to 60 | Top speed |
| --- | --- | --- | --- |
| Coupe | 546, 628 hp | 4.7, 4.2 s | 205, 214 mph |
| Stock SUV | 294, 338 hp | 7.9, 6.8 s | 133, 141 mph |
| Group B | 500, 575 hp | 3.4, 3.2 s | 121, 139 mph |
| Electric sedan | 751, 864 hp | 3.6, 3.6 s | 166, 191 mph |

**Not checked**

- His laptop, his phone, any frame rate, the sound. Eight parked vehicles add 23,000 to 37,000 triangles each: a
  start frame at the Paddock drew about 490,000 to 520,000 triangles at a phone's size.
- The long views: in the test browser the far land had not come in after four minutes.
- A whole lap driven; a race (there are none yet).
- Real mode, the winch, a rescue, deep water with the six new vehicles.
- The bay's picture.

**Known rough edges**

- The scenery is Mud Lab's (straw grass, red dirt) with grey stone above the trees and snow from about 1,050 ft.
- Junctions are plain: where a rung leaves a loop the two roads simply overlap.
- No guard rails, kerbs, signs, centre lines, tyre smoke or tyre marks.
- The Stream runs under each road it meets without a bridge or a culvert to see.
- On the big map the eight parked vehicles' names lie over each other at the Paddock.
- The deep-water messages talk of an intake and a choking engine for the electric sedan too.
- The baked models' bolted wheel-arch flares are ragged close up (the bake's, as on the Group B).

## Before the first build (Dec 1 2026): the land, the roads, the three surfaces

No numbered build yet. What exists and what was checked, all in the test browser (software graphics, a laptop-sized
window) or with the map's own tools. Nothing driven by hand, nothing seen on his laptop or phone.

**Passed**

- The page builds from Rimrock Run's code with the new world and every script in it parses; it starts at the Paddock
  with no page errors or warnings.
- The roads (`node tools/probe.js`): Dirt Loop 3.6 miles, Gravel Loop 3.5, Asphalt Loop 4.2, all three 10.2. None
  steeper than 10.2% over 40 m. Tightest bends 16 m (the Staircase) and 20 m (the Hairpins). Deepest cut 12 m, highest
  fill 13 m. One place where two stretches of the Dirt Loop are 36 m apart (the Staircase's legs).
- The three surfaces under the Rock & Mud's tyres (set down on each, then 3 seconds at six tenths throttle, 0 to 53 mph):

  | Road | What the tyres were told | Ground churned | Deepest rut | Clods |
  | --- | --- | --- | --- | --- |
  | Asphalt Loop's Bottom Straight | asphalt, all four | none | none | none |
  | Gravel Loop's Bottom Straight | gravel, all four | 29 m2 | no deeper than where it was set down | none counted |
  | Dirt Loop's Top Straight | dirt, all four | 28 m2 | 5.7 cm | 236 |

- The roads are painted: asphalt dark with a white line along each edge, gravel as pale stones, each with a sharp edge;
  the corner map shows them in their own colours (`docs/shots/first-look-asphalt.png`, `first-look-gravel.png`).

**Not checked**

- His laptop, his phone, any frame rate, the sound.
- Soil science grip on the roads (the switch is there; on gravel and asphalt it hands over to the engine's grip).
- Real mode, the winch, a rescue on this map.
- A whole lap driven: only short straight drives so far.

**Known rough edges**

- The scenery is Mud Lab's: straw grass and red dirt. The headwall is a third of a grade: from below it reads as a
  big hill, not a wall.
- Junctions are plain: where a rung leaves a loop the two roads simply overlap.
- No guard rails, kerbs, signs, centre lines or tyre marks.
- The Stream runs under each road it meets without a bridge or a culvert to see.
