# Team Time: cooperative games for three children (about 4, 6 and 8)

One file to play: `team-time.html` (no install, no internet). Three players, **one stick + one big button each**. Keyboard (W A S D + Space, arrows + Enter, I J K L + U) or any gamepads. Empty seats are filled by friendly helper robots, so it also works with one or two children. **With more than three players (up to six) the jobs are doubled up** (at most two players per job; the work is shared, for example half the rowers rowing = half the push). **Roles are drawn at random every time a game starts.**

## The test every game must pass
1. A shared goal, no scores, nothing can be lost; the world waits.
2. Each player can do something the others cannot (a job, a place, or a power).
3. Something must change hands or be done together. The same single button does every hand-over, and it works whether the giver or the receiver presses.
4. Forgiving: a wrong press gives a small speech-bubble hint and a soft boop, never a penalty.

## The ten games
| Game | Goal | Roles (assigned at random) | What only they can do / what needs two |
|---|---|---|---|
| **Fire Brigade** | put out 8 fires in a procedural city | Pumper, Carrier, Firefighter | Pumper presses the button again and again at a hydrant or fountain to fill a bucket; Carrier runs it over; only the Firefighter can pour |
| **Tower Builders** | 8-floor tower + flag | Digger, Carrier, Builder | three fenced zones; blocks pass hand to hand at two pads; the flag needs all three holding the button together |
| **Magic Garden** | 6 flower beds bloom | Gardener, Cloud, Sun | seed, then rain, then sun; rain + sun together = rainbow, instant bloom |
| **Cat Wash** | 6 cats clean and dry | Catcher, Washer, Dryer | only the Catcher can pick up a wild cat; Washer holds the button at the tub; Dryer holds it at the dryer; cats pass along |
| **Bakery Town** | serve 6 villagers | Farmer, Baker, Waiter | Farmer picks egg, flour and berries; Baker needs all three in the bowl, then holds the button at the oven; Waiter serves the cake |
| **Duckling Rescue** | 5 ducklings home | Bird, Bear, Rabbit | Bird's light finds hidden ducklings (press to call); only Bear can wade the pond and carry; the gate only stays open while Rabbit holds the button on the pad |
| **Bridge Builders** | 10 planks across a river | Sawyer, Engineer, Crane | Sawyer saws logs into planks and hands them over; a plank only goes down while the Crane holds the lever AND the Engineer hammers (two holds at once) |
| **Space Station Repair** | 6 repairs | one per room | each console needs a tool from another room; the wrench is relayed through the middle room; neighbours can swap tools at a hatch |
| **Treasure Push** | chest to the ship | Strong, Pusher, Clearer | the chest only moves with enough push (Strong counts double); only the Clearer can roll the 3 rocks away |
| **Lighthouse Boat** | reach the lighthouse in the fog | Left oar, Right oar, Lantern | each rower holds a button for their own side (one oar turns the boat); the Lantern swings the beam to show the rocks |

## Controls and hints in every game
Stick to move, button to act. A hint bar at the bottom (first 20 seconds) explains the jobs; every player has a role tag above their head, and the pass spots are painted on the ground ("pass here", "hatch").

## How the code is organised
`node tools/build.js` joins `src/js/*.js` (in name order) and the robot sheet into `dist/team-time.html`.
- `00-engine.js` canvas, input (3 keyboard sets + gamepads), particles, synth sound, speech bubbles. `10-robot.js` the robots (recoloured per player) and hats.
- `15-kit.js` shared kit: `newRoles()` (random roles), `handOver()` (two-way hand-over), `botKit()` (helper-robot controls), HUD, win overlay, scenery helpers.
- `20-city.js` procedural city. Every building is `FireGame.city.buildings[i]` / `.byId['B07']` with `{id,kind,x,y,w,h,ht,fire,damage,...}` (ready for flames, smoke, spread, damage). Each city comes from a random seed.
- `30-fire.js` .. `66-boat.js` the games. A game is `{id,name,blurb,color,init,update,draw,bot,progress,thumb}`; add one to the `GAMES` list in `90-main.js`.
- Tests (need `playwright`): `tools/test.js [index...]` runs games with helper robots only and fast-forwards (all ten complete; most layouts of the random ones too), `tools/test-input.js` keyboard / mocked gamepad / menu, `tools/test-roles.js` roles are random in all ten games and doubled up evenly with 4 to 6 players. `PLAYERS=6 node tools/test.js` runs the games with 6 helper robots.

## Known limits (honest list)
- **Never played by children.** Everything was tested with helper robots, simulated keyboard and a mocked gamepad. Timings, speeds and reach distances are first guesses; they sit at the top of each game file. Games with a random layout (Lighthouse Boat, Fire Brigade) were run many times, but a bad layout could still exist.
- No touch screens yet (clicking a card starts a game for the keyboard player only). Sound is synth beeps, no music.
- Name tags overlap when players crowd together. Two overlapping holds (Bridge, Duckling gate) may need more forgiving timing for the youngest.
- All art is drawn in code (cats, ducks and the rest are original); robot sprites are side-view figures on top-down worlds on purpose.

## Ideas for next time
Bake Sale Stall (a market with orders), Rainy Day Rescue (umbrellas and puddles), Planet Garden (carry water between planets), Snowman Workshop (roll, stack, decorate), Lost Kite (three hold the string, steer, and untangle).
