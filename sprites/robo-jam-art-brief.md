# Robo Rumble: art brief v2 (remaining images)

**Status: 23 of 43 assets delivered, 3 in progress, 17 still to make.** This brief only contains the **17 remaining prompts**. The first round is finished (its prompts are unchanged in the original brief, `tools/make_art_brief_v1.py.bak`). The game still works without any of these; each file is wired in as it arrives, and anything missing keeps the code-drawn look.

## What changed since round 1 (please read)
Round 1 taught us what this image AI does, so the rules are different now:
1. **No real transparency.** Every image came back with a baked-in black background (and as JPEG). So each prompt now asks for a **flat key colour background** (magenta, green, or black) that I remove afterwards. The colour is chosen per asset so it never appears in the artwork. Black is used only for glowing effects, which the game draws with additive blending.
2. **A logo is stamped in the bottom-right corner** of every image. Each prompt now asks for a wide empty margin and an empty bottom-right corner. If your tool has a no-watermark option, use it; if not, the corner is safe to repair.
3. **Sheets rarely land on exact pixel cells.** Prompts now ask for equal cells, a clear gap between items, same scale and same baseline. Exact pixels do not matter: I slice by finding the separate objects, so **keep the order** and **never let items touch**.
4. **Extra margin is wanted.** Some round 1 pieces ran to the edge. Ask for the item smaller on the canvas; I crop.
5. **Sizes are the final in-game size, not the size to ask for.** Ask for a larger image with the stated **aspect ratio**; I resize down.
6. **Two small changes to the original list:** `prop_laser` is now the emitter hub only (I draw the beam in code, which tiles perfectly), and `fx_confetti` avoids purple so it cannot clash with the magenta key.

## How to use it
1. Use the same chat as round 1 so the look stays consistent. If it drifts, say "match the first image" or attach `art/robot_master_red.png` and say "match this robot's style".
2. Send the prompts **one at a time**, in the priority order below (High first). Each one is self-contained.
3. Save each result with the **file name** shown (PNG or JPG both fine).
4. Quick check per image: background is ONE flat colour with no shadow or gradient, nothing touches the edge, items don't touch each other, no red or orange except on the buzzer, no stray text, bottom-right corner empty.
5. Put the files in `art/` and tell me. For the three still in progress (`ui_chip`, `ui_badges`, `prop_cargo`) just send them as before.

## Status of all 43
| Status | Assets |
|---|---|
| Delivered and cleaned (watermark removed) | `mock_title`, `mock_hud_buzzer`, `mock_hud_arena`, `mock_results`, `bg_title`, `bg_station`, `bg_podium`, `floor_metal`, `floor_platform`, `floor_ice`, `floor_goal`, `tile_floor`, `tile_crater`, `logo`, `ui_button`, `ui_timer`, `prop_gremlins`, `prop_hole`, `prop_mallet`, `prop_battery`, `prop_rocket_scenery`, `prop_stamp`, `prop_parts` |
| In progress | `ui_chip`, `ui_badges`, `prop_cargo` |
| To make (this brief) | `ui_panel`, `ui_buzzer`, `ui_pads`, `prop_ball`, `prop_bomb`, `prop_crown`, `prop_battery_small`, `prop_crate_tug`, `prop_laser`, `prop_junk`, `prop_pillar`, `prop_cell`, `prop_checkpoint`, `prop_baton`, `prop_mine`, `fx_burst`, `fx_confetti`|

## Fonts (free, no image AI needed)
For the new look use a chunky rounded display font such as **Lilita One** or **Fredoka** for titles and **Nunito** for small text (all free on Google Fonts, SIL Open Font licence). I can embed one in the single HTML file.

## STYLE (repeated inside every prompt)
STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.


## High priority
### ui_panel  (`ui_panel.png`)
Final size 256x256. Used for: menus, lobby cards, pause and results panels. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 1:1 (any resolution at or above 256x256). Final in-game size is 256x256; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: one single object, centred.

