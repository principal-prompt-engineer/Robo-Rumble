#!/usr/bin/env python3
"""Writes sprites/robo-jam-art-brief.md (v2): status of all 43 assets plus one self-contained prompt per
STILL-MISSING asset for an image AI. Edit DONE / INCOMING / TODO below and rerun:  python3 tools/make_art_brief.py
(The first-round prompts are kept in tools/make_art_brief_v1.py.bak.)"""
import os
STYLE=("STYLE (identical for every asset): a glossy, modern, kid-friendly cartoon look matching a cute chibi robot with a big square head, a red shell, light grey-blue metal, "
 "a dark navy face screen and glowing cyan eyes. Thick dark outline (#19131C), flat colour with two shade tones plus one soft specular highlight, light from the top left, "
 "rounded chunky shapes, a little 'toy plastic' shine, subtle neon cyan glow accents. Palette: deep space navy (#0A1022, #16224A, #26395F), steel grey-blue (#8895A6, #C3CCD6), "
 "cyan (#4CC9F0, #7FE8FF), sunshine yellow (#FFD23F), mint green (#3DDC84), purple (#B862E8), white. RED (#B60D18) is reserved for the player robots, so do NOT use red, pink or orange on "
 "any prop, floor, UI or effect (use cyan, yellow, green, purple or white instead), except where a prompt says a warning colour is allowed. No text or numbers in the image unless the prompt asks for them. "
 "No people, no real brands, no copyrighted characters.")

# ---- background rules: the image AI cannot export real transparency, so we ask for a flat key colour ----
MARGIN=("Leave a wide empty margin of the background colour (about 15 percent of the width and height) on every side of the artwork, "
        "and keep the bottom-right corner completely empty (the image tool stamps a logo there). Nothing may be cropped by the edge.")
KEY_M=("BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure magenta (#FF00FF). No gradient, no vignette, no floor, no cast shadow, no texture. "
       "No magenta or pink anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).")
KEY_G=("BACKGROUND: fill the whole canvas with ONE perfectly flat, solid pure green (#00FF00). No gradient, no vignette, no floor, no cast shadow, no texture. "
       "No green anywhere inside the artwork itself. Give the artwork a crisp edge (no soft glow bleeding into the background).")
KEY_K=("BACKGROUND: fill the whole canvas with flat pure black (#000000). This image is drawn with additive glow in the game, so bright cores and light that fades smoothly to black are wanted. "
       "Nothing else in the image may be near-black (keep dark outlines out of it) so it cannot merge with the background.")
KEYS={"M":("magenta #FF00FF",KEY_M),"G":("green #00FF00",KEY_G),"K":("black #000000 (additive)",KEY_K)}
ROW=("LAYOUT: all items in ONE row, left to right in exactly the order listed, each in its own equal-width cell, same scale, same baseline, "
     "with a clear gap of background between neighbours so nothing touches or overlaps.")
GRID=("LAYOUT: a grid of equal cells in exactly the order listed (left to right, top to bottom), same scale in every cell, "
      "with a clear gap of background between neighbours so nothing touches or overlaps.")
ONE="LAYOUT: one single object, centred."

