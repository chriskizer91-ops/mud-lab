# Changelog: The Mountain (working title)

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