SUBJECT: A 9-slice friendly UI panel, fully OPAQUE (the game fades it itself): a rounded rectangle in dark navy (#16224A) with a glossy lighter top edge, a thin cyan outline and four corner rivets. Corner radius about 19 percent of the width. The whole middle area must be plain flat navy with no pattern so it can stretch.
```

### ui_buzzer  (`ui_buzzer.png`)
Final size 512x256. Used for: the buzzer in every buzzer stage and the touch BUZZ button. Background key: **green #00FF00**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 2:1 (any resolution at or above 512x256). Final in-game size is 512x256; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure green (#00FF00). No gradient, no vignette, no floor, no cast shadow, no texture. No green anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: two items side by side, left then right, same size and same base position, with a clear gap between them.

SUBJECT: The big arcade BUZZER button, two states. LEFT = unpressed: a tall glossy red dome (#B60D18 with a bright white specular highlight) sitting on a round dark steel base with a cyan ring. RIGHT = pressed: the identical base, the dome squashed lower and a darker red. Red IS allowed here. No text.
```

### ui_pads  (`ui_pads.png`)
Final size 768x384. Used for: Copy Circuit and any game with the four coloured buttons. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 2:1 (any resolution at or above 768x384). Final in-game size is 768x384; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: a grid of equal cells in exactly the order listed (left to right, top to bottom), same scale in every cell, with a clear gap of background between neighbours so nothing touches or overlaps. The grid is 4 columns by 2 rows.

SUBJECT: Eight round game-show answer pads. Columns left to right: a cyan UP arrow, a yellow LEFT arrow, a green RIGHT arrow, a purple DOWN arrow (bold, simple, chunky arrow shapes pointing clearly in those directions). TOP ROW = unlit: dim, dark centre, coloured rim, coloured arrow. BOTTOM ROW = lit: bright fill, white-hot arrow, a tight bright rim (no wide glow). Every pad is the same size and the pad outline is identical in all eight.
```


## Medium priority
### prop_ball  (`prop_ball.png`)
Final size 128x128. Used for: Goal Bash. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 1:1 (any resolution at or above 128x128). Final in-game size is 128x128; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: one single object, centred.

SUBJECT: A bouncy goal-game ball: a glossy white sphere with a dark hexagon pattern on the front, a thin cyan rim light, thick dark outline.
```

### prop_bomb  (`prop_bomb.png`)
Final size 512x128. Used for: Hot Bolt. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 4:1 (any resolution at or above 512x128). Final in-game size is 512x128; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: all items in ONE row, left to right in exactly the order listed, each in its own equal-width cell, same scale, same baseline, with a clear gap of background between neighbours so nothing touches or overlaps. Four frames.

SUBJECT: A round cartoon bomb in four animation frames. The bomb body is IDENTICAL in size and position in every frame (dark navy-black ball with a glossy highlight, steel cap); only the lit fuse changes: a tiny yellow-white spark, a bigger spark, a big spark with a few sparks flying, and in the fourth frame the whole bomb has a brighter pale-yellow glowing rim as if about to blow. Sparks are yellow-white only (no red, no orange).
```

### prop_crown  (`prop_crown.png`)
Final size 128x128. Used for: Crown Chase. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 1:1 (any resolution at or above 128x128). Final in-game size is 128x128; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: one single object, centred.

SUBJECT: A chunky golden king's crown with three rounded points, one cyan and two green jewels, glossy highlights, thick dark outline. No glow outside the outline.
```

### prop_battery_small  (`prop_battery_small.png`)
Final size 192x96. Used for: Battery Rush. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 2:1 (any resolution at or above 192x96). Final in-game size is 192x96; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: all items in ONE row, left to right in exactly the order listed, each in its own equal-width cell, same scale, same baseline, with a clear gap of background between neighbours so nothing touches or overlaps. Two items.

SUBJECT: Two small cartoon batteries standing upright: LEFT a mint-green one, RIGHT a shiny golden one, each with a small white lightning bolt on the front, glossy highlight, thick dark outline.
```

### prop_crate_tug  (`prop_crate_tug.png`)
Final size 240x440. Used for: Tug of Bots. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 6:11 (any resolution at or above 240x440). Final in-game size is 240x440; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: one single object, centred.

SUBJECT: A big steel push-crate for tug of war, tall and heavy, seen from the front: a white chevron arrow pointing left on the left half and one pointing right on the right half, rivets, side handles, cyan light strips, thick dark outline.
```

### prop_laser  (`prop_laser.png`)
Final size 256x256. Used for: Laser Lockdown. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 1:1 (any resolution at or above 256x256). Final in-game size is 256x256; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: one single object, centred.

SUBJECT: CHANGED FROM ROUND 1: hub only. A round laser emitter hub seen from above: a steel disc with a ring of bolts and a glowing cyan core, thick dark outline. (The beam itself will be drawn in code, so do not draw a beam.)
```

### prop_pillar  (`prop_pillar.png`)
Final size 256x256. Used for: Ice Rink Slide. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 1:1 (any resolution at or above 256x256). Final in-game size is 256x256; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: one single object, centred.

SUBJECT: A round ice-rink bumper pillar seen from straight above: a steel ring, a glowing cyan centre, a glossy highlight, thick dark outline.
```

### prop_cell  (`prop_cell.png`)
Final size 96x96. Used for: pickups. Background key: **black #000000 (additive)**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 1:1 (any resolution at or above 96x96). Final in-game size is 96x96; I will crop and resize.

BACKGROUND: fill the whole canvas with flat pure black (#000000). This image is drawn with additive glow in the game, so bright cores and light that fades smoothly to black are wanted. Nothing else in the image may be near-black (keep dark outlines out of it) so it cannot merge with the background.
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: one single object, centred.

SUBJECT: A glowing diamond-shaped energy cell: bright cyan with a white-hot core, a faint inner facet, and a soft glow fading out smoothly to black. No dark outline.
```

### prop_checkpoint  (`prop_checkpoint.png`)
Final size 256x256. Used for: Rocket Relay. Background key: **black #000000 (additive)**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 1:1 (any resolution at or above 256x256). Final in-game size is 256x256; I will crop and resize.

BACKGROUND: fill the whole canvas with flat pure black (#000000). This image is drawn with additive glow in the game, so bright cores and light that fades smoothly to black are wanted. Nothing else in the image may be near-black (keep dark outlines out of it) so it cannot merge with the background.
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: one single object, centred.

SUBJECT: A checkpoint ring seen from above for a relay race: a thick glowing white ring with a cyan inner glow, small chevrons spaced around it, and a completely empty pure-black centre. No text, no dark outline.
```

### fx_burst  (`fx_burst.png`)
Final size 1024x128. Used for: hit, dust and score effects in every game. Background key: **black #000000 (additive)**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 8:1 (any resolution at or above 1024x128). Final in-game size is 1024x128; I will crop and resize.

BACKGROUND: fill the whole canvas with flat pure black (#000000). This image is drawn with additive glow in the game, so bright cores and light that fades smoothly to black are wanted. Nothing else in the image may be near-black (keep dark outlines out of it) so it cannot merge with the background.
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: all items in ONE row, left to right in exactly the order listed, each in its own equal-width cell, same scale, same baseline, with a clear gap of background between neighbours so nothing touches or overlaps. Eight items.

SUBJECT: Eight small effect sprites in WHITE and very pale colours only, so the game can tint them, no dark outlines: 1 an impact star, 2 to 4 a dust puff in three frames growing bigger and fainter, 5 a spark ring, 6 a four-point sparkle, 7 a round soft glow dot, 8 a leaf-shaped splash. Flat cartoon style, soft edges fading to black.
```


## Low priority
### prop_junk  (`prop_junk.png`)
Final size 512x256. Used for: Paint Panic / drop games. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 2:1 (any resolution at or above 512x256). Final in-game size is 512x256; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: all items in ONE row, left to right in exactly the order listed, each in its own equal-width cell, same scale, same baseline, with a clear gap of background between neighbours so nothing touches or overlaps. Two items.

SUBJECT: LEFT = a falling piece of space junk: a dented steel crate hanging under a tiny parachute (parachute in cyan and white stripes, no pink, red or orange). RIGHT = a warning ring seen from above: a flat circle of yellow and dark navy hazard stripes with a thick dark outline and an empty centre (no glow, the game adds it).
```

### prop_baton  (`prop_baton.png`)
Final size 64x128. Used for: Rocket Relay. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 1:2 (any resolution at or above 64x128). Final in-game size is 64x128; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: one single object, centred.

SUBJECT: A relay baton shaped like a small toy rocket, upright: white body, cyan nose cone, two tiny fins, a small yellow spark at the tail, thick dark outline.
```

### prop_mine  (`prop_mine.png`)
Final size 200x100. Used for: Mine Sweep. Background key: **green #00FF00**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 2:1 (any resolution at or above 200x100). Final in-game size is 200x100; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure green (#00FF00). No gradient, no vignette, no floor, no cast shadow, no texture. No green anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: all items in ONE row, left to right in exactly the order listed, each in its own equal-width cell, same scale, same baseline, with a clear gap of background between neighbours so nothing touches or overlaps. Two items.

SUBJECT: LEFT = a small purple-and-magenta hazard diamond marker with a white exclamation-style bar (no letters). RIGHT = a spiky round ball mine in dark steel with a blinking cyan light on top. Magenta and purple are allowed here.
```

### fx_confetti  (`fx_confetti.png`)
Final size 512x64. Used for: results screen. Background key: **magenta #FF00FF**.

```
Create one image for a kids' robot party video game.

STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. No people, no real brands, no copyrighted characters.

CANVAS: aspect ratio 8:1 (any resolution at or above 512x64). Final in-game size is 512x64; I will crop and resize.

BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).
Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.

LAYOUT: all items in ONE row, left to right in exactly the order listed, each in its own equal-width cell, same scale, same baseline, with a clear gap of background between neighbours so nothing touches or overlaps. Eight items.

SUBJECT: Eight tiny confetti pieces: rectangles, stars and curly ribbons in cyan, yellow, mint green, white and light blue (NO purple, pink, red or orange), flat colour with a thin darker edge of the same hue.
```

## Delivery table (remaining)

| File | Final size | Aspect to ask for | Background key |
|---|---|---|---|
| `art/ui_panel.png` | 256x256 | 1:1 | magenta #FF00FF |
| `art/ui_buzzer.png` | 512x256 | 2:1 | green #00FF00 |
| `art/ui_pads.png` | 768x384 | 2:1 | magenta #FF00FF |
| `art/prop_ball.png` | 128x128 | 1:1 | magenta #FF00FF |
| `art/prop_bomb.png` | 512x128 | 4:1 | magenta #FF00FF |
| `art/prop_crown.png` | 128x128 | 1:1 | magenta #FF00FF |
| `art/prop_battery_small.png` | 192x96 | 2:1 | magenta #FF00FF |
| `art/prop_crate_tug.png` | 240x440 | 6:11 | magenta #FF00FF |
| `art/prop_laser.png` | 256x256 | 1:1 | magenta #FF00FF |
| `art/prop_junk.png` | 512x256 | 2:1 | magenta #FF00FF |
| `art/prop_pillar.png` | 256x256 | 1:1 | magenta #FF00FF |
| `art/prop_cell.png` | 96x96 | 1:1 | black #000000 (additive) |
| `art/prop_checkpoint.png` | 256x256 | 1:1 | black #000000 (additive) |
| `art/prop_baton.png` | 64x128 | 1:2 | magenta #FF00FF |
| `art/prop_mine.png` | 200x100 | 2:1 | green #00FF00 |
| `art/fx_burst.png` | 1024x128 | 8:1 | black #000000 (additive) |
| `art/fx_confetti.png` | 512x64 | 8:1 | magenta #FF00FF |