# (id, file, final size, aspect, key, layout, subject, priority, used for)
TODO=[
 ("ui_panel","ui_panel.png","256x256","1:1","M",ONE,
  "A 9-slice friendly UI panel, fully OPAQUE (the game fades it itself): a rounded rectangle in dark navy (#16224A) with a glossy lighter top edge, a thin cyan outline and four corner rivets. "
  "Corner radius about 19 percent of the width. The whole middle area must be plain flat navy with no pattern so it can stretch.","High","menus, lobby cards, pause and results panels"),
 ("ui_buzzer","ui_buzzer.png","512x256","2:1","G",
  "LAYOUT: two items side by side, left then right, same size and same base position, with a clear gap between them.",
  "The big arcade BUZZER button, two states. LEFT = unpressed: a tall glossy red dome (#B60D18 with a bright white specular highlight) sitting on a round dark steel base with a cyan ring. "
  "RIGHT = pressed: the identical base, the dome squashed lower and a darker red. Red IS allowed here. No text.","High","the buzzer in every buzzer stage and the touch BUZZ button"),
 ("ui_pads","ui_pads.png","768x384","2:1","M",GRID+" The grid is 4 columns by 2 rows.",
  "Eight round game-show answer pads. Columns left to right: a cyan UP arrow, a yellow LEFT arrow, a green RIGHT arrow, a purple DOWN arrow (bold, simple, chunky arrow shapes pointing clearly in those directions). "
  "TOP ROW = unlit: dim, dark centre, coloured rim, coloured arrow. BOTTOM ROW = lit: bright fill, white-hot arrow, a tight bright rim (no wide glow). "
  "Every pad is the same size and the pad outline is identical in all eight.","High","Copy Circuit and any game with the four coloured buttons"),
 ("prop_ball","prop_ball.png","128x128","1:1","M",ONE,
  "A bouncy goal-game ball: a glossy white sphere with a dark hexagon pattern on the front, a thin cyan rim light, thick dark outline.","Medium","Goal Bash"),
 ("prop_bomb","prop_bomb.png","512x128","4:1","M",ROW+" Four frames.",
  "A round cartoon bomb in four animation frames. The bomb body is IDENTICAL in size and position in every frame (dark navy-black ball with a glossy highlight, steel cap); only the lit fuse changes: "
  "a tiny yellow-white spark, a bigger spark, a big spark with a few sparks flying, and in the fourth frame the whole bomb has a brighter pale-yellow glowing rim as if about to blow. "
  "Sparks are yellow-white only (no red, no orange).","Medium","Hot Bolt"),
 ("prop_crown","prop_crown.png","128x128","1:1","M",ONE,
  "A chunky golden king's crown with three rounded points, one cyan and two green jewels, glossy highlights, thick dark outline. No glow outside the outline.","Medium","Crown Chase"),
 ("prop_battery_small","prop_battery_small.png","192x96","2:1","M",ROW+" Two items.",
  "Two small cartoon batteries standing upright: LEFT a mint-green one, RIGHT a shiny golden one, each with a small white lightning bolt on the front, glossy highlight, thick dark outline.","Medium","Battery Rush"),
 ("prop_crate_tug","prop_crate_tug.png","240x440","6:11","M",ONE,
  "A big steel push-crate for tug of war, tall and heavy, seen from the front: a white chevron arrow pointing left on the left half and one pointing right on the right half, rivets, side handles, cyan light strips, thick dark outline.","Medium","Tug of Bots"),
 ("prop_laser","prop_laser.png","256x256","1:1","M",ONE,
  "CHANGED FROM ROUND 1: hub only. A round laser emitter hub seen from above: a steel disc with a ring of bolts and a glowing cyan core, thick dark outline. "
  "(The beam itself will be drawn in code, so do not draw a beam.)","Medium","Laser Lockdown"),
 ("prop_junk","prop_junk.png","512x256","2:1","M",ROW+" Two items.",
  "LEFT = a falling piece of space junk: a dented steel crate hanging under a tiny parachute (parachute in cyan and white stripes, no pink, red or orange). "
  "RIGHT = a warning ring seen from above: a flat circle of yellow and dark navy hazard stripes with a thick dark outline and an empty centre (no glow, the game adds it).","Low","Paint Panic / drop games"),
 ("prop_pillar","prop_pillar.png","256x256","1:1","M",ONE,
  "A round ice-rink bumper pillar seen from straight above: a steel ring, a glowing cyan centre, a glossy highlight, thick dark outline.","Medium","Ice Rink Slide"),
 ("prop_cell","prop_cell.png","96x96","1:1","K",ONE,
  "A glowing diamond-shaped energy cell: bright cyan with a white-hot core, a faint inner facet, and a soft glow fading out smoothly to black. No dark outline.","Medium","pickups"),
 ("prop_checkpoint","prop_checkpoint.png","256x256","1:1","K",ONE,
  "A checkpoint ring seen from above for a relay race: a thick glowing white ring with a cyan inner glow, small chevrons spaced around it, and a completely empty pure-black centre. No text, no dark outline.","Medium","Rocket Relay"),
 ("prop_baton","prop_baton.png","64x128","1:2","M",ONE,
  "A relay baton shaped like a small toy rocket, upright: white body, cyan nose cone, two tiny fins, a small yellow spark at the tail, thick dark outline.","Low","Rocket Relay"),
 ("prop_mine","prop_mine.png","200x100","2:1","G",ROW+" Two items.",
  "LEFT = a small purple-and-magenta hazard diamond marker with a white exclamation-style bar (no letters). RIGHT = a spiky round ball mine in dark steel with a blinking cyan light on top. "
  "Magenta and purple are allowed here.","Low","Mine Sweep"),
 ("fx_burst","fx_burst.png","1024x128","8:1","K",ROW+" Eight items.",
  "Eight small effect sprites in WHITE and very pale colours only, so the game can tint them, no dark outlines: 1 an impact star, 2 to 4 a dust puff in three frames growing bigger and fainter, "
  "5 a spark ring, 6 a four-point sparkle, 7 a round soft glow dot, 8 a leaf-shaped splash. Flat cartoon style, soft edges fading to black.","Medium","hit, dust and score effects in every game"),
 ("fx_confetti","fx_confetti.png","512x64","8:1","M",ROW+" Eight items.",
  "Eight tiny confetti pieces: rectangles, stars and curly ribbons in cyan, yellow, mint green, white and light blue (NO purple, pink, red or orange), flat colour with a thin darker edge of the same hue.","Low","results screen"),
]
INCOMING=["ui_chip","ui_badges","prop_cargo"]
DONE=[("mock_title",1),("mock_hud_buzzer",2),("mock_hud_arena",3),("mock_results",4),("bg_title",5),("bg_station",6),("bg_podium",7),
 ("floor_metal",8),("floor_platform",9),("floor_ice",10),("floor_goal",11),("tile_floor",12),("tile_crater",13),("logo",14),("ui_button",17),
 ("ui_timer",21),("prop_gremlins",22),("prop_hole",23),("prop_mallet",24),("prop_battery",25),("prop_rocket_scenery",26),("prop_stamp",27),("prop_parts",29)]

HEAD="""# Robo Rumble: art brief v2 (remaining images)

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
| Delivered and cleaned (watermark removed) | """+", ".join("`%s`"%a for a,_ in DONE)+""" |
| In progress | """+", ".join("`%s`"%a for a in INCOMING)+""" |
| To make (this brief) | """+", ".join("`%s`"%t[0] for t in TODO)+"""|

## Fonts (free, no image AI needed)
For the new look use a chunky rounded display font such as **Lilita One** or **Fredoka** for titles and **Nunito** for small text (all free on Google Fonts, SIL Open Font licence). I can embed one in the single HTML file.

## STYLE (repeated inside every prompt)
"""+STYLE+"""

"""

def build():
    out=[HEAD]
    for pr in ("High","Medium","Low"):
        items=[t for t in TODO if t[7]==pr]
        out.append("\n## %s priority\n"%pr)
        for (aid,fn,size,asp,key,layout,subj,_,used) in items:
            kname,ktxt=KEYS[key]
            out.append("### %s  (`%s`)\nFinal size %s. Used for: %s. Background key: **%s**.\n\n"%(aid,fn,size,used,kname))
            out.append("```\nCreate one image for a kids' robot party video game.\n\n%s\n\nCANVAS: aspect ratio %s (any resolution at or above %s). Final in-game size is %s; I will crop and resize.\n\n%s\n%s\n\n%s\n\nSUBJECT: %s\n```\n\n"
                       %(STYLE,asp,size,size,ktxt,MARGIN,layout,subj))
    out.append("## Delivery table (remaining)\n\n| File | Final size | Aspect to ask for | Background key |\n|---|---|---|---|\n")
    for (aid,fn,size,asp,key,layout,subj,pr,used) in TODO:
        out.append("| `art/%s` | %s | %s | %s |\n"%(fn,size,asp,KEYS[key][0]))
    return "".join(out),len(TODO)
if __name__=='__main__':
    d=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','sprites'); os.makedirs(d,exist_ok=True)
    txt,n=build(); open(os.path.join(d,'robo-jam-art-brief.md'),'w').write(txt); print("wrote art brief v2 with %d remaining prompts"%n)
